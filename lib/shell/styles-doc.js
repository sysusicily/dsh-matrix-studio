export const docStyles = `
/* The document canvas: a quiet toolbar, a chat column, and a page on a desk. */
.ms-doc {
  flex:1; display:flex; flex-direction:column; container:writing / inline-size;
  width:100%; height:100%; min-width:0; min-height:0; overflow:hidden;
  border:1px solid var(--ms-line); border-radius:16px; background:var(--dsw-alias-bg-base);
  color:var(--dsw-alias-label-primary); font-size:14px;
  box-shadow:0 1px 2px rgb(16 24 40 / 4%), 0 18px 40px -34px rgb(16 24 40 / 45%);
}
/* --- Head: identity on the left, view controls on the right ------------- */
.ms-doc-head {
  display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap;
  gap:6px 10px; padding:8px 12px; min-height:52px; box-sizing:border-box;
  border-bottom:1px solid var(--ms-line);
  background:linear-gradient(180deg, color-mix(in srgb, var(--ms-panel) 70%, transparent), transparent);
}
.ms-doc-head-main { display:flex; align-items:center; gap:7px; flex:1 1 260px; min-width:0 }
.ms-doc-head-tools { display:flex; align-items:center; gap:5px; flex:0 1 auto; flex-wrap:wrap; justify-content:flex-end }
.ms-doc-back { display:inline-flex; align-items:center; gap:5px }
.ms-doc :is(.ms-doc-head,.ms-doc-actions,.ms-doc-note,.ms-doc-dialog) :is(button,select) {
  font:inherit; color:inherit; min-height:30px; min-width:0; cursor:pointer;
  background:var(--ms-panel); border:1px solid var(--ms-line); padding:4px 9px; border-radius:8px;
  transition:background-color 130ms ease, border-color 130ms ease, color 130ms ease;
}
.ms-doc :is(.ms-doc-head,.ms-doc-actions,.ms-doc-note,.ms-doc-dialog) button:hover:not(:disabled) { background:var(--ms-brand-wash); border-color:var(--ms-line-strong) }
.ms-doc :is(.ms-doc-head,.ms-doc-actions,.ms-doc-note,.ms-doc-dialog) :is(button,select):focus-visible { outline:2px solid var(--ms-brand); outline-offset:-1px }
.ms-doc button:disabled { opacity:.5; cursor:default }
.ms-doc .ms-doc-back { background:transparent; border-color:transparent; color:var(--dsw-alias-label-secondary); padding-inline:6px }
.ms-doc .ms-doc-back:hover:not(:disabled) { color:var(--dsw-alias-label-primary); background:var(--ms-brand-wash) }
.ms-doc .ms-doc-head .ms-doc-title {
  flex:1 1 120px; min-width:0; text-align:left; background:none; border-color:transparent;
  font-weight:650; font-size:14px; letter-spacing:-0.01em; overflow:hidden; white-space:nowrap; text-overflow:ellipsis;
  padding-inline:4px;
}
.ms-doc .ms-doc-head .ms-doc-title-input {
  flex:1 1 160px; min-width:0; min-height:30px; padding:3px 8px; border-radius:8px;
  border:1px solid var(--ms-line-strong); background:var(--dsw-alias-bg-base); font-weight:650;
}
.ms-doc-format {
  flex:none; padding:2px 6px; border-radius:5px; background:var(--ms-panel-2);
  color:var(--ms-accent); font:600 10px/1.5 ui-monospace, monospace; letter-spacing:.08em;
}
.ms-doc-status {
  flex:none; display:inline-flex; align-items:center; gap:4px; margin-right:2px;
  color:var(--dsw-alias-label-tertiary); font-size:11px; white-space:nowrap;
}
.ms-doc-status::before {
  content:''; width:5px; height:5px; border-radius:999px; background:color-mix(in srgb, var(--ms-accent) 62%, transparent);
}
.ms-doc-status[data-dirty="true"]::before { background:var(--ms-amber) }
/* Segmented view switch. */
.ms-doc .ms-doc-views {
  display:inline-flex; align-items:center; gap:2px; padding:2px;
  border:1px solid var(--ms-line); border-radius:9px; background:var(--ms-panel-2);
}
.ms-doc .ms-doc-views button {
  min-height:26px; padding:2px 10px; border:0; border-radius:7px; background:transparent;
  color:var(--dsw-alias-label-tertiary); font-size:11.5px; font-weight:550;
}
.ms-doc .ms-doc-views button:hover:not(:disabled) { background:transparent; color:var(--dsw-alias-label-primary) }
.ms-doc .ms-doc-views button[aria-selected="true"] {
  background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary);
  box-shadow:0 1px 2px rgb(16 24 40 / 10%), 0 0 0 1px color-mix(in srgb, var(--ms-line) 80%, transparent);
}
.ms-doc .ms-doc-open {
  display:inline-flex; align-items:center; gap:5px;
  border-color:color-mix(in srgb, var(--ms-brand) 26%, var(--ms-line)) !important;
  background:color-mix(in srgb, var(--ms-brand) 8%, var(--ms-panel)) !important;
  color:color-mix(in srgb, var(--ms-brand) 84%, var(--dsw-alias-label-primary)) !important;
  font-weight:600;
}
.ms-doc .ms-doc-open:hover:not(:disabled) { background:color-mix(in srgb, var(--ms-brand) 14%, var(--ms-panel)) !important }
.ms-doc .ms-doc-history { font-variant-numeric:tabular-nums; color:var(--dsw-alias-label-secondary) }
.ms-doc .ms-doc-zoom { padding:4px 6px; font-size:11.5px }
.ms-doc .ms-doc-export { color:var(--dsw-alias-label-secondary) }
.ms-doc .ms-doc-head .ms-doc-switch { display:none }

.ms-doc-note {
  display:flex; align-items:center; flex-wrap:wrap; gap:6px; padding:8px 12px;
  border-bottom:1px solid var(--ms-line); background:var(--ms-panel); font-size:13px; overflow-wrap:anywhere;
}
.ms-doc-error { color:var(--ms-rose) }
.ms-doc-body { flex:1; display:flex; overflow:hidden; min-height:0 }
.ms-doc-chat,.ms-doc-side { min-width:0; min-height:0; display:flex; flex-direction:column; overflow:hidden }
.ms-doc-chat { flex:0 0 var(--doc-split); position:relative; background:var(--dsw-alias-bg-base) }

/* --- Chat column: the host's Conversation, given a quiet header --------- */
.ms-doc-chat-head {
  display:flex; align-items:center; justify-content:space-between; gap:8px;
  padding:8px 12px 7px; border-bottom:1px solid color-mix(in srgb, var(--ms-line) 82%, transparent);
}
.ms-doc-chat-title { font-size:11.5px; font-weight:650; letter-spacing:.02em; color:var(--dsw-alias-label-secondary) }
.ms-doc-chat-hint { font-size:10.5px; color:var(--dsw-alias-label-tertiary); overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
/* The host's own Conversation fills the column; the studio only sizes it. */
.ms-doc-chat-native { flex:1; display:flex; flex-direction:column; min-width:0; min-height:0; overflow:hidden }
.ms-doc-chat-native > * { flex:1; min-height:0 }
/* Keep a pasted payload from turning one tool result into a full-screen wall. */
.ms-doc-chat-native pre {
  max-height:12rem; overflow:auto; padding:8px 10px; border-radius:8px;
  font-size:11px; line-height:1.6; white-space:pre-wrap; word-break:break-word;
}
.ms-doc-chat-native code { overflow-wrap:anywhere }
.ms-doc-chat-note { margin:0; padding:12px; color:var(--dsw-alias-label-secondary); font-size:13px }
.ms-doc-chip { display:flex; align-items:center; gap:4px; margin:0 8px 4px }
.ms-doc-chip button:first-child { flex:1; justify-content:start; overflow:hidden; text-align:left; text-overflow:ellipsis }
.ms-doc-actions { display:flex; align-items:center; flex-wrap:wrap; gap:6px; padding:8px 12px; border-bottom:1px solid var(--ms-line) }
.ms-doc-actions { background:var(--ms-brand-wash); justify-content:flex-end }
.ms-doc-actions span { margin-right:auto }
.ms-doc .ms-doc-actions button.ms-doc-accept,.ms-doc .ms-doc-dialog button.ms-doc-accept { background:var(--ms-brand); color:var(--ms-on-brand); border-color:transparent }

/* --- Paper side: a desk under a page ------------------------------------ */
.ms-doc-side {
  flex:1;
  background:
    radial-gradient(90% 60% at 50% 0%, color-mix(in srgb, var(--ms-brand) 5%, transparent), transparent 70%),
    color-mix(in srgb, var(--dsw-alias-label-primary) 4%, var(--ms-panel));
}
.ms-doc-paper-pane { flex:1; display:flex; flex-direction:column; min-height:0 }
.ms-doc-split {
  width:7px; cursor:col-resize; touch-action:none; background:transparent; position:relative;
}
.ms-doc-split::before {
  content:''; position:absolute; inset:0 3px; border-radius:999px;
  background:color-mix(in srgb, var(--ms-line) 90%, transparent); transition:background-color 130ms ease;
}
.ms-doc-split:hover::before,.ms-doc-split:focus-visible::before { background:color-mix(in srgb, var(--ms-brand) 45%, transparent) }
.ms-doc-split:focus-visible { outline:none }

/* --- Reading face: the exported page in a frame ------------------------- */
.ms-doc-reader {
  flex:1; min-height:0; display:flex; justify-content:center; overflow:hidden;
  background:
    radial-gradient(100% 70% at 50% 0%, color-mix(in srgb, var(--ms-brand) 7%, transparent), transparent 72%),
    color-mix(in srgb, var(--dsw-alias-label-primary) 6%, var(--ms-panel));
  padding:clamp(10px, 2.4cqw, 26px);
}
.ms-doc-reader-frame {
  width:min(100%, 900px); height:100%; border:1px solid color-mix(in srgb, var(--dsw-alias-label-primary) 10%, transparent);
  border-radius:12px; background:var(--dsw-alias-bg-base);
  box-shadow:0 1px 2px rgb(16 24 40 / 8%), 0 22px 48px -30px rgb(16 24 40 / 45%);
}
.ms-doc-reader[data-reader="error"] {
  align-items:center; color:var(--dsw-alias-label-secondary); font-size:13px;
}
.ms-doc-reader[data-reader="loading"] { align-items:stretch }
.ms-doc-reader-skeleton {
  width:min(100%, 900px); margin:0 auto; padding:34px clamp(24px, 6cqw, 64px);
  display:flex; flex-direction:column; gap:14px; border-radius:12px;
  background:var(--dsw-alias-bg-base);
  box-shadow:0 22px 48px -30px rgb(16 24 40 / 45%);
}
.ms-doc-reader-skeleton span {
  height:11px; border-radius:999px;
  background:linear-gradient(90deg,
    color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent) 25%,
    color-mix(in srgb, var(--dsw-alias-label-primary) 3%, transparent) 37%,
    color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent) 63%);
  background-size:400% 100%; animation:ms-doc-skeleton 1.4s ease infinite;
}
.ms-doc-reader-skeleton span:first-child { height:26px; width:58%; margin-bottom:10px }
.ms-doc-reader-skeleton span:nth-child(2) { width:96% }
.ms-doc-reader-skeleton span:nth-child(3) { width:88% }
.ms-doc-reader-skeleton span:nth-child(4) { width:92% }
.ms-doc-reader-skeleton span:nth-child(5) { width:46% }
@keyframes ms-doc-skeleton { 0% { background-position:100% 0 } 100% { background-position:0 0 } }

/* --- Source and history -------------------------------------------------- */
.ms-doc-preview,.ms-doc-source,.ms-doc-reading {
  margin:0; overflow:auto; padding:14px 20px; white-space:pre-wrap; overflow-wrap:anywhere;
}
.ms-doc-preview { max-height:38%; background:var(--dsw-alias-bg-base); border-bottom:2px solid var(--ms-accent) }
.ms-doc-preview del { color:var(--ms-rose) }
.ms-doc-preview ins { color:var(--ms-accent) }
.ms-doc-preview p { margin:5px 0 }
.ms-doc-source {
  flex:1; font:12.5px/1.75 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  background:color-mix(in srgb, var(--dsw-alias-label-primary) 3%, var(--dsw-alias-bg-base));
  color:var(--dsw-alias-label-secondary); tab-size:2;
}
.ms-doc .ms-doc-reading {
  max-height:45vh; padding:clamp(20px, 4cqw, 40px) clamp(18px, 5cqw, 44px);
  background:var(--dsw-alias-bg-base); white-space:normal; font-size:14.5px; line-height:1.85;
  color:var(--dsw-alias-label-primary);
}
.ms-doc .ms-doc-reading > :first-child { margin-top:0 }
.ms-doc .ms-doc-reading :is(h1,h2,h3,h4) { line-height:1.4; font-weight:650; margin:1.5em 0 .6em }
.ms-doc .ms-doc-reading h1 { font-size:1.6em }
.ms-doc .ms-doc-reading h2 { font-size:1.3em; padding-bottom:.3em; border-bottom:1px solid var(--ms-line) }
.ms-doc .ms-doc-reading p { margin:0 0 1em }
.ms-doc .ms-doc-reading blockquote {
  margin:1.2em 0; padding:.6em 1em; border-left:3px solid color-mix(in srgb, var(--ms-brand) 50%, transparent);
  background:var(--ms-brand-wash); color:var(--dsw-alias-label-secondary);
}
.ms-doc .ms-doc-reading :is(ul,ol) { padding-inline-start:1.5em; margin:0 0 1em }
.ms-doc .ms-doc-reading :is(th,td) { border:1px solid var(--ms-line); padding:.45em .7em }
.ms-doc .ms-doc-reading table { width:100%; border-collapse:collapse; margin:1.2em 0 }
.ms-doc .ms-doc-reading img { display:block; max-width:100%; height:auto; margin:1.4em auto; border-radius:8px }
.ms-doc .ms-doc-reading figcaption { text-align:center; font-size:.88em; color:var(--dsw-alias-label-tertiary); margin-top:.5em }

/* --- Version dialog ------------------------------------------------------ */
.ms-doc-dialog {
  width:min(760px,calc(100vw - 32px)); max-height:85vh; border-radius:16px; border:1px solid var(--ms-line);
  color:inherit; background:var(--dsw-alias-bg-base); box-shadow:var(--ms-shadow-2); padding:16px;
}
.ms-doc-dialog::backdrop { background:#17152466 }
.ms-doc-versions { display:flex; gap:6px; overflow:auto; padding:10px 0 }
.ms-doc-versions button { flex:none; text-align:left }
.ms-doc-versions button[aria-pressed=true] { border-color:var(--ms-brand) }

@container writing (max-width:1099px) {
  .ms-doc-chat { flex-basis:320px }
  .ms-doc-split { display:none }
  .ms-doc-head-tools { gap:4px }
}
@container writing (max-width:860px) {
  .ms-doc-back-label,.ms-doc .ms-doc-status,.ms-doc .ms-doc-open-label { display:none }
}
@container writing (max-width:719px) {
  .ms-doc-body { flex-direction:column-reverse; overflow:auto }
  .ms-doc-side { flex:1 0 300px }
  .ms-doc-chat { flex:0 0 40%; min-height:220px; border-top:1px solid var(--ms-line-strong) }
  .ms-doc-head { gap:4px; font-size:12px; padding:6px 8px }
  .ms-doc .ms-doc-head .ms-doc-switch { display:inline-flex }
  .ms-doc-reader { padding:8px }
}
`;
//# sourceMappingURL=styles-doc.js.map