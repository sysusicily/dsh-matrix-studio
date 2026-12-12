export const docPaperStyles = `
.doc-paper {
  --paper:var(--dsw-alias-bg-base,Canvas);
  --ink:var(--dsw-alias-label-primary,CanvasText);
  --line:var(--dsw-alias-border-l2,color-mix(in srgb,var(--ink) 18%,transparent));
  --focus:var(--dsw-alias-link,#3773cb);
  --wash:color-mix(in srgb,var(--focus) 13%,transparent);
  position:relative;display:flex;flex-direction:column;flex:1;min-height:0;min-width:0;
  container:paper / inline-size;background:var(--paper);color:var(--ink);font-size:13px;
}
.doc-paper :is(button,select,input) {
  color:inherit;background:transparent;border:1px solid transparent;border-radius:8px;
  padding:4px 7px;min-height:30px;font:inherit;white-space:nowrap;
}
.doc-paper :is(button,select) {cursor:pointer}
.doc-paper :is(select,input) {background:var(--paper);border-color:var(--line);min-width:0}
.doc-paper button:is(:not(:disabled):hover,[aria-pressed=true],[aria-expanded=true]) {color:var(--focus);background:var(--wash)}
.doc-paper button[aria-pressed=mixed] {border-bottom-color:var(--focus)}
.doc-paper :disabled {opacity:.45;cursor:default}
.doc-paper :is(button,input,select,img):focus-visible {outline:2px solid var(--focus);outline-offset:1px}
.doc-paper :is(.dp-tools,.dp-formats,.dp-bar,.dp-note,.dp-link) {display:flex;align-items:center;gap:4px}
.doc-paper .dp-tools {
  padding:6px 12px;min-height:44px;box-sizing:border-box;
  border-bottom:1px solid color-mix(in srgb,var(--line) 72%,transparent);
  background:color-mix(in srgb,var(--ink) 1.5%,var(--paper));z-index:2;
}
.doc-paper .dp-sep {
  width:1px;height:16px;background:color-mix(in srgb,var(--line) 80%,transparent);margin:0 4px;flex:none;
}
.doc-paper .dp-more {display:none}
.doc-paper .dp-note {padding:6px 14px;background:var(--wash);justify-content:space-between;overflow-wrap:anywhere}
.doc-paper .dp-scroll {
  flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:clamp(14px,3.2cqw,34px);
  background:
    radial-gradient(85% 360px at 50% -40px,color-mix(in srgb,var(--focus) 7%,transparent),transparent 70%),
    color-mix(in srgb,var(--ink) 3.5%,var(--paper));
  scroll-padding:50px;
}
/* The page itself: one elevated sheet, generous leading, matching the reading view. */
.doc-paper .dp-body {
  position:relative;max-width:820px;box-sizing:border-box;min-height:100%;margin:auto;
  padding:clamp(26px,5.6cqw,58px) clamp(22px,6.5cqw,66px) 96px;
  border:1px solid color-mix(in srgb,var(--line) 75%,transparent);
  box-shadow:0 1px 2px rgb(15 23 42 / 4%),0 18px 42px -24px rgb(15 23 42 / 14%);
  border-radius:14px;background:var(--paper);
  color:var(--ink);
  font:16px/1.82 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif;
  letter-spacing:.002em;outline:none;overflow-wrap:anywhere;
  white-space:pre-wrap;user-select:text;-webkit-user-select:text;cursor:text;caret-color:var(--focus);
  -webkit-font-smoothing:antialiased;
}
.doc-paper .dp-body:focus-visible {border-color:color-mix(in srgb,var(--focus) 45%,var(--line))}
.doc-paper .dp-body[data-empty]::before {content:attr(data-placeholder);position:absolute;opacity:.48;pointer-events:none}
.doc-paper .dp-body>* {margin:0 0 1.08em}
.doc-paper .dp-body>:first-child {margin-top:0}
.doc-paper .dp-body :is(h1,h2,h3,h4,h5,h6) {line-height:1.34;font-weight:660;letter-spacing:-.014em;margin-block:1.95em .65em;color:var(--ink)}
.doc-paper .dp-body h1 {font-size:1.76em;line-height:1.25;margin-top:.15em;letter-spacing:-.022em}
.doc-paper .dp-body h2 {font-size:1.34em;padding-bottom:.38em;border-bottom:1px solid color-mix(in srgb,var(--line) 80%,transparent)}
.doc-paper .dp-body h3 {font-size:1.14em}
.doc-paper .dp-body :is(h4,h5,h6) {font-size:1em;color:color-mix(in srgb,var(--ink) 84%,transparent)}
.doc-paper .dp-body :is(ul,ol) {padding-inline-start:1.55em}
.doc-paper .dp-body li {margin:.32em 0}
.doc-paper .dp-body li::marker {color:color-mix(in srgb,var(--ink) 50%,transparent)}
.doc-paper .dp-body blockquote {
  border-inline-start:3.5px solid var(--focus);
  padding:.8em 1.15em;border-radius:0 10px 10px 0;
  background:color-mix(in srgb,var(--focus) 7%,transparent);color:color-mix(in srgb,var(--ink) 82%,transparent);
}
.doc-paper .dp-body blockquote>*:last-child {margin-bottom:0}
.doc-paper .dp-body code {
  padding:.12em .38em;border-radius:6px;background:var(--wash);border:1px solid color-mix(in srgb,var(--line) 75%,transparent);
  font:.875em/1.55 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
}
.doc-paper .dp-body pre {
  white-space:pre-wrap;padding:14px 16px;border-radius:12px;
  border:1px solid color-mix(in srgb,var(--line) 80%,transparent);background:var(--wash);
  font:13.5px/1.68 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
}
.doc-paper .dp-body pre code {padding:0;background:none;border:0;font:inherit}
.doc-paper .dp-body table {
  width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;margin:1.5em 0;
  font-size:.93em;border-radius:10px;overflow:hidden;
  border:1px solid color-mix(in srgb,var(--line) 82%,transparent);
  box-shadow:0 1px 2px rgb(15 23 42 / 3%);
}
.doc-paper .dp-body :is(td,th) {
  padding:.65em .9em;text-align:left;vertical-align:top;
  border-bottom:1px solid color-mix(in srgb,var(--line) 78%,transparent);
}
.doc-paper .dp-body :is(td,th)+:is(td,th) {
  border-inline-start:1px solid color-mix(in srgb,var(--line) 55%,transparent);
}
.doc-paper .dp-body tr:last-child td {border-bottom:0}
.doc-paper .dp-body th {background:color-mix(in srgb,var(--ink) 3.5%,var(--paper));font-weight:620;font-size:.9em}
.doc-paper .dp-body a {color:var(--focus);text-decoration:underline;text-underline-offset:2px;cursor:pointer}
.doc-paper .dp-body mark {background:color-mix(in srgb,var(--focus) 16%,transparent);color:inherit;padding:.04em .16em;border-radius:4px}
.doc-paper .dp-body hr {
  margin:2.4em auto;height:1px;border:0;
  background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--line) 88%,transparent) 18%,color-mix(in srgb,var(--line) 88%,transparent) 82%,transparent);
}
.doc-paper .dp-body img {
  display:block;margin:1.8em auto;max-width:100%;height:auto;border-radius:10px;min-height:28px;cursor:pointer;
  border:1px solid color-mix(in srgb,var(--line) 75%,transparent);
}
.doc-paper .dp-body img[data-attached] {outline:2px solid #d09c2e;outline-offset:3px}
.doc-paper .dp-body img[data-picked] {outline:2px solid var(--focus);outline-offset:3px}
.doc-paper .dp-body figcaption {text-align:center;font-size:.88em;opacity:.8;margin-top:.5em}
.doc-paper :is(.dp-bar,.dp-link) {
  position:absolute;z-index:3;padding:4px;background:var(--paper);border:1px solid color-mix(in srgb,var(--line) 88%,transparent);
  box-shadow:0 4px 18px rgb(15 23 42 / 14%);border-radius:10px;max-width:calc(100% - 16px);flex-wrap:wrap;
}
.doc-paper .dp-bar button:first-child {
  background:var(--focus);color:#fff;font-weight:600;
}
.doc-paper .dp-bar button:first-child:hover:not(:disabled) {
  background:color-mix(in srgb,var(--focus) 88%,#000);color:#fff;
}
.doc-paper .dp-link {top:48px;left:8px;padding:8px}
.doc-paper .dp-link input {flex:1 1 120px}
.doc-paper .dp-preview {position:fixed;inset:0;display:grid;place-items:center;background:#000b;z-index:20}
.doc-paper .dp-preview img {max-width:95%;max-height:90vh;object-fit:contain}
.doc-paper .dp-preview button {position:absolute;top:12px;right:12px;font-size:22px;color:white}
@container paper (max-width:660px) {
  .doc-paper .dp-more {display:block}
  .doc-paper .dp-formats {display:none}
  .doc-paper .dp-formats[data-open=true] {
    display:flex;flex-wrap:wrap;position:absolute;top:44px;left:4px;right:4px;
    padding:8px;background:var(--paper);box-shadow:0 4px 12px #0002;border-radius:8px;
  }
}
`;
//# sourceMappingURL=styles-doc-paper.js.map