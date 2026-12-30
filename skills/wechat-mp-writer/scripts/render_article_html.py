#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
微信公众号文章 HTML 发布工作台渲染器（仅使用 Python 标准库）

排版规范严格对齐手机端高可读内联样式：
- 正文根容器：无衬线中文字体栈、15px 正文、1.85 行高、0.4px 字距、#2C3E50 字色
- 普通段落：段前 0、段后 14px（转场段 18px-22px），支持 **加粗** 与 ==荧光高亮==
- 一级小节标题：17px 粗体 + 左侧 4px 主题竖条、段前 26px、段后 12px（section+p 结构防微信覆盖）
- 二级小标题：14.5px 粗体 #1E3A8A、段前 18px、段后 8px
- 导语框（80-150 字）：浅蓝底卡片 #F0F5FF、14.5px、1.8 行高、段后 22px
- 文中金句块：15.5px 粗体、#F8FAFC 底 + #1E3A8A 竖条、上下 16px/18px；结尾金句自动切换 #EFF6FF + #1D4ED8
- 正反对比卡（> ❌ ... / > ✅ ...）、灰底要点卡、深色代码框（#0F172A）、表格、文末参考链接卡片（#F8FAFC 13px）
- 顶部发布工作台提供：多候选标题点击切换、一键复制标题、一键复制摘要（<=200 汉字）、一键复制富文本正文、拼接封面预览与下载

输入 Markdown 结构示例：
  ## 标题
  推荐主标题
  （或使用 ## 标题候选 列出多个候选标题，首条默认选中，工作台支持点击切换）

  ## 摘要
  不超过200汉字的摘要内容

  ## 导语
  80-150字导语，说明这篇文章解决什么问题。

  ## 正文
  ### 一、模块小标题
  正文段落……

  ## 参考链接
  - 示例资料：https://example.com
