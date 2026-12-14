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
.ms-doc-tip-wrap { position:relative; display:inline-flex; align-items:center }
.ms-doc-tip-wrap::after {
  content:attr(data-tip); position:absolute; top:calc(100% + 6px); left:50%; transform:translateX(-50%) translateY(-2px);
  padding:4px 8px; border-radius:6px; white-space:nowrap; pointer-events:none; z-index:30;
  font-size:11.5px; font-weight:500; line-height:1.35;
  background:#1e293b; color:#f8fafc; box-shadow:0 4px 12px rgba(15,23,42,.22);
  opacity:0; transition:opacity 120ms ease, transform 120ms ease;
}
.ms-doc-tip-wrap:hover::after,
.ms-doc-tip-wrap:focus-within::after {
  opacity:1; transform:translateX(-50%) translateY(0);
}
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
.ms-doc .ms-doc-head .ms-doc-pick-toggle { gap:6px }
.ms-doc .ms-doc-head .ms-doc-pick-mark {
  width:13px; height:13px; box-sizing:border-box; flex:none;
  border-radius:3px; border:1.5px solid color-mix(in srgb, currentColor 55%, var(--ms-line-strong));
  background:var(--dsw-alias-bg-base); display:inline-grid; place-items:center;
}
.ms-doc .ms-doc-head .ms-doc-pick-mark::after {
  content:''; width:3px; height:6px; border:solid transparent; border-width:0 1.7px 1.7px 0;
  transform:rotate(40deg) translate(-0.5px, -1px);
}
.ms-doc .ms-doc-head .ms-doc-pick-toggle[aria-pressed="true"] {
  border-color:#6a5ae0;
  background:color-mix(in srgb, #6a5ae0 88%, var(--dsw-alias-bg-base));
  color:#fff; font-weight:650;
  box-shadow:0 1px 2px color-mix(in srgb, #6a5ae0 42%, transparent);
}
.ms-doc .ms-doc-head .ms-doc-pick-toggle[aria-pressed="true"]:hover:not(:disabled) {
  border-color:#5848c9;
  background:color-mix(in srgb, #5848c9 90%, var(--dsw-alias-bg-base));
  color:#fff;
}
.ms-doc .ms-doc-head .ms-doc-pick-toggle[aria-pressed="true"] .ms-doc-pick-mark {
  background:#fff; border-color:#fff;
}
.ms-doc .ms-doc-head .ms-doc-pick-toggle[aria-pressed="true"] .ms-doc-pick-mark::after {
  border-color:#6a5ae0;
}
.ms-doc .ms-doc-head .ms-doc-switch { display:none }

.ms-doc-note {
  display:flex; align-items:center; flex-wrap:wrap; gap:6px 10px; padding:8px 14px;
  border-bottom:1px solid var(--ms-line); background:var(--ms-panel); font-size:13px; overflow-wrap:anywhere;
}
.ms-doc-pending { flex-direction:column; align-items:stretch; gap:6px; background:color-mix(in srgb, var(--ms-brand) 6%, var(--ms-panel)) }
.ms-doc-pending-bar { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px }
.ms-doc-pending-note { font-weight:500; color:var(--dsw-alias-label-primary) }
.ms-doc-pending-btns { display:flex; align-items:center; gap:6px }
.ms-doc-pending-preview { font-size:12px; color:var(--dsw-alias-label-secondary) }
.ms-doc-pending-preview summary { cursor:pointer; user-select:none; color:var(--dsw-alias-label-tertiary) }
.ms-doc-pending-preview pre { margin-top:6px; max-height:11rem; border-radius:8px; border:1px solid var(--ms-line) }
.ms-doc-error { color:var(--ms-rose) }
.ms-doc-body { flex:1; display:flex; overflow:hidden; min-height:0 }
.ms-doc-chat,.ms-doc-side { min-width:0; min-height:0; display:flex; flex-direction:column; overflow:hidden }
.ms-doc-chat { flex:0 0 var(--doc-split); position:relative; background:var(--dsw-alias-bg-base) }

/* --- Chat column: clean header, reference pills, and native Conversation --- */
.ms-doc-chat-head {
  display:flex; align-items:center; justify-content:space-between; gap:8px;
  padding:8px 12px; min-height:42px; box-sizing:border-box;
  border-bottom:1px solid color-mix(in srgb, var(--ms-line) 82%, transparent);
  background:color-mix(in srgb, var(--ms-panel) 55%, var(--dsw-alias-bg-base));
}
.ms-doc-chat-brand { display:inline-flex; align-items:center; gap:7px; min-width:0; flex:none }
.ms-doc-chat-head-right { display:inline-flex; align-items:center; gap:6px; min-width:0; justify-content:flex-end }
.ms-doc-chat-reset {
  flex:none; padding:2px 8px; min-height:24px; border-radius:999px; cursor:pointer;
  font-size:11px; font-weight:560; white-space:nowrap;
  color:var(--dsw-alias-label-secondary); background:transparent;
  border:1px solid color-mix(in srgb, var(--ms-line) 85%, transparent);
  transition:border-color 120ms ease, color 120ms ease, background-color 120ms ease;
}
.ms-doc-chat-reset:hover:not(:disabled) {
  color:var(--ms-brand); border-color:color-mix(in srgb, var(--ms-brand) 40%, var(--ms-line));
  background:color-mix(in srgb, var(--ms-brand) 8%, transparent);
}
.ms-doc-chat-reset:disabled { opacity:.45; cursor:default }
.ms-doc-chat-dot {
  width:7px; height:7px; border-radius:999px; flex:none;
  background:var(--ms-brand); box-shadow:0 0 0 3px color-mix(in srgb, var(--ms-brand) 16%, transparent);
}
.ms-doc-chat-title { font-size:12px; font-weight:650; letter-spacing:.01em; color:var(--dsw-alias-label-primary); white-space:nowrap }
.ms-doc-chat-scope {
  flex:0 1 auto; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
  padding:2px 8px; border-radius:999px; font-size:11px; font-weight:500;
  color:var(--dsw-alias-label-tertiary); background:var(--ms-panel-2);
  border:1px solid color-mix(in srgb, var(--ms-line) 75%, transparent);
}
.ms-doc-chat-scope[data-active="true"] {
  color:var(--ms-brand); background:color-mix(in srgb, var(--ms-brand) 10%, var(--dsw-alias-bg-base));
  border-color:color-mix(in srgb, var(--ms-brand) 30%, transparent); font-weight:600;
}
.ms-doc-chat-stage {
  flex:1; position:relative; display:flex; flex-direction:column; min-width:0; min-height:0; overflow:hidden;
}
.ms-doc-refs {
  position:absolute; left:12px; right:12px; bottom:12px; z-index:6;
  display:flex; flex-direction:column; gap:6px; padding:8px 12px 9px;
  border:1px solid color-mix(in srgb, var(--ms-brand) 26%, var(--ms-line));
  border-radius:12px;
  background:color-mix(in srgb, var(--dsw-alias-bg-base) 96%, transparent);
  backdrop-filter:blur(10px);
  box-shadow:0 -4px 18px -8px rgb(15 23 42 / 14%), 0 2px 10px -2px rgb(15 23 42 / 8%);
}
.ms-doc-refs-head {
  display:flex; align-items:center; justify-content:space-between; gap:8px;
  font-size:11px; color:var(--dsw-alias-label-secondary);
}
.ms-doc .ms-doc-refs-clear {
  font:inherit; font-size:11px; color:var(--dsw-alias-label-tertiary);
  background:transparent; border:0; padding:1px 6px; border-radius:6px; cursor:pointer;
}
.ms-doc .ms-doc-refs-clear:hover { color:var(--dsw-alias-label-primary); background:var(--ms-panel-2) }
.ms-doc-refs-list {
  display:flex; flex-wrap:wrap; gap:5px; max-height:84px; overflow-y:auto;
}
.ms-doc-chip {
  display:inline-flex; align-items:center; max-width:100%; border-radius:8px;
  background:var(--dsw-alias-bg-base); border:1px solid color-mix(in srgb, var(--ms-brand) 26%, var(--ms-line));
  box-shadow:0 1px 2px rgb(16 24 40 / 4%); overflow:hidden;
}
.ms-doc-chip button {
  font:inherit; font-size:11.5px; color:inherit; background:transparent; border:0; cursor:pointer;
  transition:background-color 120ms ease, color 120ms ease;
}
.ms-doc-chip button:first-child {
  display:inline-flex; align-items:center; gap:5px; min-width:0; max-width:220px;
  padding:3px 7px; text-align:left;
}
.ms-doc-chip button:first-child:hover { background:color-mix(in srgb, var(--ms-brand) 8%, transparent) }
.ms-doc-chip-idx {
  flex:none; font:600 10.5px/1.3 ui-monospace, monospace; color:var(--ms-brand);
}
.ms-doc-chip-text {
  min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
  color:var(--dsw-alias-label-primary);
}
.ms-doc-chip-del {
  flex:none; padding:3px 6px; color:var(--dsw-alias-label-tertiary);
  border-left:1px solid color-mix(in srgb, var(--ms-line) 70%, transparent) !important;
}
.ms-doc-chip-del:hover { color:var(--ms-rose); background:color-mix(in srgb, var(--ms-rose) 10%, transparent) }
/* The host's own Conversation fills the column; the studio only sizes it. */
.ms-doc-chat-native { flex:1; display:flex; flex-direction:column; min-width:0; min-height:0; overflow:hidden }
.ms-doc-chat-native > * { flex:1; min-height:0 }
/* Keep a pasted payload or code fence from turning one tool result into a full-screen wall. */
.ms-doc-chat-native pre {
  max-height:10rem; overflow:auto; padding:8px 10px; border-radius:8px;
  border:1px solid color-mix(in srgb, var(--ms-line) 85%, transparent);
  background:color-mix(in srgb, var(--dsw-alias-label-primary) 3%, var(--ms-panel));
  font-size:11.5px; line-height:1.55; white-space:pre-wrap; word-break:break-word;
}
.ms-doc-chat-native code { overflow-wrap:anywhere }
.ms-doc-chat-note { margin:0; padding:14px; color:var(--dsw-alias-label-secondary); font-size:13px }
.ms-doc-actions { display:flex; align-items:center; flex-wrap:wrap; gap:6px; padding:8px 12px; border-top:1px solid var(--ms-line); border-bottom:0 }
.ms-doc-actions { background:var(--ms-brand-wash); justify-content:flex-end }
.ms-doc-actions span { margin-right:auto; font-size:12.5px; font-weight:550 }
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

/* --- Reading face: full-bleed Cursor-style standalone page in a frame ---- */
.ms-doc-reader {
  position:relative; flex:1; min-height:0; display:flex; flex-direction:column; overflow:hidden; padding:0;
  background:var(--dsw-alias-bg-base);
}
.ms-doc-reader-frame {
  flex:1; width:100%; height:100%; border:0; background:transparent;
}
.ms-doc-reader-note {
  display:flex; align-items:center; justify-content:space-between; gap:8px;
  padding:6px 14px; font-size:12.5px;
  background:color-mix(in srgb, var(--ms-brand) 10%, var(--ms-panel));
  border-bottom:1px solid var(--ms-line);
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar {
  position:absolute; z-index:4; display:flex; align-items:center; gap:2px;
  width:max-content; max-width:calc(100% - 16px); padding:4px; border-radius:999px;
  background:color-mix(in srgb, var(--dsw-alias-bg-base) 92%, transparent);
  border:1px solid color-mix(in srgb, var(--dsw-alias-label-primary) 10%, transparent);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, white 72%, transparent),
    0 1px 2px rgb(15 23 42 / 5%),
    0 14px 36px -14px rgb(15 23 42 / 38%);
  backdrop-filter:blur(16px) saturate(1.35);
  -webkit-backdrop-filter:blur(16px) saturate(1.35);
  transform:translateX(-50%);
  user-select:none;
  animation:ms-doc-bar-in 180ms cubic-bezier(.2,.7,.3,1);
}
@keyframes ms-doc-bar-in {
  from { opacity:0; transform:translateX(-50%) translateY(6px) }
  to { opacity:1; transform:translateX(-50%) translateY(0) }
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar button {
  appearance:none; display:inline-flex; align-items:center; justify-content:center; gap:6px;
  height:30px; margin:0; padding:0 12px; border:0; border-radius:999px; cursor:pointer;
  background:transparent; color:var(--dsw-alias-label-secondary);
  font-family:inherit; font-size:12.5px; font-weight:600; line-height:1; letter-spacing:-0.01em;
  white-space:nowrap;
  transition:background-color 140ms ease, color 140ms ease, box-shadow 140ms ease, filter 140ms ease;
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar button:focus-visible {
  outline:2px solid var(--ms-brand); outline-offset:2px;
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar > .ms-doc-reader-bar-add {
  padding:0 13px 0 11px; color:#fff;
  background:linear-gradient(180deg, color-mix(in srgb, white 20%, var(--ms-brand)), var(--ms-brand) 46%, color-mix(in srgb, #000 14%, var(--ms-brand)));
  box-shadow:inset 0 1px 0 rgb(255 255 255 / 32%), 0 1px 2px color-mix(in srgb, var(--ms-brand) 42%, transparent);
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar > .ms-doc-reader-bar-add:hover { filter:brightness(1.08) }
.ms-doc .ms-doc-reader .ms-doc-reader-bar > .ms-doc-reader-bar-add:active { filter:brightness(.96) }
.ms-doc .ms-doc-reader .ms-doc-reader-bar-add,
.ms-doc .ms-doc-reader .ms-doc-reader-bar-edit { --ms-bar-ico:none }
.ms-doc .ms-doc-reader .ms-doc-reader-bar-add {
  --ms-bar-ico:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2016%2016%22%3E%3Cpath%20fill%3D%22%23000%22%20d%3D%22M2.15%203.35c0-.8.65-1.45%201.45-1.45h8.8c.8%200%201.45.65%201.45%201.45v5.15c0%20.8-.65%201.45-1.45%201.45H6.55L4.15%2012.4c-.42.38-1.1.08-1.1-.48V9.95h-.45c-.8%200-1.45-.65-1.45-1.45V3.35z%22%2F%3E%3C%2Fsvg%3E");
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar-edit {
  --ms-bar-ico:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2016%2016%22%3E%3Cpath%20fill%3D%22%23000%22%20d%3D%22M10.72%201.86a1.45%201.45%200%200%201%202.05%200l1.37%201.37a1.45%201.45%200%200%201%200%202.05L6.22%2013.2l-3.15.79a.6.6%200%200%201-.73-.73l.79-3.15%207.59-7.25z%22%2F%3E%3C%2Fsvg%3E");
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar-add::before,
.ms-doc .ms-doc-reader .ms-doc-reader-bar-edit::before {
  content:""; width:14px; height:14px; flex:none; background:currentColor;
  -webkit-mask:var(--ms-bar-ico) center / contain no-repeat;
  mask:var(--ms-bar-ico) center / contain no-repeat;
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar-rule {
  width:1px; align-self:stretch; margin:7px 4px; border-radius:1px;
  background:color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent);
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar > .ms-doc-reader-bar-edit {
  padding:0 12px 0 10px; background:transparent; color:var(--dsw-alias-label-secondary);
  box-shadow:none; font-weight:560;
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar > .ms-doc-reader-bar-edit:hover {
  background:color-mix(in srgb, var(--ms-brand) 9%, transparent); color:var(--ms-brand);
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar > .ms-doc-reader-bar-sub {
  height:30px; padding:0 11px; background:transparent; color:var(--dsw-alias-label-secondary);
  box-shadow:none; font-weight:560;
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar > .ms-doc-reader-bar-sub:hover {
  background:color-mix(in srgb, var(--ms-brand) 9%, transparent); color:var(--ms-brand);
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar-scopes {
  display:flex; align-items:center; height:30px; padding:2px; gap:1px; border-radius:999px;
  background:color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar-scopes .ms-doc-reader-bar-sub {
  height:26px; min-width:4.8em; padding:0 8px; border-radius:999px;
  background:transparent; color:var(--dsw-alias-label-secondary);
  font-size:12px; font-weight:560; box-shadow:none;
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar-scopes .ms-doc-reader-bar-sub:hover {
  background:color-mix(in srgb, var(--dsw-alias-bg-base) 72%, transparent);
  color:var(--dsw-alias-label-primary);
}
.ms-doc .ms-doc-reader .ms-doc-reader-bar-scopes .ms-doc-reader-bar-sub[data-active="true"] {
  background:var(--dsw-alias-bg-base); color:var(--ms-brand); font-weight:650;
  box-shadow:0 1px 2px rgb(15 23 42 / 10%), 0 0 0 0.5px color-mix(in srgb, var(--ms-brand) 32%, transparent);
}
.ms-doc-reader-edit {
  position:absolute; z-index:5; width:min(320px, calc(100% - 16px));
  display:flex; flex-direction:column; gap:8px; padding:8px; border-radius:12px;
  background:var(--dsw-alias-bg-base);
  border:1px solid color-mix(in srgb, var(--ms-line) 90%, transparent);
  box-shadow:0 10px 28px rgb(15 23 42 / 20%);
  transform:translateX(-50%);
}
.ms-doc-reader-edit label {
  display:flex; flex-direction:column; gap:6px;
  font-size:12px; font-weight:600; color:var(--dsw-alias-label-secondary);
}
.ms-doc-reader-edit textarea {
  width:100%; min-height:68px; max-height:180px; resize:vertical; box-sizing:border-box;
  border-radius:8px; border:1px solid var(--ms-line); padding:8px;
  font:400 13.5px/1.55 inherit; color:var(--dsw-alias-label-primary); background:var(--ms-panel);
}
.ms-doc-reader-edit-actions { display:flex; justify-content:flex-end; gap:6px }
.ms-doc-reader-edit-actions button {
  padding:5px 12px; border-radius:7px; border:0; cursor:pointer;
  background:var(--ms-panel-2); color:var(--dsw-alias-label-secondary); font:600 12.5px/1.3 inherit;
}
.ms-doc-reader-edit-actions button[type="submit"] { background:var(--ms-brand); color:#fff }
.ms-doc-reader-edit-actions button:disabled { opacity:.5; cursor:default }
.ms-doc-reader[data-reader="error"] {
  align-items:center; justify-content:center; padding:24px; color:var(--dsw-alias-label-secondary); font-size:13px;
}
.ms-doc-reader[data-reader="loading"] {
  align-items:stretch; justify-content:center; padding:clamp(16px, 3cqw, 36px);
  background:color-mix(in srgb, var(--dsw-alias-label-primary) 4%, var(--ms-panel));
}
.ms-doc-reader-skeleton {
  width:min(100%, 820px); margin:0 auto; padding:36px clamp(24px, 6cqw, 58px);
  display:flex; flex-direction:column; gap:14px; border-radius:16px;
  border:1px solid var(--ms-line); background:var(--dsw-alias-bg-base);
  box-shadow:0 18px 42px -24px rgb(15 23 42 / 14%);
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

/* --- Cursor-style inline quote chips inside sent user message bubbles --- */
.ms-doc-inline-quotes {
  display:inline; vertical-align:baseline;
}
.ms-doc-q-chip {
  display:inline-flex; align-items:center; gap:4px; max-width:220px;
  margin:0 6px 2px 0; padding:1px 6px 1px 4px; border-radius:6px; border:0;
  background:color-mix(in srgb, var(--ms-brand) 9%, transparent);
  color:var(--dsw-alias-link, #3b82f6); font:500 12.5px/1.45 inherit;
  vertical-align:baseline; cursor:pointer; text-decoration:none;
  transition:background-color 120ms ease;
}
.ms-doc-q-chip:hover {
  background:color-mix(in srgb, var(--ms-brand) 16%, transparent);
}
.ms-doc-q-ico {
  flex:none; font-size:11px; line-height:1; opacity:.65;
  color:var(--dsw-alias-label-secondary);
}
.ms-doc-q-label {
  overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
  color:var(--dsw-alias-link, #3b82f6);
}
.ms-doc-q-tag {
  flex:none; padding:0 4px; border-radius:4px; font-size:10.5px; font-weight:600;
  color:var(--dsw-alias-label-secondary);
  background:color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
}
.ms-doc-q-chip[data-kind="text"] .ms-doc-q-tag {
  padding:0; background:transparent; font-weight:500; opacity:.72;
  color:var(--dsw-alias-label-tertiary);
}

/* --- Fullscreen image lightbox in reading view -------------------------- */
.ms-doc-lightbox {
  position:fixed; inset:0; z-index:40; display:flex; flex-direction:column;
  align-items:center; justify-content:center; gap:12px; padding:54px 24px 48px;
  background:rgba(8, 12, 20, 0.84); backdrop-filter:blur(8px);
}
.ms-doc-lightbox-tools {
  position:fixed; top:14px; right:18px; display:flex; align-items:center; gap:8px; z-index:2;
}
.ms-doc .ms-doc-lightbox .ms-doc-lightbox-tools button {
  min-width:34px; height:34px; padding:0 13px; border-radius:999px; cursor:pointer;
  border:1px solid rgba(255,255,255,.32); background:rgba(15,23,42,.82); color:#f8fafc;
  font:600 13px/1 inherit; backdrop-filter:blur(8px);
  box-shadow:0 4px 14px rgba(0,0,0,.35);
}
.ms-doc .ms-doc-lightbox .ms-doc-lightbox-tools button:hover {
  background:rgba(30,41,59,.96); border-color:rgba(255,255,255,.55); color:#ffffff;
}
.ms-doc-lightbox-stage {
  max-width:94vw; max-height:80vh; overflow:auto; display:grid; place-items:center;
  border-radius:12px;
}
.ms-doc-lightbox-stage img {
  display:block; max-width:92vw; max-height:78vh; width:auto; height:auto;
  object-fit:contain; border-radius:12px; cursor:zoom-in;
  box-shadow:0 24px 64px rgba(0,0,0,.55);
}
.ms-doc-lightbox-stage img[data-actual="true"] {
  max-width:none; max-height:none; cursor:zoom-out;
}
.ms-doc-lightbox-foot {
  display:flex; flex-direction:column; align-items:center; gap:3px; text-align:center;
  color:rgba(241,245,249,.9); font-size:12.5px; max-width:min(680px, 90vw);
}
.ms-doc-lightbox-alt { font-weight:600 }
.ms-doc-lightbox-hint { font-size:11.5px; color:rgba(203,213,225,.72) }

/* --- Version dialog ------------------------------------------------------ */
.ms-doc-dialog {
  width:min(760px,calc(100vw - 32px)); max-height:85vh; border-radius:16px; border:1px solid var(--ms-line);
  color:inherit; background:var(--dsw-alias-bg-base); box-shadow:var(--ms-shadow-2); padding:16px;
}
.ms-doc-dialog::backdrop { background:#17152466 }
.ms-doc-versions { display:flex; gap:6px; overflow:auto; padding:10px 0 }
.ms-doc-versions button { flex:none; text-align:left }
.ms-doc-versions button[aria-pressed=true] { border-color:var(--ms-brand) }

.ms-doc-layout-warn {
  border-color:#d97706; background:color-mix(in srgb,#d97706 10%,var(--dsw-alias-bg-base));
}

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