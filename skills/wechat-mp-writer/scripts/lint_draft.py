#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
公众号贴图/文章草稿体检脚本（仅用 Python 标准库，兼容 Python 3.8+）

用法示例：
  python3 lint_draft.py --type article draft.md --title "候选标题"
  python3 lint_draft.py --type tietu - --title "标题" --cover-title "首图大字" < draft.md
  python3 lint_draft.py --type article draft.md --json

退出码：0 = 无 ERROR（可能有 WARN）；1 = 存在 ERROR；2 = 参数/读取错误。
"""

import argparse
import html as html_mod
import json
import re
import sys

URL_RE = re.compile(r"(?:https?://|www\.|github\.com/)[^\s)）>\"'】]+", re.I)
HARD_AD_RE = re.compile(r"(?:二维码|扫码关注|长按识别|加微信|微信号|vx[:：]|V信)")
CLICKBAIT_RE = re.compile(r"(?:震惊|不转不是|不看后悔|删前速看|马上删除|马上删|紧急通知|跪求|不看不是中国人)")
SERIAL_RE = re.compile(r"系列\s*[（(]?[0-9一二三四五六七八九十百]+[）)]?|第\s*[0-9一二三四五六七八九十百]+\s*(?:期|篇|讲|节)|[（(][一二三四五六七八九十]+[）)]\s*(?:[:：]|$)")
AD_LAW_BANNED_RE = re.compile(r"最|第一|顶级|国家级|唯一|首选|绝对|100%|百分之百")

AI_CLICHES = [
    "值得注意的是",
    "值得一提的是",
    "总而言之",
    "综上所述",
    "众所周知",
    "不难看出",
    "在这个信息爆炸的时代",
    "在信息爆炸的时代",
    "赋能",
    "抓手",
    "底层逻辑",
    "颗粒度",
    "打通心智",
    "让我们一起",
    "接下来让我们",
    "助力每一位",
    "随着时代的发展",
    "家人们",
    "宝子们",
    "亲爱的读者",
    "各位看官",
    "未来可期",
    "道阻且长",
    "不负韶华",
    "奔赴山海",
    "致敬每一位",
]
AI_CLICHE_REGEX = re.compile(
    r"随着.{1,18}(?:飞速发展|迅猛发展|日新月异|不断发展)"
    r"|在当今.{1,14}(?:时代|背景下)"
    r"|这[，,]?就是.{1,12}的(?:力量|意义)"
    r"|唯有.{1,14}[，,]方能"
)

# 中文 AI 句式/密度指纹（WARN 级，遵循「单次弱信号不搞一刀切」原则）
TRIAD_RE = re.compile(
    r"是[^，。；\n]{1,14}[，,]是[^，。；\n]{1,14}[，,]更是"
    r"|既要[^，。；\n]{1,14}[，,]?又要[^，。；\n]{1,14}[，,]?还要"
    r"|不仅[^，。；\n]{1,14}[，,]?还[^，。；\n]{1,14}[，,]?更"
    r"|为了[^，。；\n]{1,14}[，,]为了[^，。；\n]{1,14}[，,]也为了"
)
NOMINALIZATION_RE = re.compile(
    r"(?:进行|实现|做出|采取|加以|给予)"
    r"(?:优化|改进|分析|沟通|调整|测试|评估|增长|突破|转型|选择|决定|贡献|努力|措施|行动|解决|利用|支持|帮助|关注)"
)
ABSTRACT_SUBJECT_RE = re.compile(
    r"时代(?:的浪潮)?(?:要求|呼唤|推动)"
    r"|科技正在(?:改变|重塑|颠覆)"
    r"|AI\s*正在(?:重塑|改变|颠覆)"
    r"|行业的发展(?:呼唤|要求)"
    r"|历史选择了"
)
BINARY_CONTRAST_RE = re.compile(
    r"不是[^，。；\n]{1,18}[，,]而是"
    r"|不仅(?:仅)?是[^，。；\n]{1,18}[，,]更是"
    r"|看似[^，。；\n]{1,16}[，,]本质"
    r"|表面(?:上)?[^，。；\n]{1,16}[，,]背后"
)
CLICHE_METAPHOR_RE = re.compile(
    r"双刃剑|如同.{0,6}灯塔|.{0,4}的催化剂|不是百米冲刺[，,]?而是马拉松"
)
FILLER_WORD_RE = re.compile(
    r"非常|十分|极其|相当|真的|其实|本质上|一种|一定程度上|在某种意义上"
)
EIGHT_PART_CONNECTORS = ("首先", "其次", "再者", "最后")


def clean_md_inline(s):
    s = s.strip()
    s = re.sub(r"^[>*\s]+", "", s)
    s = s.replace("**", "").replace("__", "").replace("`", "")
    return s.strip()


SECTION_NAMES = (
    "标题候选", "推荐标题", "标题", "逐页画面", "逐页", "导语", "正文全文", "正文",
    "配图文案", "配文", "话题标签", "自检结论", "自检", "关键词检查",
    "封面与配图建议", "封面建议", "摘要", "参考链接", "延伸阅读", "文末链接", "参考资料",
)

LINK_SECTION_NAMES = ("参考链接", "延伸阅读", "文末链接", "参考资料")


def strip_html_tags(fragment):
    """将 HTML 片段转为适合文本校验的纯文本（保留加粗/换行结构以便段落与金句校验）。"""
    s = re.sub(r"<strong\b[^>]*>(.*?)</strong>", r"**\1**", fragment, flags=re.S | re.I)
    s = re.sub(r"<blockquote\b[^>]*>(.*?)</blockquote>", r"\n**\1**\n", s, flags=re.S | re.I)
    s = re.sub(r"<br\s*/?>", "\n", s, flags=re.I)
    s = re.sub(r"</(?:p|div|h[1-6]|li|section|tr|blockquote|pre)>", "\n\n", s, flags=re.I)
    s = re.sub(r"<[^>]+>", "", s)
    s = html_mod.unescape(s)
    s = re.sub(r"\n{3,}", "\n\n", s)
    return s.strip()


def extract_html_id_inner(html_text, elem_id):
    """提取指定 id 元素内部 HTML（支持嵌套同类标签，用于校验 render_article_html.py 输出）。"""
    m = re.search(r'<([a-z0-9]+)\b[^>]*\bid=["\']%s["\'][^>]*>' % re.escape(elem_id), html_text, flags=re.I)
    if not m:
        return ""
    tag = m.group(1).lower()
    start = m.end()
    depth = 1
    token_re = re.compile(r"<(/?)%s\b[^>]*>" % re.escape(tag), flags=re.I)
    for tm in token_re.finditer(html_text, start):
        if tm.group(1) == "/":
            depth -= 1
            if depth == 0:
                return html_text[start:tm.start()]
        else:
            if not tm.group(0).endswith("/>"):
                depth += 1
    return ""


def normalize_html_if_needed(text):
    """若输入为 HTML 交付文档，提取标准区块转为结构化 Markdown 供统一校验。"""
    stripped = text.lstrip()
    if not (
        stripped.startswith("<!DOCTYPE")
        or stripped.startswith("<html")
        or 'id="article-body"' in text
        or 'id="article-content"' in text
    ):
        return text
    title = strip_html_tags(extract_html_id_inner(text, "article-title") or extract_html_id_inner(text, "copy-title"))
    summary = strip_html_tags(extract_html_id_inner(text, "article-summary") or extract_html_id_inner(text, "copy-summary"))
    lead_raw = strip_html_tags(extract_html_id_inner(text, "article-lead"))
    lead = re.sub(r"^\*\*导语[｜|：:]?\*\*\s*|^导语[｜|：:]\s*", "", lead_raw).strip()
    body = strip_html_tags(extract_html_id_inner(text, "article-main") or extract_html_id_inner(text, "article-body"))
    links = strip_html_tags(extract_html_id_inner(text, "article-links"))
    parts = []
    if title:
        parts.append("## 标题\n" + title)
    if summary:
        parts.append("## 摘要\n" + summary)
    if lead:
        parts.append("## 导语\n" + lead)
    if body:
        parts.append("## 正文\n" + body)
    if links:
        parts.append("## 参考链接\n" + links)
    return "\n\n".join(parts) if parts else strip_html_tags(text)


def is_section_boundary(line):
    """判断一行是否是新的章节/页标题（而非普通列表项或正文句）。"""
    s = line.strip()
    if not s:
        return False
    if re.match(r"^(?:#{1,6}\s|\*\*[^*]{1,20}\*\*$)", s):
        return True
    if re.match(r"^(?:[-*]\s*)?第\s*\d+\s*页(?:\s*[:：]|\s*$)", s) or re.match(r"^(?:[-*]\s*)?[Pp]\d+\b", s):
        return True
    # 形如「标签：」或「标签：内容」的元信息字段行
    m = re.match(r"^(?:[-*]\s*)?(?:\*\*)?([^*：:\s]{2,12})(?:\*\*)?\s*[：:]", s)
    if m and not re.search(r"[。！？?]", m.group(1)):
        label = m.group(1)
        if any(k in label for k in SECTION_NAMES + ("首图", "主标题", "大字", "副文案", "画面", "构图", "要点", "作者")):
            return True
    # 纯短标题行（如「自检结论」无冒号）
    pure = clean_md_inline(s).strip("：:")
    if len(pure) <= 14 and any(k in pure for k in SECTION_NAMES):
        return True
    return False


def find_section(text, include_kw):
    """提取标题包含 include_kw 的一段文本（不含标题行本身），遇到下一个章节边界停止。"""
    lines = text.splitlines()
    out = []
    inside = False
    for line in lines:
        s = line.strip()
        if not inside:
            # 匹配「## 摘要」「摘要：xxx」「- 摘要：xxx」
            pure_head = clean_md_inline(s)
            if include_kw in pure_head and len(pure_head) <= 32 and not pure_head.startswith("|"):
                inside = True
                parts = re.split(r"[：:]", pure_head, maxsplit=1)
                if len(parts) == 2 and parts[1].strip():
                    out.append(parts[1].strip())
            continue
        if is_section_boundary(line):
            break
        out.append(line)
    return "\n".join(out).strip()


def body_lines_for_prose(text, kind):
    """过滤掉标题候选、自检结论、关键词检查、文末链接等元信息块，返回正文 prose 行（保留页面主标题与配文）。"""
    skip_section = False
    result = []
    skip_headers = (
        "标题候选", "推荐标题", "自检结论", "关键词检查", "封面与配图建议",
        "封面建议", "摘要", "话题标签",
    ) + (LINK_SECTION_NAMES if kind == "article" else ())
    for line in text.splitlines():
        s = line.strip()
        if not s:
            result.append("")
            continue
        if skip_section:
            if is_section_boundary(line):
                label = clean_md_inline(s)
                if any(h in label for h in skip_headers) or label == "标题":
                    continue
                skip_section = False
                # 若恢复行只是「## 正文全文」「## 导语」「第 1 页」这类纯标签，不作为正文句子，但保留换行
                if len(label) <= 12 and "：" not in label and ":" not in label:
                    result.append("")
                    continue
            else:
                continue
        else:
            # 当前不在跳过块，若遇到 skip_headers 或单独的「## 标题」则进入跳过
            label = clean_md_inline(s)
            if is_section_boundary(line) and (any(h in label for h in skip_headers) or label == "标题"):
                skip_section = True
                continue

        if s.startswith("#"):
            result.append("")
            continue
        result.append(s)
    return result


def extract_lead(text, explicit):
    if explicit:
        return explicit.strip(), "参数传入"
    sec = find_section(text, "导语")
    if sec:
        joined = " ".join(ln.strip() for ln in sec.splitlines() if ln.strip())
        return clean_md_inline(joined), "自动提取"
    return None, None


def extract_summary(text, explicit):
    if explicit:
        return explicit.strip(), "参数传入"
    sec = find_section(text, "摘要")
    if sec:
        first_para = sec.split("\n\n")[0]
        joined = " ".join(ln.strip() for ln in first_para.splitlines() if ln.strip())
        return clean_md_inline(joined), "自动提取"
    m = re.search(r"(?:^|\n)[^\n]{0,10}摘要[^\n：:]{0,6}[：:]\s*([^\n]+)", text)
    if m:
        return clean_md_inline(m.group(1)), "自动提取"
    return None, None


def extract_cover_titles(text, explicit_list):
    if explicit_list:
        return [x.strip() for x in explicit_list]
    found = []
    for m in re.finditer(r"(?:主标题大字|图上主标题|首图主标题|首图大字|主标题)[^\n：:]{0,8}[：:]\s*([^\n]+)", text):
        val = clean_md_inline(m.group(1))
        # 若同行还有副文案说明，取第一段引号或竖线前的内容
        val = re.split(r"\s*(?:｜|\|)\s*", val)[0]
        if val and "建议" not in val[:4]:
            found.append(val)
    return found


def extract_titles(text, explicit_list):
    if explicit_list:
        return [x.strip() for x in explicit_list]
    sec = find_section(text, "标题候选") or find_section(text, "推荐标题") or find_section(text, "标题")
    titles = []
    for raw in sec.splitlines():
        s = clean_md_inline(raw)
        if not s or s.startswith("#"):
            continue
        s = re.sub(r"^\d+[.、)]\s*", "", s)
        s = re.sub(r"^(?:【推荐】|推荐[:：]|候选\s*\d+\s*[:：]?|标题\s*\d+\s*[:：])\s*", "", s)
        s = s.replace("【推荐】", "").strip()
        # 去掉常见理由分隔
        s = re.split(r"（推荐|（理由|（一句话|\(推荐|\(理由|——|\s+--\s+|\s+-\s+", s)[0].strip()
        s = s.strip("「」\"'“”* ")
        if s and len(s) <= 60 and "主标题" not in s and "封面" not in s:
            titles.append(s)
    return titles


def count_cjk_len(s):
    return len(re.sub(r"\s+", "", s))


class Reporter:
    def __init__(self):
        self.errors = []
        self.warnings = []
        self.infos = []

    def error(self, category, detail, fix):
        self.errors.append({"category": category, "detail": detail, "fix": fix})

    def warn(self, category, detail, fix):
        self.warnings.append({"category": category, "detail": detail, "fix": fix})

    def info(self, message):
        self.infos.append(message)


def lint(text, kind, rep, args):
    if not text.strip():
        rep.error("空稿", "未读到任何草稿内容", "检查文件路径或标准输入是否有内容")
        return

    text = normalize_html_if_needed(text)

    # 1. 标题检查
    titles = extract_titles(text, args.title)
    if args.title:
        for t in titles:
            n = count_cjk_len(t)
            if n > 32:
                rep.error("标题长度", "标题「%s」为 %d 字，超过 32 字硬上限" % (t, n), "压缩到 32 字以内，保留痛点/数字/冲突")
    else:
        # 自动模式：在整段文本候选中提取过的标题全部查长度
        for t in titles:
            n = count_cjk_len(t)
            if n > 32:
                rep.error("标题长度", "候选标题「%s」为 %d 字，超过 32 字" % (t, n), "缩短到 32 字以内")
        if not titles:
            rep.warn("标题候选", "未识别到 --title 参数或「标题候选」列表中的标题", "传 --title 可精确校验标题长度、连载编号与标题党")
    for t in titles:
        if CLICKBAIT_RE.search(t):
            rep.error("标题党", "标题「%s」含夸张/恐吓/逼读词汇" % t, "改成准确反映主旨、带具体收益或反差的表达")
        if SERIAL_RE.search(t):
            rep.error("连载编号", "标题「%s」带连载编号/期数后缀，抬高陌生人阅读门槛" % t, "去掉期数与（一）（二）编号，单篇独立成立")
        if count_cjk_len(t) < 4 and t:
            rep.warn("标题过短", "标题「%s」过短，信息量不足" % t, "补充对象、痛点或收益信息")

    for t in titles:
        if URL_RE.search(t):
            rep.error("标题含链接", "标题「%s」中带了链接" % t, "标题只写痛点与收益，链接一律移到文末或尾图说明")

    # 2. 摘要检查
    summary, src = extract_summary(text, args.summary)
    if summary is not None:
        n = count_cjk_len(summary)
        if kind == "article":
            if n > 200:
                rep.error("摘要超长", "摘要为 %d 字（%s），超过 200 汉字上限" % (n, src), "精简到 200 汉字以内，突出核心问题与读者收益")
            elif n > 120:
                rep.info("摘要为 %d 字（符合 <=200 汉字要求；若希望贴合微信后台 120 字默认截断上限，可酌情精简）" % n)
        else:
            if n > 120:
                rep.error("摘要超长", "摘要为 %d 字（%s），超过 120 字" % (n, src), "精简到 120 字以内，突出痛点+方法悬念")
    else:
        if kind == "article":
            rep.warn("摘要缺失", "未识别到摘要行或 --summary 参数", "补充不超过 200 汉字的摘要")

    # 2.5 文章导语检查（80–150 字）
    lead, lead_src = extract_lead(text, getattr(args, "lead", None))
    if kind == "article":
        if lead is None or not lead.strip():
            rep.error("导语缺失", "未识别到「## 导语」区块或 --lead 参数", "在文章开头补 80–150 字导语，说明「这篇文章解决什么问题」")
        else:
            ln_lead = count_cjk_len(lead)
            if ln_lead < 80 or ln_lead > 150:
                rep.error("导语字数不达标", "导语为 %d 字（%s），须控制在 80–150 字之间" % (ln_lead, lead_src), "调整导语到 80–150 字，直白说明这篇文章解决什么问题")

    # 3. 正文行与整体检查（排除自检结论与文末参考链接区块，防止误报）
    content_text = "\n".join(body_lines_for_prose(text, kind))

    # 3.5 文章广告法极限词红线检查（覆盖标题、摘要、导语、正文）
    if kind == "article":
        ad_hits = []
        scan_parts = [
            ("标题", " ".join(titles)),
            ("摘要", summary or ""),
            ("导语", lead or ""),
            ("正文", content_text),
        ]
        for part_name, part_txt in scan_parts:
            if not part_txt:
                continue
            for m in AD_LAW_BANNED_RE.finditer(part_txt):
                w = m.group(0)
                ctx_s = max(0, m.start() - 6)
                ctx_e = min(len(part_txt), m.end() + 6)
                ctx = re.sub(r"\s+", "", part_txt[ctx_s:ctx_e])
                ad_hits.append("%s「%s」(…%s…)" % (part_name, w, ctx))
        if ad_hits:
            rep.error(
                "广告法极限词",
                "检测到禁止出现的极限词（共 %d 处）：%s" % (len(ad_hits), "；".join(ad_hits[:6])),
                "「最、第一、顶级、国家级、唯一、首选、绝对、100%」一律不得出现，请全部改为客观表述",
            )

    # 4. 链接与硬广前置检查
    nonspace_all = re.sub(r"\s+", "", content_text)
    first_400 = nonspace_all[:400]
    last_25pct_start = max(0, int(len(nonspace_all) * 0.75))
    for m in URL_RE.finditer(content_text):
        pos = len(re.sub(r"\s+", "", content_text[:m.start()]))
        u = m.group(0)
        if kind == "article":
            rep.error("正文出现外链", "文章正文/导语中出现外部链接：%s" % u, "正文禁止出现外链，请统一移至文末「## 参考链接」区块")
        elif pos <= 400 or pos < last_25pct_start:
            rep.error("链接前置", "内容前部出现链接/仓库地址：%s" % u, "把链接移到尾图说明，前 400 字与首图不放链接")
        else:
            rep.warn("链接位置", "正文中段出现链接：%s" % u, "建议链接统一放末尾，避免打断阅读与营销感前置")
    hard_ad_m = HARD_AD_RE.search(first_400)
    if hard_ad_m:
        rep.error("硬广前置", "前 400 字出现硬广引导词「%s」" % hard_ad_m.group(0), "删除二维码/加微信类硬指令，改为价值内容后置轻引导")

    # 5. AI 腔与中文 AI 句式指纹检查
    hit_cliches = []
    for w in AI_CLICHES:
        if w in content_text:
            hit_cliches.append(w)
    for m in AI_CLICHE_REGEX.finditer(content_text):
        hit_cliches.append(m.group(0))
    if hit_cliches:
        uniq = list(dict.fromkeys(hit_cliches))
        rep.error("AI 腔套话", "检测到 AI 腔/黑话/鸡汤升华：%s" % "、".join(uniq), "全部删掉或改写成具体、口语化的人话")

    triad_hits = [m.group(0) for m in TRIAD_RE.finditer(content_text)]
    if triad_hits:
        rep.warn("三件套排比", "检测到三件套排比句式：%s" % "；".join(list(dict.fromkeys(triad_hits))[:2]), "只留最有力的一句，或把独立意思拆成不同句式")

    nom_hits = [m.group(0) for m in NOMINALIZATION_RE.finditer(content_text)]
    if len(nom_hits) >= 2:
        rep.warn("名词化弱动词", "检测到 %d 处名词化搭子：%s" % (len(nom_hits), "、".join(list(dict.fromkeys(nom_hits))[:4])), "直接改用动词本词（如「进行优化」→「优化」）")

    abs_hits = [m.group(0) for m in ABSTRACT_SUBJECT_RE.finditer(content_text)]
    if abs_hits:
        rep.warn("抽象主语", "检测到抽象主语表达：%s" % "、".join(list(dict.fromkeys(abs_hits))[:3]), "换成具体的人、团队、对话或真实场景")

    bin_hits = [m.group(0) for m in BINARY_CONTRAST_RE.finditer(content_text)]
    if len(bin_hits) >= 3:
        rep.warn("二元对立/假揭示密集", "全篇出现 %d 处「不是…而是 / 看似…本质」类句式" % len(bin_hits), "删去空转的否定铺垫，直接说核心判断")

    metaphor_hits = [m.group(0) for m in CLICHE_METAPHOR_RE.finditer(content_text)]
    if metaphor_hits:
        rep.warn("磨损比喻", "检测到高频 AI 比喻：%s" % "、".join(list(dict.fromkeys(metaphor_hits))[:3]), "删掉陈旧比喻，直接写具体事实或结果")

    ep_hits = [c for c in EIGHT_PART_CONNECTORS if c in content_text]
    if len(ep_hits) >= 3:
        rep.warn("八股连接词", "同篇密集出现分点套话：%s" % "、".join(ep_hits), "拆掉「首先/其次/最后」骨架，让各段用不同句式自然衔接")

    prose_char_count = len(nonspace_all)
    if prose_char_count >= 300:
        filler_hits = FILLER_WORD_RE.findall(content_text)
        rate = len(filler_hits) * 1000.0 / prose_char_count
        if rate > 8.0 and len(filler_hits) >= 4:
            rep.warn("虚词/程度副词偏密", "约 %d 字中出现 %d 次「非常/其实/真的/一种」等虚词（约 %.1f 次/千字）" % (prose_char_count, len(filler_hits), rate), "删掉不影响意思的程度副词与模糊虚词，提高信息密度")

    # 6. 占位符统计
    placeholders = re.findall(r"\[待补充[^\]]*\]", text)
    if placeholders:
        rep.warn("待补充占位", "草稿中有 %d 处 %s 占位" % (len(placeholders), "、".join(list(dict.fromkeys(placeholders))[:2])), "提醒用户发布前替换为真实数据/案例，不要带占位发布")

    # 7. 分类型专项检查
    if kind == "tietu":
        cover_titles = extract_cover_titles(text, args.cover_title)
        if cover_titles:
            for ct in cover_titles:
                n = count_cjk_len(ct)
                if n > 15:
                    rep.error("首图大字超长", "首图/页面主标题「%s」为 %d 字，超过 15 字" % (ct, n), "砍到 15 字以内，只留一个痛点或结果钩子")
        else:
            rep.warn("首图大字未识别", "未识别到页面主标题（主标题：xxx），也未传 --cover-title", "确保首图大字 ≤15 字且 3 秒可读，可用 --cover-title 精确校验")

        # 页数识别：第 N 页 / P N
        pages = set()
        for m in re.finditer(r"第\s*(\d+)\s*页|(?:^|\n|\s)[Pp](\d+)(?:\s|[:：.])", text):
            pages.add(int(m.group(1) or m.group(2)))
        if pages:
            mx = max(pages)
            if mx > 20:
                rep.error("页数超限", "识别到第 %d 页，超过平台 20 张图片上限" % mx, "合并相近页面，控制在 1–20 张")
            elif mx < 4:
                rep.warn("页数偏少", "识别到最多第 %d 页，推荐 4–8 页把干货拆透" % mx, "将多重点的单页拆开，补痛点页、干货页与总结清单页")
            elif mx > 8:
                rep.warn("页数偏多", "识别到 %d 页，超过建议的 4–8 页" % mx, "确认每页都有强信息增量，否则合并精简防跳失")

        # 话题标签
        tag_sec = find_section(text, "话题标签")
        tags = re.findall(r"#([^\s#，,。；;、！!？?：:（）()【】\[\]\"'“”‘’]+)", tag_sec or text)
        uniq_tags = list(dict.fromkeys(tags))
        if not uniq_tags:
            rep.warn("话题标签缺失", "未识别到 #话题标签", "补 2–4 个「大众场景词 + 领域词」标签")
        else:
            if len(uniq_tags) < 2 or len(uniq_tags) > 4:
                rep.warn("话题标签数量", "识别到 %d 个话题标签：%s" % (len(uniq_tags), " ".join("#" + t for t in uniq_tags)), "调整为 2–4 个强相关标签")
            for t in uniq_tags:
                if len(t) > 12:
                    rep.warn("标签偏窄/长", "标签「#%s」较长，可能是项目名或窄技术词" % t, "换成更大众的场景词 + 领域词组合")

        # 配图文案长度与结尾互动
        caption = find_section(text, "配图文案")
        if caption:
            plain_caption = re.sub(r"\s+", "", caption)
            plain_caption = plain_caption.replace("**", "")
            n = len(plain_caption)
            if n < 25:
                rep.warn("配文过短", "配图文案约 %d 字，可能不足以说清痛点与互动" % n, "前 2 行给痛点/结果，中间 2–3 个要点，结尾提问+收藏引导")
            elif n > 600:
                rep.warn("配文偏长", "配图文案约 %d 字，超过建议的 100–500 字区间" % n, "精简铺垫与重复卖点，保持纯文本短句")
            tail = caption[-350:]
            if not ("？" in tail or "?" in tail):
                rep.warn("配文结尾无提问", "配图文案结尾 350 字内未见问号", "补一个低门槛开放式提问引导评论")
            if not any(k in tail for k in ("收藏", "保存", "备用")):
                rep.warn("缺收藏引导", "配图文案结尾未出现收藏/保存引导", "自然补一句如「清单整理好了，收藏备用」")
    else:
        # 文章段落长度、加粗锚点、金句、开头、结尾
        paras = []
        cur = []
        for ln in body_lines_for_prose(text, kind):
            s = ln.strip()
            if not s:
                if cur:
                    paras.append(" ".join(cur))
                    cur = []
                continue
            # 跳过小标题、列表短项、表格、图片、分隔线
            if re.match(r"^(?:#{1,6}\s*|[-*]\s+|>\s*|\|.*\||---+$)", s):
                continue
            if re.match(r"^\d+[.、]\s*", s) and len(s) < 40:
                continue
            cur.append(s)
        if cur:
            paras.append(" ".join(cur))
        long_paras = [p for p in paras if len(re.sub(r"\s+", "", re.sub(r"\*\*", "", p))) > 180]
        if long_paras:
            rep.warn("段落偏长", "有 %d 个段落超过 180 字（最长约 %d 字），手机端容易超 3 行" % (len(long_paras), max(len(p) for p in long_paras)), "按意思拆成 2–3 行的短段，长短交替")

        body_plain_len = len(re.sub(r"\s+", "", content_text))
        bold_spans = re.findall(r"\*\*([^*]+)\*\*", content_text)
        bold_spans = [b for b in bold_spans if not b.startswith("#") and len(b.strip()) >= 4]
        if body_plain_len > 600 and len(bold_spans) < 4:
            rep.warn("加粗锚点少", "正文约 %d 字但只有 %d 处加粗锚点" % (body_plain_len, len(bold_spans)), "每 3–5 行设一处核心观点加粗，让读者只读加粗能串起全文")

        quote_lines = [ln for ln in body_lines_for_prose(text, kind) if re.match(r"^\s*(?:>\s*)?\*\*[^*]{4,25}\*\*\s*$", ln.strip())]
        if body_plain_len > 800 and not quote_lines:
            rep.warn("缺独立金句", "未识别到独立成行、≤25 字的加粗金句", "每 800 字左右安排一句有对比/画面感的短金句，独立成行加粗")

        # 句长节奏单调检查（连续 >=5 句长度高度趋同且均 >=14 字）
        sent_lens = []
        for p in paras:
            for seg in re.split(r"[。！？!?]+", re.sub(r"\*\*", "", p)):
                n_seg = count_cjk_len(seg)
                if 6 <= n_seg <= 60:
                    sent_lens.append(n_seg)
        for i in range(0, max(0, len(sent_lens) - 4)):
            win = sent_lens[i:i + 5]
            if (max(win) - min(win)) <= 4 and (sum(win) / 5.0) >= 14.0:
                rep.warn("句长节奏单调", "检测到连续 5 句长度高度趋同（%s 字）" % "/".join(str(x) for x in win), "把其中两句合并或拆成短句，拉开长短句节奏")
                break

        first_lines = [ln.strip() for ln in body_lines_for_prose(text, kind) if ln.strip()][:3]
        first_str = "".join(first_lines)[:150]
        if re.match(r"^(?:随着|在.{1,12}背景下|大家好|本文将|今天给大家分享|众所周知)", first_str):
            rep.warn("开头像背景铺垫", "开头以「%s…」起笔" % first_str[:18], "第一句直接给具体处境/对话冲突，第二句给判断，第三句给方法收益")

        tail = content_text[-600:]
        if not ("？" in tail or "?" in tail):
            rep.warn("结尾无互动提问", "正文结尾未见开放式提问", "补一个读者张口能答的问题引导评论")
        if not any(k in tail for k in ("推荐", "在看", "转发", "转给")):
            rep.warn("结尾无推荐/转发引导", "正文结尾未见「推荐/在看/转给」引导", "补点「推荐」或转发引导，并给出社交理由（转给某类人）")


def main():
    parser = argparse.ArgumentParser(
        description="公众号贴图/文章草稿体检（检查标题字数、首图大字、摘要、AI腔、链接前置、结构节奏等）"
    )
    parser.add_argument("draft", nargs="?", default="-", help="草稿文件路径；传 - 或不传则从标准输入读取（默认 -）")
    parser.add_argument("--type", "-t", required=True, choices=["article", "tietu"], help="草稿类型：article=文章，tietu=贴图")
    parser.add_argument("--title", action="append", help="要检查的标题，可重复传入多个候选；不传则尝试从「标题候选」段落提取")
    parser.add_argument("--summary", help="摘要文本（可选，不传则自动匹配「摘要：」行；文章限 <=200 汉字）")
    parser.add_argument("--lead", help="导语文本（可选，仅 article 模式使用，80–150 字）")
    parser.add_argument("--cover-title", action="append", help="贴图首图/页面主标题（大字），可重复传入；仅 tietu 模式使用")
    parser.add_argument("--json", action="store_true", help="以 JSON 格式输出结果，便于程序读取")
    args = parser.parse_args()

    try:
        if args.draft == "-":
            text = sys.stdin.read()
        else:
            with open(args.draft, "r", encoding="utf-8") as f:
                text = f.read()
    except Exception as e:
        print("读取草稿失败: %s" % e, file=sys.stderr)
        sys.exit(2)

    rep = Reporter()
    lint(text, args.type, rep, args)
    ok = len(rep.errors) == 0

    if args.json:
        print(json.dumps({
            "type": args.type,
            "pass": ok,
            "error_count": len(rep.errors),
            "warning_count": len(rep.warnings),
            "errors": rep.errors,
            "warnings": rep.warnings,
            "infos": rep.infos,
        }, ensure_ascii=False, indent=2))
    else:
        print("公众号草稿体检 (type=%s)" % args.type)
        print("-" * 40)
        for item in rep.errors:
            print("[ERROR] %s: %s" % (item["category"], item["detail"]))
            print("        建议: %s" % item["fix"])
        for item in rep.warnings:
            print("[WARN]  %s: %s" % (item["category"], item["detail"]))
            print("        建议: %s" % item["fix"])
        for msg in rep.infos:
            print("[INFO]  %s" % msg)
        print("-" * 40)
        print("统计: %d 个 ERROR, %d 个 WARN -> %s" % (len(rep.errors), len(rep.warnings), "PASS" if ok else "FAIL"))

    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