"""

import argparse
import base64
import html
import mimetypes
import os
import re
import sys

THEMES = {
    "blue": {
        "primary": "#1D4ED8",
        "primary_hover": "#1E40AF",
        "primary_dark": "#1E3A8A",
        "lead_bg": "#F0F5FF",
        "lead_border": "#DBEAFE",
        "end_quote_bg": "#EFF6FF",
        "table_head_bg": "#F8FAFC",
    },
    "emerald": {
        "primary": "#0F766E",
        "primary_hover": "#115E59",
        "primary_dark": "#134E4A",
        "lead_bg": "#F0FDF9",
        "lead_border": "#CCFBF1",
        "end_quote_bg": "#ECFDF5",
        "table_head_bg": "#F6FBFA",
    },
    "ink": {
        "primary": "#334155",
        "primary_hover": "#1E293B",
        "primary_dark": "#0F172A",
        "lead_bg": "#F8FAFC",
        "lead_border": "#E2E8F0",
        "end_quote_bg": "#F1F5F9",
        "table_head_bg": "#F8FAFC",
    },
    "amber": {
        "primary": "#B45309",
        "primary_hover": "#92400E",
        "primary_dark": "#78350F",
        "lead_bg": "#FFFBEB",
        "lead_border": "#FDE68A",
        "end_quote_bg": "#FEF3C7",
        "table_head_bg": "#FCF9F4",
    },
}

FONT_STACK = (
    "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', "
    "'Microsoft YaHei', sans-serif"
)


def parse_structured_md(md_text):
    """按顶级二级标题切分：标题/标题候选 / 摘要 / 导语 / 正文 / 参考链接。"""
    sections = {"title_raw": "", "summary": "", "lead": "", "body": "", "links": ""}
    key_map = {
        "标题候选": "title_raw",
        "推荐标题": "title_raw",
        "标题": "title_raw",
        "摘要": "summary",
        "导语": "lead",
        "正文全文": "body",
        "正文": "body",
        "参考链接": "links",
        "延伸阅读": "links",
        "文末链接": "links",
        "参考资料": "links",
    }
    cur = None
    buf = {k: [] for k in sections}
    for line in md_text.splitlines():
        m = re.match(r"^##\s+(.+?)\s*$", line)
        if m:
            head = m.group(1).strip()
            matched = None
            for kw, slot in key_map.items():
                if head == kw or head.startswith(kw):
                    matched = slot
                    break
            if matched is not None:
                cur = matched
                continue
        if cur is not None:
            buf[cur].append(line)
    for k in sections:
        sections[k] = "\n".join(buf[k]).strip()
    return sections


def parse_title_candidates(title_raw):
    """解析单个或多个标题候选，返回 [{'title': str, 'why': str}, ...]。"""
    items = []
    for raw in title_raw.splitlines():
        s = raw.strip()
        if not s:
            continue
        s = re.sub(r"^[-*]\s*", "", s)
        s = re.sub(r"^\d+[.、)]\s*", "", s)
        s = s.replace("**", "").strip()
        why = ""
        m_why = re.split(r"\s*(?:（推荐|（理由|（备选|\(推荐|\(理由|——|｜|\|)\s*", s, maxsplit=1)
        title_text = m_why[0].strip()
        if len(m_why) == 2:
            why = m_why[1].rstrip("）)").strip()
        title_text = re.sub(r"^(?:★|【推荐】|推荐[:：])\s*", "", title_text).strip("「」\"'“” ")
        if title_text:
            items.append({"title": title_text, "why": why})
    return items


def render_inline_md(text):
    """渲染行内代码、==荧光高亮==、**加粗** 与 *斜体*。"""
    esc = html.escape(text)
    esc = re.sub(
        r"`([^`]+)`",
        r'<code style="font-family: Menlo, Monaco, Consolas, monospace; font-size: 13px; '
        r'background-color: #F1F5F9; color: #0F172A; padding: 1px 5px; border-radius: 4px;">\1</code>',
        esc,
    )
    esc = re.sub(
        r"==([^=]+)==",
        r'<span style="background-color: #FEF08A; padding: 1px 4px; color: #0F172A;">\1</span>',
        esc,
    )
    esc = re.sub(
        r"\*\*([^*]+)\*\*",
        r'<strong style="color: #0F172A; font-weight: bold;">\1</strong>',
        esc,
    )
    esc = re.sub(
        r"(?<!\*)\*([^*]+)\*(?!\*)",
        r'<em style="font-style: italic; color: #475569;">\1</em>',
        esc,
    )
    return esc


def md_to_wechat_html(md_text, theme):
    """将正文 Markdown 转为严格对齐手机端规范的微信内联样式 HTML。"""
    primary = theme["primary"]
    primary_dark = theme["primary_dark"]
    end_quote_bg = theme["end_quote_bg"]

    lines = md_text.splitlines()
    blocks = []  # list of (kind, html_str)
    i = 0
    n = len(lines)

    p_style = "margin: 0 0 14px;"
    h2_p_style = (
        f"margin: 0; font-size: 17px; font-weight: bold; color: #0F172A; "
        f"border-left: 4px solid {primary}; padding-left: 10px; line-height: 1.4;"
    )
    h3_style = f"margin: 18px 0 8px; font-size: 14.5px; font-weight: bold; color: {primary_dark}; line-height: 1.5;"
    quote_style = (
        f"margin: 16px 0 18px; padding: 10px 14px; background-color: #F8FAFC; "
        f"border-left: 4px solid {primary_dark}; font-size: 15.5px; color: #0F172A; "
        "font-weight: bold; line-height: 1.6;"
    )
    end_quote_style = (
        f"margin: 22px 0 16px; padding: 12px 14px; background-color: {end_quote_bg}; "
        f"border-left: 4px solid {primary}; font-size: 15.5px; color: #0F172A; "
        "font-weight: bold; line-height: 1.6;"
    )
    li_style = "margin: 0 0 8px; font-size: 15px; line-height: 1.8; color: #2C3E50;"

    while i < n:
        line = lines[i]
        s = line.strip()
        if not s:
            i += 1
            continue

        # 深色代码块 / 实测输出框（#0F172A）
        if s.startswith("```"):
            code_lines = []
            i += 1
            while i < n and not lines[i].strip().startswith("```"):
                code_lines.append(lines[i])
                i += 1
            i += 1
            code_esc = html.escape("\n".join(code_lines))
            blocks.append((
                "code",
                '<section style="background-color: #0F172A; border-radius: 8px; '
                'padding: 12px 15px; margin: 0 0 16px; color: #E2E8F0; '
                'font-family: Menlo, Monaco, Consolas, monospace; font-size: 13px; '
                'line-height: 1.75; white-space: pre-wrap; word-break: break-all;">'
                f"{code_esc}</section>",
            ))
            continue

        # 分隔线
        if re.match(r"^[-*_]{3,}$", s):
            blocks.append(("hr", '<hr style="border: none; border-top: 1px solid #E2E8F0; margin: 22px 0;" />'))
            i += 1
            continue

        # 标题（## / ### -> 一级模块大标题 section+p；#### -> 二级小标题）
        hm = re.match(r"^(#{2,4})\s+(.+)$", s)
        if hm:
            lvl = len(hm.group(1))
            title_html = render_inline_md(hm.group(2).strip())
            if lvl <= 3:
                blocks.append((
                    "h2",
                    f'<section style="margin: 26px 0 12px;"><p style="{h2_p_style}">{title_html}</p></section>',
                ))
            else:
                blocks.append(("h3", f'<p style="{h3_style}">{title_html}</p>'))
            i += 1
            continue

        # 独立加粗金句行
        qm = re.match(r"^\*\*([^*]{4,42})\*\*$", s)
        if qm:
            q_txt = qm.group(1).strip()
            blocks.append(("quote", q_txt))
            i += 1
            continue

        # 引用块 >（自动识别 ❌ 反例浅红卡、✅ 正例浅绿卡、💬 指令浅蓝卡，其余为常规金句/卡片）
        if s.startswith(">"):
            q_lines = []
            while i < n and lines[i].strip().startswith(">"):
                q_lines.append(re.sub(r"^>\s?", "", lines[i].strip()))
                i += 1
            first_q = q_lines[0] if q_lines else ""
            joined_html = "<br />".join(render_inline_md(x) for x in q_lines if x)
            if first_q.startswith("❌") or first_q.startswith("**❌") or first_q.startswith("⚠️") or first_q.startswith("**⚠️"):
                blocks.append((
                    "bad_card",
                    '<section style="background-color: #FEF2F2; border: 1px solid #FECACA; '
                    'border-radius: 8px; padding: 10px 13px; margin: 10px 0; '
                    f'font-size: 13.5px; color: #991B1B; line-height: 1.7;">{joined_html}</section>',
                ))
            elif first_q.startswith("✅") or first_q.startswith("**✅"):
                blocks.append((
                    "good_card",
                    '<section style="background-color: #ECFDF5; border: 1px solid #A7F3D0; '
                    'border-radius: 8px; padding: 10px 13px; margin: 0 0 14px; '
                    f'font-size: 13.5px; color: #065F46; line-height: 1.7;">{joined_html}</section>',
                ))
            elif first_q.startswith("💬") or first_q.startswith("**💬"):
                blocks.append((
                    "prompt_card",
                    f'<section style="background-color: #F0F7FF; border: 1px solid #BFDBFE; '
                    f'border-left: 4px solid {primary}; border-radius: 0 6px 6px 0; '
                    'padding: 10px 12px; margin: 8px 0 12px; font-size: 13px; '
                    f'color: #0F172A; line-height: 1.75;">{joined_html}</section>',
                ))
            else:
                blocks.append((
                    "card_quote",
                    f'<section style="background-color: #F8FAFC; border: 1px solid #E2E8F0; '
                    'border-radius: 8px; padding: 12px 14px; margin: 12px 0 16px; '
                    f'font-size: 14px; color: #1E293B; line-height: 1.75;">{joined_html}</section>',
                ))
            continue

        # Markdown 表格
        if s.startswith("|") and i + 1 < n and re.match(r"^\|[\s:|-]+\|$", lines[i + 1].strip()):
            headers = [c.strip() for c in s.strip("|").split("|")]
            i += 2
            rows = []
            while i < n and lines[i].strip().startswith("|"):
                rows.append([c.strip() for c in lines[i].strip().strip("|").split("|")])
                i += 1
            tbl = [
                '<table style="width: 100%; border-collapse: collapse; margin: 16px 0 18px; '
                f'font-family: {FONT_STACK}; font-size: 13.5px; line-height: 1.65; color: #2C3E50;">',
                "<thead><tr>",
            ]
            for h_cell in headers:
                tbl.append(
                    f'<th style="background-color: {theme["table_head_bg"]}; color: #0F172A; '
                    'font-weight: bold; text-align: left; padding: 9px 11px; '
                    'border: 1px solid #E2E8F0;">' + render_inline_md(h_cell) + "</th>"
                )
            tbl.append("</tr></thead><tbody>")
            for r in rows:
                tbl.append("<tr>")
                for cell in r:
                    tbl.append(
                        '<td style="padding: 9px 11px; border: 1px solid #E2E8F0; '
                        'vertical-align: top;">' + render_inline_md(cell) + "</td>"
                    )
                tbl.append("</tr>")
            tbl.append("</tbody></table>")
            blocks.append(("table", "".join(tbl)))
            continue

        # 无序列表
        if re.match(r"^[-*+]\s+", s):
            items = []
            while i < n and re.match(r"^[-*+]\s+", lines[i].strip()):
                item_txt = re.sub(r"^[-*+]\s+", "", lines[i].strip())
                items.append(f'<li style="{li_style}">{render_inline_md(item_txt)}</li>')
                i += 1
            blocks.append((
                "ul",
                '<ul style="margin: 0 0 16px; padding-left: 20px; list-style-type: disc;">'
                + "".join(items)
                + "</ul>",
            ))
            continue

        # 有序列表
        if re.match(r"^\d+[.、)]\s+", s):
            items = []
            while i < n and re.match(r"^\d+[.、)]\s+", lines[i].strip()):
                item_txt = re.sub(r"^\d+[.、)]\s+", "", lines[i].strip())
                items.append(f'<li style="{li_style}">{render_inline_md(item_txt)}</li>')
                i += 1
            blocks.append((
                "ol",
                '<ol style="margin: 0 0 16px; padding-left: 20px;">'
                + "".join(items)
                + "</ol>",
            ))
            continue

        # 普通段落
        p_lines = []
        while i < n:
            cur_s = lines[i].strip()
            if (
                not cur_s
                or cur_s.startswith("#")
                or cur_s.startswith(">")
                or cur_s.startswith("```")
                or cur_s.startswith("|")
                or re.match(r"^[-*+]\s+", cur_s)
                or re.match(r"^\d+[.、)]\s+", cur_s)
                or re.match(r"^[-*_]{3,}$", cur_s)
                or re.match(r"^\*\*[^*]{4,42}\*\*$", cur_s)
            ):
                break
            p_lines.append(cur_s)
            i += 1
        para_text = " ".join(p_lines)
        blocks.append(("p", f'<p style="{p_style}">{render_inline_md(para_text)}</p>'))

    # 识别最后一条独立金句（若位于后半段，按结尾收束金句样式渲染）
    last_quote_idx = -1
    for idx, (k, _) in enumerate(blocks):
        if k == "quote":
            last_quote_idx = idx

    rendered = []
    for idx, (k, payload) in enumerate(blocks):
        if k == "quote":
            q_esc = html.escape(payload)
            st = end_quote_style if (idx == last_quote_idx and idx >= len(blocks) - 5) else quote_style
            rendered.append(f'<p style="{st}">{q_esc}</p>')
        else:
            rendered.append(payload)

    return "\n".join(rendered)


def render_links_block(links_md):
    if not links_md.strip():
        return ""
    items = []
    for raw in links_md.splitlines():
        s = raw.strip()
        if not s:
            continue
        s = re.sub(r"^[-*+]\s+", "", s)
        s = re.sub(r"\[([^\]]+)\]\((https?://[^)]+)\)", r"\1：\2", s)
        items.append(
            '<p style="margin: 0 0 6px; font-size: 13px; color: #64748B; line-height: 1.7; word-break: break-all;">'
            + html.escape(s)
            + "</p>"
        )
    if not items:
        return ""
    return (
        '<section id="article-links" style="background-color: #F8FAFC; border: 1px solid #E2E8F0; '
        'border-radius: 8px; padding: 12px 14px; margin: 18px 0 6px;">'
        '<p style="margin: 0 0 6px; font-size: 13px; font-weight: bold; color: #334155;">参考链接与延伸阅读</p>'
        + "\n".join(items)
        + "</section>"
    )


def encode_file_data_uri(path):
    if not path or not os.path.exists(path):
        return ""
    mime, _ = mimetypes.guess_type(path)
    if not mime:
        mime = "image/png"
    with open(path, "rb") as f:
        b64 = base64.b64encode(f.read()).decode("ascii")
    return f"data:{mime};base64,{b64}"


def count_chars(s):
    return len(re.sub(r"\s+", "", s))


def build_html_document(title_items, summary, lead, body_md, links_md, cover_uri, wide_uri, square_uri, theme_name):
    theme = THEMES.get(theme_name, THEMES["blue"])
    primary = theme["primary"]
    primary_hover = theme["primary_hover"]
    primary_dark = theme["primary_dark"]

    main_title = title_items[0]["title"]
    main_title_esc = html.escape(main_title)
    summary_esc = html.escape(summary.strip())

    # 备选标题切换列表（超过 1 个时展示）
    title_opts_html = ""
    if len(title_items) > 1:
        opt_rows = []
        for idx, item in enumerate(title_items):
            t_str = item["title"]
            t_esc = html.escape(t_str)
            t_js = t_str.replace("\\", "\\\\").replace("'", "\\'")
            t_len = count_chars(t_str)
            active_cls = " active" if idx == 0 else ""
            prefix = "★ " if idx == 0 else f"{idx + 1}. "
            why_html = f'<div class="title-opt-why">{html.escape(item["why"])}</div>' if item["why"] else ""
            opt_rows.append(
                f'<div class="title-opt{active_cls}" onclick="selectTitle(this, \'{t_js}\')">'
                f'<div class="title-opt-main">{prefix}{t_esc} <span class="opt-len">{t_len}字</span></div>'
                f"{why_html}</div>"
            )
        title_opts_html = '<div class="title-list">' + "\n".join(opt_rows) + "</div>"

    # 导语框（内联样式，位于 #article-body 顶部）
    lead_html = ""
    if lead.strip():
        lead_paras = [p.strip() for p in re.split(r"\n\s*\n", lead.strip()) if p.strip()]
        inner = "<br />".join(render_inline_md(p) for p in lead_paras)
        lead_html = (
            f'<section id="article-lead" style="background-color: {theme["lead_bg"]}; '
            f'border: 1px solid {theme["lead_border"]}; border-left: 4px solid {primary}; '
            'border-radius: 8px; padding: 12px 14px; margin: 0 0 22px; '
            'font-size: 14.5px; line-height: 1.8; color: #1E293B;">'
            f'<strong style="color: {primary_dark}; font-weight: bold;">导语｜</strong>{inner}'
            "</section>"
        )

    body_html = md_to_wechat_html(body_md, theme)
    links_html = render_links_block(links_md)

    # 封面卡片
    cover_card = ""
    if cover_uri:
        extra_btns = ""
        if wide_uri:
            extra_btns += f'<a class="btn btn-sub" href="{wide_uri}" download="封面_235x1横图.png">下载 2.35:1 横图</a>'
        if square_uri:
            extra_btns += f'<a class="btn btn-sub" href="{square_uri}" download="封面_1x1方图.png">下载 1:1 方图</a>'
        cover_card = f"""
  <div class="card">
    <div class="card-head">
      <div class="card-title">文章封面（上横 2.35:1 + 下方 1:1 全宽无缝合成）</div>
      <div class="btn-group">
        <a class="btn" href="{cover_uri}" download="公众号封面合成_上235下1.png">下载合成图 PNG</a>
        {extra_btns}
      </div>
    </div>
    <div class="cover-preview">
      <img src="{cover_uri}" alt="封面合成预览：上2.35:1横图 下1:1方图" />
      <div class="cover-note">上方为 900×383（2.35:1）消息列表主封面，下方为 900×900（1:1）转发卡片方图；全宽无缝合成 900×1283。</div>
    </div>
  </div>"""

    lead_len = count_chars(lead)

    return f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>{main_title_esc}｜公众号发布工作台</title>
<style>
  * {{ box-sizing: border-box; }}
  body {{
    margin: 0;
    padding: 24px 16px 64px;
    font-family: {FONT_STACK};
    background: #F1F5F9;
    color: #0F172A;
  }}
  .workspace {{ max-width: 820px; margin: 0 auto; }}
  .top-bar {{
    background: #0F172A;
    color: #FFFFFF;
    border-radius: 14px;
    padding: 18px 22px;
    margin-bottom: 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
  }}
  .top-bar h1 {{ font-size: 18px; margin: 0 0 4px; }}
  .top-bar p {{ font-size: 12.5px; color: #CBD5E1; margin: 0; }}
  .badge {{
    background: #FDE047;
    color: #0F172A;
    font-weight: 800;
    font-size: 12px;
    padding: 5px 10px;
    border-radius: 999px;
  }}
  .card {{
    background: #FFFFFF;
    border: 1px solid #E2E8F0;
    border-radius: 12px;
    padding: 18px 20px;
    margin-bottom: 16px;
    box-shadow: 0 1px 2px rgba(15,23,42,0.04);
  }}
  .card-head {{
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
    gap: 10px;
    flex-wrap: wrap;
  }}
  .card-title {{
    font-size: 14px;
    font-weight: 700;
    color: {primary_dark};
    display: flex;
    align-items: center;
    gap: 8px;
  }}
  .count-tag {{
    font-size: 11.5px;
    font-weight: 600;
    color: #059669;
    background: #D1FAE5;
    padding: 2px 8px;
    border-radius: 999px;
  }}
  .btn {{
    border: none;
    background: {primary};
    color: #FFFFFF;
    font-size: 13px;
    font-weight: 600;
    padding: 8px 14px;
    border-radius: 8px;
    cursor: pointer;
    transition: background 0.15s ease;
    text-decoration: none;
    display: inline-block;
  }}
  .btn:hover {{ background: {primary_hover}; }}
  .btn.copied {{ background: #059669; }}
  .btn-sub {{
    background: #F1F5F9;
    color: #1E293B;
    border: 1px solid #CBD5E1;
  }}
  .btn-sub:hover {{ background: #E2E8F0; }}
  .btn-group {{ display: flex; gap: 8px; flex-wrap: wrap; }}
  .field-box {{
    background: #F8FAFC;
    border: 1px solid #E2E8F0;
    border-radius: 8px;
    padding: 12px 14px;
    font-size: 15px;
    line-height: 1.6;
    color: #0F172A;
  }}
  .title-list {{
    margin-top: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }}
  .title-opt {{
    border: 1px solid #E2E8F0;
    border-radius: 8px;
    padding: 9px 12px;
    cursor: pointer;
    background: #FFFFFF;
    transition: all 0.15s ease;
  }}
  .title-opt:hover {{ border-color: #93C5FD; background: #F8FAFC; }}
  .title-opt.active {{ border-color: {primary}; background: {theme["lead_bg"]}; }}
  .title-opt-main {{ font-size: 13.5px; font-weight: 700; color: #0F172A; }}
  .opt-len {{
    font-size: 11px;
    font-weight: 600;
    color: {primary_hover};
    background: {theme["lead_border"]};
    padding: 1px 6px;
    border-radius: 999px;
    margin-left: 6px;
  }}
  .title-opt-why {{ font-size: 12px; color: #64748B; margin-top: 3px; }}
  .cover-preview {{
    text-align: center;
    background: #F8FAFC;
    border: 1px dashed #CBD5E1;
    border-radius: 10px;
    padding: 14px;
  }}
  .cover-preview img {{
    max-width: 420px;
    width: 100%;
    height: auto;
    border-radius: 8px;
    display: block;
    margin: 0 auto;
    box-shadow: 0 4px 12px rgba(15,23,42,0.12);
  }}
  .cover-note {{ margin-top: 8px; font-size: 12px; color: #64748B; }}
  .phone-frame {{
    max-width: 677px;
    margin: 8px auto 0;
    background: #FFFFFF;
    border: 1px solid #E2E8F0;
    border-radius: 10px;
    padding: 24px 20px;
  }}
  .toast {{
    position: fixed;
    right: 24px;
    bottom: 24px;
    background: #0F172A;
    color: #FFFFFF;
    padding: 10px 16px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    opacity: 0;
    transform: translateY(10px);
    transition: all 0.2s ease;
    pointer-events: none;
    z-index: 999;
  }}
  .toast.show {{ opacity: 1; transform: translateY(0); }}
</style>
</head>
<body>
<div class="workspace">

  <div class="top-bar">
    <div>
      <h1>公众号发布工作台</h1>
      <p>正文全部采用微信公众号草稿箱原生兼容的内联样式（15px / 1.85 行高 / 0.4px 字距），一键复制不丢格式。</p>
    </div>
    <span class="badge">内联排版 · 无损直贴</span>
  </div>

  <!-- 标题 -->
  <div class="card">
    <div class="card-head">
      <div class="card-title">文章标题 <span class="count-tag" id="title-count">计算中...</span></div>
      <button class="btn" onclick="copyText('article-title', this, '已复制标题')">一键复制标题</button>
    </div>
    <div class="field-box" id="article-title" style="font-weight: 700; font-size: 17px;">{main_title_esc}</div>
    {title_opts_html}
  </div>

  <!-- 摘要 -->
  <div class="card">
    <div class="card-head">
      <div class="card-title">文章摘要 <span class="count-tag" id="summary-count">计算中...</span></div>
      <button class="btn" onclick="copyText('article-summary', this, '已复制摘要')">一键复制摘要</button>
    </div>
    <div class="field-box" id="article-summary">{summary_esc}</div>
  </div>
  {cover_card}

  <!-- 正文 -->
  <div class="card">
    <div class="card-head">
      <div class="card-title">正文预览（导语 {lead_len} 字 · 手机端阅读规范内联样式）</div>
      <button class="btn" onclick="copyRichBody(this)">一键复制正文（含完整格式）</button>
    </div>

    <div class="phone-frame">
      <!-- ====== 以下 #article-body 内的所有内容将连同完整内联格式被复制进公众号草稿箱 ====== -->
      <section id="article-body" style="font-family: {FONT_STACK}; font-size: 15px; line-height: 1.85; color: #2C3E50; letter-spacing: 0.4px; word-break: break-word;">
        {lead_html}
        <section id="article-main">
          {body_html}
        </section>
        {links_html}
      </section>
      <!-- ====== #article-body 结束 ====== -->
    </div>
  </div>

</div>

<div class="toast" id="toast">已复制</div>

<script>
  function updateTitleCount() {{
    var len = document.getElementById('article-title').innerText.trim().length;
    var el = document.getElementById('title-count');
    el.textContent = len + ' / 32 字';
    el.style.background = len > 32 ? '#FEE2E2' : '#D1FAE5';
    el.style.color = len > 32 ? '#991B1B' : '#059669';
  }}

  function selectTitle(node, text) {{
    document.getElementById('article-title').innerText = text;
    document.querySelectorAll('.title-opt').forEach(function (el) {{ el.classList.remove('active'); }});
    node.classList.add('active');
    updateTitleCount();
    showToast('已切换主标题，点击右侧按钮复制');
  }}

  (function () {{
    updateTitleCount();
    var summary = document.getElementById('article-summary').innerText.trim();
    var el = document.getElementById('summary-count');
    el.textContent = summary.length + ' / 200 字';
    if (summary.length > 200) {{
      el.style.background = '#FEE2E2';
      el.style.color = '#991B1B';
    }}
  }})();

  function showToast(msg) {{
    var t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(function () {{ t.classList.remove('show'); }}, 2000);
  }}

  function flashBtn(btn, label) {{
    var orig = btn.textContent;
    btn.classList.add('copied');
    btn.textContent = '✓ ' + label;
    setTimeout(function () {{
      btn.classList.remove('copied');
      btn.textContent = orig;
    }}, 1800);
  }}

  async function copyText(elementId, btn, msg) {{
    var text = document.getElementById(elementId).innerText.trim();
    try {{
      if (navigator.clipboard && navigator.clipboard.writeText) {{
        await navigator.clipboard.writeText(text);
      }} else {{
        throw new Error('fallback');
      }}
    }} catch (e) {{
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }}
    flashBtn(btn, msg);
    showToast(msg);
  }}

  async function copyRichBody(btn) {{
    var node = document.getElementById('article-body');
    var htmlStr = node.outerHTML;
    var plainStr = node.innerText || '';

    if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {{
      try {{
        var item = new ClipboardItem({{
          'text/html': new Blob([htmlStr], {{ type: 'text/html' }}),
          'text/plain': new Blob([plainStr], {{ type: 'text/plain' }})
        }});
        await navigator.clipboard.write([item]);
        flashBtn(btn, '已复制富文本正文');
        showToast('已复制完整格式正文，直接粘贴到公众号草稿箱即可');
        return;
      }} catch (e) {{}}
    }}

    var range = document.createRange();
    range.selectNodeContents(node);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    try {{
      document.execCommand('copy');
      flashBtn(btn, '已复制富文本正文');
      showToast('已复制完整格式正文，直接粘贴到公众号草稿箱即可');
    }} catch (err) {{
      showToast('复制失败，请手动全选预览区复制');
    }}
    sel.removeAllRanges();
  }}
</script>
</body>
</html>
"""


