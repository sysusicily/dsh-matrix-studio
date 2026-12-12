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
.doc-paper .dp-tools {padding:6px 10px;min-height:44px;box-sizing:border-box;border-bottom:1px solid var(--line);z-index:2}
.doc-paper .dp-more {display:none}
.doc-paper .dp-note {padding:4px 12px;background:var(--wash);justify-content:space-between;overflow-wrap:anywhere}
.doc-paper .dp-scroll {
  flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:clamp(12px,3cqw,32px);
  background:color-mix(in srgb,var(--ink) 4%,var(--paper));scroll-padding:50px;
}
.doc-paper .dp-body {
  position:relative;max-width:816px;box-sizing:border-box;min-height:100%;margin:auto;
  padding:clamp(24px,7cqw,76px) clamp(16px,8cqw,80px) 96px;
  border:1px solid var(--line);box-shadow:0 2px 12px #0000000a;background:var(--paper);
  color:var(--ink);font:16px/1.85 system-ui,sans-serif;outline:none;overflow-wrap:anywhere;
  white-space:pre-wrap;user-select:text;-webkit-user-select:text;cursor:text;caret-color:var(--focus);
}
.doc-paper .dp-body:focus-visible {border-color:color-mix(in srgb,var(--focus) 45%,var(--line))}
.doc-paper .dp-body[data-empty]::before {content:attr(data-placeholder);position:absolute;opacity:.48;pointer-events:none}
.doc-paper .dp-body>* {margin:0 0 .9em}
.doc-paper .dp-body :is(h1,h2,h3) {line-height:1.4;font-weight:650;margin-block:1.2em .55em}
.doc-paper .dp-body>:first-child {margin-top:0}
.doc-paper .dp-body :is(ul,ol) {padding-inline-start:1.6em}
.doc-paper .dp-body blockquote {border-inline-start:3px solid var(--focus);padding-inline-start:1em}
.doc-paper .dp-body pre {white-space:pre-wrap;background:var(--wash);padding:12px;border-radius:8px}
.doc-paper .dp-body table {width:100%;border-collapse:collapse;table-layout:fixed}
.doc-paper .dp-body :is(td,th) {border:1px solid var(--line);padding:.4em}
.doc-paper .dp-body a {color:var(--focus);text-decoration:underline;cursor:pointer}
.doc-paper .dp-body img {display:block;margin:auto;max-width:100%;min-height:28px;cursor:pointer}
.doc-paper .dp-body img[data-attached] {outline:2px solid #d09c2e;outline-offset:3px}
.doc-paper .dp-body img[data-picked] {outline:2px solid var(--focus);outline-offset:3px}
.doc-paper .dp-body figcaption {text-align:center;font-size:.88em;opacity:.8;margin-top:.5em}
.doc-paper :is(.dp-bar,.dp-link) {
  position:absolute;z-index:3;padding:4px;background:var(--paper);border:1px solid var(--line);
  box-shadow:0 3px 18px #0002;border-radius:10px;max-width:calc(100% - 16px);flex-wrap:wrap;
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