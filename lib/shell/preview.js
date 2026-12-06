import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * The phone preview inside the canvas.
 *
 * It renders the same serializer the draft write uses, so what the frame shows
 * and what WeChat stores cannot drift apart. The frame is 375 wide; the font
 * size and background are preview-only state and are never written to the work,
 * a version, or localStorage.
 */
import { useState } from 'react';
import { DEFAULT_ARTICLE_THEME, serializeArticle } from '../shared/article.js';
/** The three body sizes the frame offers. Only the preview uses them. */
export const PREVIEW_SIZES = ['small', 'standard', 'large'];
/** The three backgrounds the frame offers. Only the preview uses them. */
export const PREVIEW_BACKGROUNDS = ['white', 'paper', 'dark'];
/** Frame scale only. The article HTML stays on the theme that will be sent. */
const SIZE_SCALE = { small: '0.882', standard: '1', large: '1.118' };
const BACKGROUND = {
    white: { page: '#ffffff', ink: '#333333' },
    paper: { page: '#fbf7ef', ink: '#3a352c' },
    dark: { page: '#1f2124', ink: '#dddddd' },
};
const SIZE_LABEL = {
    small: 'previewSmall',
    standard: 'previewStandard',
    large: 'previewLarge',
};
const BACKGROUND_LABEL = {
    white: 'previewWhite',
    paper: 'previewPaper',
    dark: 'previewDark',
};
/**
 * The device frame. Font size and background live in this component's state,
 * so a reload returns to the defaults and the work is never touched.
 */
export function PhonePreview({ t, title, blocks, imageUrl, theme, linksKept = true }) {
    const [size, setSize] = useState('standard');
    const [background, setBackground] = useState('white');
    const colors = BACKGROUND[background];
    const article = serializeArticle({
        blocks,
        theme: theme ?? DEFAULT_ARTICLE_THEME,
        ...(linksKept ? {} : { linksKept: false }),
        // The preview may draw a local path; the draft write may not.
        allowRefFallback: true,
        ...(imageUrl === undefined ? {} : { imageUrl }),
    });
    return (_jsxs("div", { className: "dsh-matrix-studio-device-wrap", "data-preview": "frame", children: [_jsxs("div", { className: "dsh-matrix-studio-device-controls", children: [_jsxs("label", { children: [_jsx("span", { children: t('previewSize') }), _jsx("select", { "aria-label": t('previewSize'), "data-preview-size": "", value: size, onChange: event => { setSize(event.target.value); }, children: PREVIEW_SIZES.map(option => (_jsx("option", { value: option, children: t(SIZE_LABEL[option]) }, option))) })] }), _jsxs("label", { children: [_jsx("span", { children: t('previewBackground') }), _jsx("select", { "aria-label": t('previewBackground'), "data-preview-background": "", value: background, onChange: event => { setBackground(event.target.value); }, children: PREVIEW_BACKGROUNDS.map(option => (_jsx("option", { value: option, children: t(BACKGROUND_LABEL[option]) }, option))) })] }), _jsx("span", { className: "dsh-matrix-studio-hint", children: t('previewHint') }), linksKept ? null : _jsx("p", { className: "dsh-matrix-studio-hint", "data-preview": "links-plain", children: t('linksPlain') })] }), _jsxs("div", { className: "dsh-matrix-studio-device", "data-device-width": "375", "data-preview-paper": background, "data-preview-scale": size, style: {
                    width: '375px',
                    background: colors.page,
                    color: colors.ink,
                    transform: `scale(${SIZE_SCALE[size]})`,
                    transformOrigin: 'top center',
                }, children: [_jsx("div", { className: "dsh-matrix-studio-device-notch", "aria-hidden": "true" }), _jsx("p", { className: "dsh-matrix-studio-device-title", style: { color: colors.ink }, children: article.title.length > 0 ? article.title : title }), article.html.length > 0 ? (
                    // The serializer has already escaped every text node and allowed only
                    // the whitelisted tags, so this is the one place raw HTML is intended.
                    _jsx("div", { className: "dsh-matrix-studio-device-body", "data-preview-body": "", dangerouslySetInnerHTML: { __html: article.html } })) : (_jsx("p", { className: "dsh-matrix-studio-hint", children: t('previewEmpty') }))] })] }));
}
//# sourceMappingURL=preview.js.map