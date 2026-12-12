export const docStyles = `
.ms-doc {
  flex:1; display:flex; flex-direction:column; container:writing / inline-size;
  width:100%; height:100%; min-width:0; min-height:0; overflow:hidden;
  border:1px solid var(--ms-line); border-radius:14px; background:var(--dsw-alias-bg-base);
  color:var(--dsw-alias-label-primary); font-size:14px;
}
.ms-doc-head,.ms-doc-actions,.ms-doc-note {
  display:flex; align-items:center; flex-wrap:wrap; gap:6px; padding:8px 12px;
  border-bottom:1px solid var(--ms-line);
}
.ms-doc :is(.ms-doc-head,.ms-doc-actions,.ms-doc-note,.ms-doc-dialog,.ms-doc-preview) :is(button,select,input:not([type=checkbox])) {
  font:inherit; color:inherit; min-height:32px; min-width:0; cursor:pointer;
  background:var(--ms-panel); border:1px solid var(--ms-line); padding:4px 9px; border-radius:8px;
}
.ms-doc :is(.ms-doc-head,.ms-doc-actions,.ms-doc-note,.ms-doc-dialog) button:hover:not(:disabled) { background:var(--ms-brand-wash) }
.ms-doc button:disabled { opacity:.5; cursor:default }
.ms-doc button:focus-visible,.ms-doc-split:focus-visible { outline:2px solid var(--ms-accent); outline-offset:-2px }
.ms-doc .ms-doc-head .ms-doc-title {
  flex:1 1 120px; font-weight:600; overflow:hidden; white-space:nowrap; text-overflow:ellipsis;
  background:none; border-color:transparent; text-align:left;
}
.ms-doc-format { color:var(--ms-accent); font:600 11px monospace; letter-spacing:.06em; padding:3px 6px; border-radius:5px; background:var(--ms-panel-2) }
.ms-doc-status { color:var(--dsw-alias-label-secondary); font-size:12px; margin-right:6px }
.ms-doc-note { background:var(--ms-panel); font-size:13px; overflow-wrap:anywhere }
.ms-doc-error { color:var(--ms-rose) }
.ms-doc-body { flex:1; display:flex; overflow:hidden; min-height:0 }
.ms-doc-chat,.ms-doc-side { min-width:0; min-height:0; display:flex; flex-direction:column; overflow:hidden }
.ms-doc-chat { flex:0 0 var(--doc-split); position:relative }
/* The host's own Conversation fills the column; the studio only sizes it. */
.ms-doc-chat-native { flex:1; display:flex; flex-direction:column; min-width:0; min-height:0; overflow:hidden }
.ms-doc-chat-native > * { flex:1; min-height:0 }
.ms-doc-chat-note { margin:0; padding:12px; color:var(--dsw-alias-label-secondary); font-size:13px }
.ms-doc-chip { display:flex; align-items:center; gap:4px; margin:0 8px 4px }
.ms-doc-chip button:first-child { flex:1; justify-content:start; overflow:hidden; text-align:left; text-overflow:ellipsis }
.ms-doc-side { flex:1; background:var(--ms-panel) }
.ms-doc-split { width:6px; cursor:col-resize; touch-action:none; background:linear-gradient(90deg,transparent 2px,var(--ms-line) 2px 3px,transparent 3px) }
.ms-doc-split:hover { background:var(--ms-brand-wash-2) }
.ms-doc-preview,.ms-doc-source,.ms-doc-reading {
  margin:0; overflow:auto; padding:14px 20px; white-space:pre-wrap; overflow-wrap:anywhere;
}
.ms-doc-preview { max-height:38%; background:var(--dsw-alias-bg-base); border-bottom:2px solid var(--ms-accent) }
.ms-doc-preview del { color:var(--ms-rose) }
.ms-doc-preview ins { color:var(--ms-accent) }
.ms-doc-preview p { margin:5px 0 }
.ms-doc-source { flex:1; font:13px/1.7 monospace }
.ms-doc-actions { background:var(--ms-brand-wash); justify-content:flex-end }
.ms-doc-actions span { margin-right:auto }
.ms-doc .ms-doc-actions button.ms-doc-accept,.ms-doc .ms-doc-dialog button.ms-doc-accept { background:var(--ms-brand); color:var(--ms-on-brand) }
.ms-doc-dialog {
  width:min(760px,calc(100vw - 32px)); max-height:85vh; border-radius:16px; border:1px solid var(--ms-line);
  color:inherit; background:var(--dsw-alias-bg-base); box-shadow:var(--ms-shadow-2); padding:16px;
}
.ms-doc-dialog::backdrop { background:#17152466 }
.ms-doc-versions { display:flex; gap:6px; overflow:auto; padding:10px 0 }
.ms-doc-versions button { flex:none; text-align:left }
.ms-doc-versions button[aria-pressed=true] { border-color:var(--ms-brand) }
.ms-doc-reading { max-height:45vh; background:var(--ms-panel); white-space:normal }
.ms-doc-reading img { max-width:100% }
.ms-doc .ms-doc-head .ms-doc-switch { display:none }
@container writing (max-width:1099px) {
  .ms-doc-chat { flex-basis:320px }
  .ms-doc-split { display:none }
}
@container writing (max-width:719px) {
  .ms-doc-body { flex-direction:column-reverse; overflow:auto }
  .ms-doc-side { flex:1 0 300px }
  .ms-doc-chat { flex:0 0 40%; min-height:220px; border-top:1px solid var(--ms-line-strong) }
  .ms-doc-head { gap:4px; font-size:12px; padding:6px }
  .ms-doc .ms-doc-head .ms-doc-switch { display:block }
}
`;
//# sourceMappingURL=styles-doc.js.map