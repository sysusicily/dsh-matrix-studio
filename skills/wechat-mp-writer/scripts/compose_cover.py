#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
公众号拼接封面图生成与拼接脚本（上 2.35:1 横图 + 下 1:1 方图）

支持两种模式：
1. 拼接模式（推荐：配合 AI 生图工具先生成两张与文章高度相关的图，再拼接）：
   python3 compose_cover.py --wide wide.png --square square.png --out cover-composite.png

2. 杂志风自动生成模式（当环境无外部生图工具时的兜底方案）：
   python3 compose_cover.py --title "周报总被批没重点？3 步改出清晰汇报" --subtitle "结论先行 + 风险前置 + 直接可用的结构模板" --tag "职场效率" --theme blue --out cover-composite.png

输出尺寸：900 x 1283 PNG（上 900x383 [2.35:1] + 下 900x900 [1:1]）
"""

import argparse
import math
import os
import sys

WIDE_W, WIDE_H = 900, 383      # 2.35:1
SQUARE_W, SQUARE_H = 900, 900  # 1:1
TOTAL_W, TOTAL_H = 900, WIDE_H + SQUARE_H  # 900 x 1283

THEMES = {
    "blue": {
        "bg_top": (20, 42, 82),
        "bg_bottom": (38, 86, 166),
        "accent": (96, 165, 250),
        "accent_soft": (59, 130, 246),
        "pill_bg": (255, 255, 255, 36),
        "text": (255, 255, 255),
        "subtext": (219, 234, 254),
    },
    "emerald": {
        "bg_top": (15, 58, 52),
        "bg_bottom": (20, 108, 92),
        "accent": (110, 231, 183),
        "accent_soft": (52, 211, 153),
        "pill_bg": (255, 255, 255, 36),
        "text": (255, 255, 255),
        "subtext": (209, 250, 229),
    },
    "ink": {
        "bg_top": (24, 24, 29),
        "bg_bottom": (52, 56, 68),
        "accent": (245, 180, 97),
        "accent_soft": (217, 151, 68),
        "pill_bg": (255, 255, 255, 30),
        "text": (250, 250, 250),
        "subtext": (212, 212, 220),
    },
    "amber": {
        "bg_top": (84, 42, 18),
        "bg_bottom": (154, 78, 30),
        "accent": (253, 212, 128),
        "accent_soft": (245, 158, 11),
        "pill_bg": (255, 255, 255, 36),
        "text": (255, 251, 242),
        "subtext": (254, 243, 199),
    },
}

FONT_CANDIDATES = [
    # macOS
    "/System/Library/Fonts/Hiragino Sans GB.ttc",
    "/System/Library/Fonts/STHeiti Medium.ttc",
    "/System/Library/Fonts/Supplemental/Songti.ttc",
    "/System/Library/Fonts/PingFang.ttc",
    # Linux
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
    "/usr/share/fonts/noto-cjk/NotoSansCJK-Bold.ttc",
    "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc",
    # Windows
    "C:/Windows/Fonts/msyhbd.ttc",
    "C:/Windows/Fonts/msyh.ttc",
    "C:/Windows/Fonts/simhei.ttf",
]


def find_font_path(custom=None):
    if custom and os.path.exists(custom):
        return custom
    for p in FONT_CANDIDATES:
        if os.path.exists(p):
            return p
    return None


def center_crop_resize(img, target_w, target_h):
    from PIL import Image
    src_w, src_h = img.size
    target_ratio = target_w / float(target_h)
    src_ratio = src_w / float(src_h)
    if src_ratio > target_ratio:
        new_w = int(round(src_h * target_ratio))
        left = (src_w - new_w) // 2
        box = (left, 0, left + new_w, src_h)
    else:
        new_h = int(round(src_w / target_ratio))
        top = (src_h - new_h) // 2
        box = (0, top, src_w, top + new_h)
    cropped = img.crop(box)
    resampling = getattr(Image, "Resampling", Image).LANCZOS
    return cropped.resize((target_w, target_h), resampling)


def stitch_two_images(wide_path, square_path, out_path):
    from PIL import Image
    wide = Image.open(wide_path).convert("RGB")
    square = Image.open(square_path).convert("RGB")

    wide_fit = center_crop_resize(wide, WIDE_W, WIDE_H)
    square_fit = center_crop_resize(square, SQUARE_W, SQUARE_H)

    canvas = Image.new("RGB", (TOTAL_W, TOTAL_H), (255, 255, 255))
    canvas.paste(wide_fit, (0, 0))
    canvas.paste(square_fit, (0, WIDE_H))

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    canvas.save(out_path, format="PNG", optimize=True)
    return out_path


def make_gradient(width, height, top_rgb, bottom_rgb):
    from PIL import Image
    img = Image.new("RGB", (width, height))
    pixels = []
    for y in range(height):
        t = y / float(max(1, height - 1))
        r = int(top_rgb[0] + (bottom_rgb[0] - top_rgb[0]) * t)
        g = int(top_rgb[1] + (bottom_rgb[1] - top_rgb[1]) * t)
        b = int(top_rgb[2] + (bottom_rgb[2] - top_rgb[2]) * t)
        pixels.extend([(r, g, b)] * width)
    img.putdata(pixels)
    return img


def wrap_cjk_text(draw, text, font, max_width, max_lines=3):
    lines = []
    cur = ""
    for ch in text.strip():
        if ch == "\n":
            if cur:
                lines.append(cur)
                cur = ""
            continue
        test = cur + ch
        bbox = draw.textbbox((0, 0), test, font=font)
        if (bbox[2] - bbox[0]) <= max_width or not cur:
            cur = test
        else:
            lines.append(cur)
            cur = ch
            if len(lines) >= max_lines - 1:
                break
    if cur:
        lines.append(cur)
    if len(lines) > max_lines:
        lines = lines[:max_lines]
    return lines


def draw_decorative_layer(panel, theme, is_square=False):
    from PIL import Image, ImageDraw
    w, h = panel.size
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    ac = theme["accent"]
    acs = theme["accent_soft"]

    if not is_square:
        # 2.35:1 横图：右侧柔和几何光圈与极细网格线
        d.ellipse((w - 310, -110, w + 90, 290), fill=(ac[0], ac[1], ac[2], 32))
        d.ellipse((w - 220, 120, w + 40, 380), fill=(acs[0], acs[1], acs[2], 24))
        d.ellipse((-120, h - 180, 180, h + 120), fill=(255, 255, 255, 16))
        for x in range(60, w, 120):
            d.line((x, 0, x, h), fill=(255, 255, 255, 10), width=1)
        d.rectangle((56, 48, 62, h - 48), fill=(ac[0], ac[1], ac[2], 210))
    else:
        # 1:1 方图：上下对称杂志感几何构图与卡片框
        d.ellipse((w - 360, -140, w + 140, 360), fill=(ac[0], ac[1], ac[2], 34))
        d.ellipse((-160, h - 380, 340, h + 120), fill=(acs[0], acs[1], acs[2], 28))
        d.rounded_rectangle((56, 56, w - 56, h - 56), radius=28, outline=(255, 255, 255, 45), width=2)
        d.rectangle((96, 118, 176, 125), fill=(ac[0], ac[1], ac[2], 230))
        # 右下角极简点阵装饰
        for gx in range(w - 210, w - 90, 24):
            for gy in range(h - 210, h - 90, 24):
                d.ellipse((gx, gy, gx + 5, gy + 5), fill=(255, 255, 255, 38))

    return Image.alpha_composite(panel.convert("RGBA"), overlay).convert("RGB")


def generate_editorial_cover(title, subtitle, tag, theme_name, out_path, font_path=None):
    from PIL import Image, ImageDraw, ImageFont
    theme = THEMES.get(theme_name, THEMES["blue"])
    fp = find_font_path(font_path)
    if fp:
        font_tag = ImageFont.truetype(fp, 22)
        font_wide_title = ImageFont.truetype(fp, 44)
        font_wide_sub = ImageFont.truetype(fp, 22)
        font_sq_title = ImageFont.truetype(fp, 56)
        font_sq_sub = ImageFont.truetype(fp, 28)
        font_foot = ImageFont.truetype(fp, 20)
    else:
        font_tag = font_wide_title = font_wide_sub = font_sq_title = font_sq_sub = font_foot = ImageFont.load_default()

    # 1. 上半部分：2.35:1 横图 (900 x 383)
    wide = make_gradient(WIDE_W, WIDE_H, theme["bg_top"], theme["bg_bottom"])
    wide = draw_decorative_layer(wide, theme, is_square=False)
    dw = ImageDraw.Draw(wide)

    w_lines = wrap_cjk_text(dw, title, font_wide_title, max_width=730, max_lines=2)
    s_lines = wrap_cjk_text(dw, subtitle, font_wide_sub, max_width=720, max_lines=2) if subtitle else []

    # 计算内容总高度并在 900x383 横图内垂直居中
    total_h = 0
    tag_box_h = 0
    if tag:
        tb = dw.textbbox((0, 0), tag, font=font_tag)
        tag_box_h = (tb[3] - tb[1]) + 18
        total_h += tag_box_h + 24
    w_line_hs = [(dw.textbbox((0, 0), ln, font=font_wide_title)[3] - dw.textbbox((0, 0), ln, font=font_wide_title)[1]) for ln in w_lines]
    total_h += sum(w_line_hs) + max(0, len(w_line_hs) - 1) * 16
    s_line_hs = [(dw.textbbox((0, 0), ln, font=font_wide_sub)[3] - dw.textbbox((0, 0), ln, font=font_wide_sub)[1]) for ln in s_lines]
    if s_line_hs:
        total_h += 18 + sum(s_line_hs) + max(0, len(s_line_hs) - 1) * 10

    y_cur = max(44, (WIDE_H - total_h) // 2)
    if tag:
        tb = dw.textbbox((0, 0), tag, font=font_tag)
        tw = tb[2] - tb[0]
        pill = Image.new("RGBA", wide.size, (0, 0, 0, 0))
        pd = ImageDraw.Draw(pill)
        pd.rounded_rectangle((86, y_cur, 86 + tw + 34, y_cur + tag_box_h), radius=18, fill=theme["pill_bg"])
        wide = Image.alpha_composite(wide.convert("RGBA"), pill).convert("RGB")
        dw = ImageDraw.Draw(wide)
        dw.text((103, y_cur + 7), tag, font=font_tag, fill=theme["accent"])
        y_cur += tag_box_h + 24

    for ln, lh in zip(w_lines, w_line_hs):
        dw.text((86, y_cur), ln, font=font_wide_title, fill=theme["text"])
        y_cur += lh + 16

    if s_lines:
        y_cur += 2
        for ln, sh in zip(s_lines, s_line_hs):
            dw.text((86, y_cur), ln, font=font_wide_sub, fill=theme["subtext"])
            y_cur += sh + 10

    # 2. 下半部分：1:1 方图 (900 x 900)
    sq = make_gradient(SQUARE_W, SQUARE_H, theme["bg_bottom"], theme["bg_top"])
    sq = draw_decorative_layer(sq, theme, is_square=True)
    ds = ImageDraw.Draw(sq)

    y_sq = 165
    if tag:
        ds.text((96, y_sq), tag, font=font_sq_sub, fill=theme["accent"])
        y_sq += 58

    sq_lines = wrap_cjk_text(ds, title, font_sq_title, max_width=700, max_lines=4)
    for ln in sq_lines:
        ds.text((96, y_sq), ln, font=font_sq_title, fill=theme["text"])
        lb = ds.textbbox((0, 0), ln, font=font_sq_title)
        y_sq += (lb[3] - lb[1]) + 26

    if subtitle:
        y_sq += 26
        ds.line((96, y_sq, 216, y_sq), fill=theme["accent"], width=3)
        y_sq += 32
        sub_lines = wrap_cjk_text(ds, subtitle, font_sq_sub, max_width=690, max_lines=3)
        for ln in sub_lines:
            ds.text((96, y_sq), ln, font=font_sq_sub, fill=theme["subtext"])
            sb = ds.textbbox((0, 0), ln, font=font_sq_sub)
            y_sq += (sb[3] - sb[1]) + 16

    # 底部留干净视觉装饰线，不印技术标签字样
    ds.rectangle((96, SQUARE_H - 104, 156, SQUARE_H - 99), fill=theme["accent"])

    # 3. 拼接（上 2.35:1 横图 + 下 1:1 方图）
    canvas = Image.new("RGB", (TOTAL_W, TOTAL_H), (255, 255, 255))
    canvas.paste(wide, (0, 0))
    canvas.paste(sq, (0, WIDE_H))

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    canvas.save(out_path, format="PNG", optimize=True)
    return out_path


def main():
    parser = argparse.ArgumentParser(description="生成或拼接公众号双图封面（上 2.35:1 横图 + 下 1:1 方图）")
    parser.add_argument("--wide", help="2.35:1 横图路径（拼接模式）")
    parser.add_argument("--square", help="1:1 方图路径（拼接模式）")
    parser.add_argument("--title", help="封面主标题（自动生成模式）")
    parser.add_argument("--subtitle", default="", help="封面副标题/核心卖点（自动生成模式）")
    parser.add_argument("--tag", default="", help="主题标签（自动生成模式）")
    parser.add_argument("--theme", default="blue", choices=list(THEMES.keys()), help="配色主题（自动生成模式）")
    parser.add_argument("--font", help="自定义中文字体文件路径（可选）")
    parser.add_argument("--out", required=True, help="输出拼接封面图 PNG 路径")
    args = parser.parse_args()

    try:
        import PIL  # noqa: F401
    except ImportError:
        print("错误：需要安装 Pillow（pip install pillow）以生成/拼接 PNG 封面图。", file=sys.stderr)
        sys.exit(2)

    if args.wide and args.square:
        out = stitch_two_images(args.wide, args.square, args.out)
        print("已拼接双图封面（上 900x383 [2.35:1] + 下 900x900 [1:1]）-> %s" % out)
    elif args.title:
        out = generate_editorial_cover(args.title, args.subtitle, args.tag, args.theme, args.out, args.font)
        print("已生成杂志风双图拼接封面（上 900x383 [2.35:1] + 下 900x900 [1:1]）-> %s" % out)
    else:
        parser.error("请提供 (--wide 和 --square) 进行拼接，或提供 --title 进行自动生成。")


if __name__ == "__main__":
    main()