def main():
    parser = argparse.ArgumentParser(description="将公众号文章草稿渲染为带一键无损复制与拼接封面的自包含 HTML 工作台")
    parser.add_argument("--input", "-i", help="结构化 Markdown 文件路径（## 标题 / ## 摘要 / ## 导语 / ## 正文 / ## 参考链接）")
    parser.add_argument("--title", help="文章主标题（覆盖 Markdown 中的主标题）")
    parser.add_argument("--summary", help="文章摘要（覆盖 Markdown 中的摘要，<=200 汉字）")
    parser.add_argument("--lead", help="导语（覆盖 Markdown 中的导语，80-150 字）")
    parser.add_argument("--body-file", help="正文 Markdown 文件路径（不使用 --input 时可单独传）")
    parser.add_argument("--links-file", help="文末参考链接 Markdown 文件路径（可选）")
    parser.add_argument("--cover", help="拼接封面图路径（上 2.35:1 横图 + 下 1:1 方图 PNG）")
    parser.add_argument("--wide-cover", help="可选：2.35:1 单张横图路径（提供单独下载按钮）")
    parser.add_argument("--square-cover", help="可选：1:1 单张方图路径（提供单独下载按钮）")
    parser.add_argument("--theme", default="blue", choices=list(THEMES.keys()), help="排版主题色")
    parser.add_argument("--out", "-o", required=True, help="输出 HTML 文件路径")
    args = parser.parse_args()

    sections = {"title_raw": "", "summary": "", "lead": "", "body": "", "links": ""}
    if args.input:
        with open(args.input, "r", encoding="utf-8") as f:
            sections = parse_structured_md(f.read())
    if args.body_file:
        with open(args.body_file, "r", encoding="utf-8") as f:
            sections["body"] = f.read().strip()
    if args.links_file:
        with open(args.links_file, "r", encoding="utf-8") as f:
            sections["links"] = f.read().strip()
    if args.summary:
        sections["summary"] = args.summary.strip()
    if args.lead:
        sections["lead"] = args.lead.strip()

    title_items = parse_title_candidates(sections["title_raw"])
    if args.title:
        title_items = [{"title": args.title.strip(), "why": ""}] + [
            x for x in title_items if x["title"] != args.title.strip()
        ]

    if not title_items or not sections["body"]:
        print("错误：至少需要提供文章标题与正文内容（通过 --input 或 --title + --body-file）。", file=sys.stderr)
        sys.exit(2)

    cover_uri = encode_file_data_uri(args.cover) if args.cover else ""
    wide_uri = encode_file_data_uri(args.wide_cover) if args.wide_cover else ""
    square_uri = encode_file_data_uri(args.square_cover) if args.square_cover else ""

    doc = build_html_document(
        title_items=title_items,
        summary=sections["summary"],
        lead=sections["lead"],
        body_md=sections["body"],
        links_md=sections["links"],
        cover_uri=cover_uri,
        wide_uri=wide_uri,
        square_uri=square_uri,
        theme_name=args.theme,
    )

    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as f:
        f.write(doc)
    print("已生成微信公众号 HTML 发布工作台 -> %s" % args.out)


if __name__ == "__main__":
    main()
