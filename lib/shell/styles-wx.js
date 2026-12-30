/**
 * Scoped stylesheet for the redesigned WeChat creation system (V2.1):
 * account switcher pill, 4-tab settings drawer, per-account works library,
 * article mobile reading studio, 1:1 official tietu editor, preflight push modal,
 * and Xiaohongshu placeholder.
 */
export const wxStyles = `
/* Collapsible & Resizable Studio Left Catalog Panel */
.dsh-matrix-studio .dsh-matrix-studio-catalog {
  transition: flex-basis 160ms ease, width 160ms ease, padding 160ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-catalog[data-resizing="true"] {
  transition: none;
  user-select: none;
}
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-shell:has(.dsh-matrix-studio-catalog-resizer) {
  gap: 0;
}
.dsh-matrix-studio-catalog-resizer {
  width: 12px;
  flex: none;
  cursor: col-resize;
  touch-action: none;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
}
.dsh-matrix-studio-catalog-resizer::before {
  content: '';
  width: 3px;
  height: 44px;
  border-radius: 999px;
  background: transparent;
  transition: background-color 140ms ease, height 140ms ease;
}
.dsh-matrix-studio-catalog-resizer:hover::before,
.dsh-matrix-studio-catalog-resizer:focus-visible::before,
.dsh-matrix-studio-catalog-resizer[data-resizing="true"]::before {
  height: 68px;
  background: color-mix(in srgb, var(--ms-brand, #11654f) 55%, transparent);
}
.dsh-matrix-studio-catalog-resizer:focus-visible { outline: none; }
.dsh-matrix-studio .dsh-matrix-studio-brand {
  display: flex; align-items: center; justify-content: space-between; gap: 6px;
}
.dsh-matrix-studio .dsh-matrix-studio-brand-title {
  display: inline-flex; align-items: center; gap: 8px; min-width: 0;
}
.dsh-matrix-studio button.dsh-matrix-studio-catalog-toggle {
  width: 28px; height: 28px; padding: 0; border-radius: 8px; flex: none;
  color: var(--dsw-alias-label-secondary, #586d68);
  background: transparent; border: 1px solid transparent;
}
.dsh-matrix-studio button.dsh-matrix-studio-catalog-toggle:hover {
  color: var(--dsw-alias-label-primary, #1b302d);
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #1b302d) 7%, transparent);
  border-color: var(--ms-line, #dce5e0);
}
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-catalog[data-catalog-collapsed="true"] {
  flex: 0 0 50px;
  width: 50px;
  padding: 0.7rem 0.35rem;
  align-items: center;
}
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-catalog[data-catalog-collapsed="true"] .dsh-matrix-studio-brand {
  width: 100%; justify-content: center; padding: 0 0 0.5rem; margin-bottom: 0.25rem;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-catalog[data-catalog-collapsed="true"] {
  padding: 0.45rem 0.65rem;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-catalog[data-catalog-collapsed="true"] .dsh-matrix-studio-brand {
  width: 100%; border-bottom: 0; padding: 0; margin: 0;
}
.dsh-matrix-studio-rail {
  display: flex; flex-direction: column; align-items: center; gap: 6px; width: 100%;
}
.dsh-matrix-studio-rail-item {
  display: flex; flex-direction: column; align-items: center; gap: 6px; width: 100%;
}
.dsh-matrix-studio-rail-sep {
  width: 20px; height: 1px; background: var(--ms-line, #dce5e0); margin: 2px 0;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-rail {
  flex-direction: row; width: auto;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-rail-item {
  flex-direction: row; width: auto;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-rail-sep {
  width: 1px; height: 18px; margin: 0 2px;
}
.dsh-matrix-studio button.dsh-matrix-studio-rail-btn {
  width: 36px; height: 36px; padding: 0; border-radius: 10px;
  color: #465b55;
  background: transparent; border: 1px solid transparent;
}
.dsh-matrix-studio button.dsh-matrix-studio-rail-btn svg {
  stroke-width: 1.9;
}
.dsh-matrix-studio button.dsh-matrix-studio-rail-btn:hover {
  color: #162b26;
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #1b302d) 8%, transparent);
  border-color: color-mix(in srgb, var(--ms-line, #dce5e0) 80%, transparent);
}
.dsh-matrix-studio button.dsh-matrix-studio-rail-btn[aria-current="true"] {
  color: var(--ms-brand, #11654f);
  background: color-mix(in srgb, var(--ms-brand, #11654f) 14%, transparent);
  border-color: color-mix(in srgb, var(--ms-brand, #11654f) 32%, transparent);
}
.dsh-matrix-studio-rail-tip {
  position: fixed; z-index: 95; pointer-events: none;
  transform: translateY(-50%);
  padding: 5px 10px; border-radius: 7px;
  background: #1b2824; color: #f8faf9;
  font-size: 12px; font-weight: 550; line-height: 1.35; white-space: nowrap;
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.24);
  animation: dsh-wx-tip-in 110ms ease-out;
}
.dsh-matrix-studio-rail-tip::before {
  content: ''; position: absolute; left: -4px; top: 50%;
  width: 8px; height: 8px; background: #1b2824;
  transform: translateY(-50%) rotate(45deg); border-radius: 1px;
}
@keyframes dsh-wx-tip-in {
  from { opacity: 0; transform: translateY(-50%) translateX(-3px); }
  to { opacity: 1; transform: translateY(-50%) translateX(0); }
}

.dsh-wx-header-bar {
  display: flex; align-items: center; justify-content: space-between;
  gap: 10px; padding: 10px 16px; border-bottom: 1px solid #dce5e0;
  background: #ffffff; flex-wrap: wrap;
}
.dsh-wx-header-left, .dsh-wx-header-right {
  display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
}
.dsh-wx-crumb { font-size: 13px; color: #586d68; display: flex; align-items: center; gap: 6px; margin: 0; }
.dsh-wx-crumb strong { color: #1b302d; font-weight: 650; }
.dsh-wx-acct-wrap { position: relative; }
.dsh-matrix-studio button.dsh-wx-acct-pill {
  display: inline-flex; align-items: center; gap: 7px;
  padding: 4px 10px 4px 6px; border-radius: 999px;
  border: 1px solid #dce5e0; background: #f8fbf9;
  cursor: pointer; font: 550 12.5px/1.2 inherit; color: #1b302d;
}
.dsh-matrix-studio button.dsh-wx-acct-pill:hover { border-color: #aac9ba; background: #e1f3ea; }
.dsh-wx-acct-avatar {
  width: 22px; height: 22px; border-radius: 50%;
  background: #07c160; color: #fff; font-size: 11px; font-weight: 700;
  display: inline-grid; place-items: center;
}
.dsh-wx-dot { width: 7px; height: 7px; border-radius: 50%; background: #07c160; display: inline-block; }
.dsh-wx-dot[data-state="warn"] { background: #e09120; }
.dsh-wx-acct-menu {
  position: absolute; top: calc(100% + 6px); left: 0; z-index: 40;
  width: 264px; background: #fff; border: 1px solid #dce5e0;
  border-radius: 12px; box-shadow: 0 12px 32px rgba(20, 45, 36, 0.14); padding: 6px;
}
.dsh-wx-acct-item {
  display: flex; align-items: center; justify-content: space-between;
  width: 100%; border: 0; background: transparent; cursor: pointer;
  padding: 8px 10px; border-radius: 8px; text-align: left;
  font: 500 13px/1.3 inherit; color: #1b302d;
}
.dsh-wx-acct-item:hover { background: #eaf0ec; }
.dsh-wx-acct-item[aria-current="true"] { background: #e1f3ea; color: #11654f; }
.dsh-wx-acct-item small { display: block; font-size: 11px; color: #586d68; font-weight: 400; }
.dsh-wx-acct-divider { height: 1px; background: #dce5e0; margin: 5px 4px; }
.dsh-wx-acct-add {
  display: flex; align-items: center; gap: 6px; width: 100%;
  border: 0; background: transparent; cursor: pointer;
  padding: 8px 10px; border-radius: 8px; font: 600 12.5px/1.3 inherit; color: #11654f;
}
.dsh-wx-acct-add:hover { background: #e1f3ea; }

.dsh-wx-btn,
.dsh-matrix-studio button.dsh-wx-btn {
  display: inline-flex; align-items: center; gap: 5px;
  border: 1px solid #dce5e0; background: #fff; color: #1b302d;
  padding: 5px 11px; border-radius: 8px; cursor: pointer;
  font: 550 12.5px/1.2 inherit;
}
.dsh-wx-btn:hover,
.dsh-matrix-studio button.dsh-wx-btn:hover { background: #eaf0ec; }
.dsh-wx-btn:disabled,
.dsh-matrix-studio button.dsh-wx-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.dsh-wx-btn.primary,
.dsh-matrix-studio button.dsh-wx-btn.primary { background: #11654f; color: #fff; border-color: #11654f; }
.dsh-wx-btn.primary:hover,
.dsh-matrix-studio button.dsh-wx-btn.primary:hover { background: #0d5240; }
.dsh-wx-btn.push,
.dsh-matrix-studio button.dsh-wx-btn.push { background: #07c160; color: #fff; border-color: #07c160; }
.dsh-wx-btn.push:hover,
.dsh-matrix-studio button.dsh-wx-btn.push:hover { background: #06ad56; }
.dsh-wx-btn.danger,
.dsh-matrix-studio button.dsh-wx-btn.danger { color: #a63d2f; border-color: #ebbfb9; background: #fff; }
.dsh-wx-btn.danger:hover,
.dsh-matrix-studio button.dsh-wx-btn.danger:hover { background: #f9ecea; }

.dsh-wx-tag,
.dsh-matrix-studio button.dsh-wx-tag {
  display: inline-flex; align-items: center; gap: 4px;
  font-size: 11.5px; font-weight: 550; padding: 3px 9px; border-radius: 999px;
  border: 1px solid #dce5e0; background: #fff; color: #586d68;
}
.dsh-wx-tag.ok,
.dsh-matrix-studio button.dsh-wx-tag.ok { background: #e7f8ef; color: #058a43; border-color: #b7ebd0; }
.dsh-wx-tag.ok:hover,
.dsh-matrix-studio button.dsh-wx-tag.ok:hover { background: #d6f2e4; }
.dsh-wx-tag.accent,
.dsh-matrix-studio button.dsh-wx-tag.accent { background: #e1f3ea; color: #11654f; border-color: #bcdcc9; }
.dsh-wx-tag.warn,
.dsh-matrix-studio button.dsh-wx-tag.warn { background: #fff5e8; color: #8a4b12; border-color: #ecd3b4; }
.dsh-wx-tag.danger,
.dsh-matrix-studio button.dsh-wx-tag.danger { background: #f9ecea; color: #a63d2f; border-color: #ebbfb9; }
.dsh-wx-tag.danger:hover,
.dsh-matrix-studio button.dsh-wx-tag.danger:hover { background: #f3dcd8; }

/* Works Library (List View) */
.dsh-wx-lib {
  padding: 18px 20px; flex: 1; background: #fafcfa; overflow-y: auto;
  container-type: inline-size;
}
.dsh-wx-lib-toolbar {
  display: flex; align-items: center; justify-content: space-between;
  gap: 10px; flex-wrap: wrap; margin-bottom: 14px;
}
.dsh-matrix-studio .dsh-wx-seg { display: inline-flex; background: #eaf0ec; padding: 3px; border-radius: 9px; gap: 2px; }
.dsh-matrix-studio .dsh-wx-seg button {
  border: 0; background: transparent; cursor: pointer;
  padding: 5px 10px; border-radius: 7px; font: 550 12px/1.2 inherit; color: #586d68; white-space: nowrap;
}
.dsh-matrix-studio .dsh-wx-seg button[aria-pressed="true"] {
  background: #fff; color: #11654f; font-weight: 650; box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}
.dsh-wx-search,
.dsh-matrix-studio .dsh-wx-lib input.dsh-wx-search {
  flex: 0 0 auto; border: 1px solid #dce5e0; border-radius: 8px; padding: 6px 10px;
  font: 12.5px/1.3 inherit; background: #fff; color: #1b302d; width: 220px; outline: none;
}
.dsh-wx-search:focus,
.dsh-matrix-studio .dsh-wx-lib input.dsh-wx-search:focus { border-color: #11654f; }
.dsh-wx-list {
  background: #fff; border: 1px solid #dce5e0; border-radius: 12px;
  overflow: hidden; display: flex; flex-direction: column;
}
.dsh-wx-list-head {
  display: grid; grid-template-columns: minmax(0, 1fr) 108px minmax(292px, auto);
  align-items: center; gap: 14px; padding: 9px 16px;
  background: #f5f9f6; border-bottom: 1px solid #e2ebe6;
  font-size: 11.5px; font-weight: 600; color: #586d68;
}
.dsh-wx-list-head-actions { text-align: right; }
.dsh-wx-row {
  display: grid; grid-template-columns: minmax(0, 1fr) 108px minmax(292px, auto);
  align-items: center; gap: 14px; padding: 11px 16px;
  border-bottom: 1px solid #edf2ef; background: #fff;
  transition: background-color 0.14s ease;
}
.dsh-wx-row:last-child { border-bottom: 0; }
.dsh-wx-row:hover { background: #f6fbf8; }
.dsh-wx-row-main {
  min-width: 0; display: flex; align-items: center; gap: 12px; cursor: pointer;
}
.dsh-wx-row-thumb {
  flex: none; border-radius: 7px; overflow: hidden; position: relative;
  display: grid; place-items: center;
  border: 1px solid #dfeae4;
}
.dsh-wx-row-thumb.article {
  width: 64px; height: 40px;
  background: linear-gradient(135deg, #105c47 0%, #1d8a68 100%); color: #fff;
}
.dsh-wx-row-thumb.tietu {
  width: 36px; height: 46px;
  background: linear-gradient(155deg, #edf7f1 0%, #d4ece0 100%); color: #11654f;
}
.dsh-wx-row-thumb img {
  width: 100%; height: 100%; object-fit: cover; display: block;
}
.dsh-wx-row-thumb-mark {
  font-size: 11px; font-weight: 650; letter-spacing: 0.02em; opacity: 0.92;
}
.dsh-wx-row-info {
  min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 4px;
}
.dsh-wx-row-title {
  margin: 0; font-size: 14px; font-weight: 620; line-height: 1.35; color: #1b302d;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  transition: color 0.14s ease;
}
.dsh-wx-row:hover .dsh-wx-row-title { color: #11654f; }
.dsh-wx-row-meta {
  display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
  font-size: 11.5px; color: #647772; line-height: 1.3;
}
.dsh-wx-row-pill {
  display: inline-flex; align-items: center; padding: 1px 7px; border-radius: 999px;
  background: #edf4f0; color: #36564d; font-size: 11px; font-weight: 550;
}
.dsh-wx-row-sep { color: #b5c6be; }
.dsh-wx-row-rename {
  display: flex; align-items: center; gap: 6px; max-width: 420px;
}
.dsh-matrix-studio .dsh-wx-list .dsh-wx-row-rename input {
  flex: 1 1 auto; min-width: 120px; font-size: 13px; padding: 4px 8px;
  border: 1px solid #11654f; border-radius: 6px; background: #fff; color: #1b302d;
}
.dsh-matrix-studio .dsh-wx-list .dsh-wx-row-rename button {
  padding: 4px 9px; font-size: 11.5px; white-space: nowrap;
}
.dsh-wx-row-status {
  display: flex; align-items: center; justify-content: flex-start;
}
.dsh-wx-row-status .dsh-wx-tag { white-space: nowrap; }
.dsh-wx-row-actions {
  display: flex; align-items: center; justify-content: flex-end; gap: 4px; flex-wrap: nowrap;
}
.dsh-wx-row-actions button,
.dsh-matrix-studio .dsh-wx-list .dsh-wx-row-actions button {
  border: 1px solid transparent; background: transparent; cursor: pointer;
  font-size: 12px; font-weight: 550; line-height: 1.25; color: #586d68;
  padding: 5px 8px; border-radius: 7px; white-space: nowrap; flex: none;
}
.dsh-wx-row-actions button:hover,
.dsh-matrix-studio .dsh-wx-list .dsh-wx-row-actions button:hover {
  background: #eaf0ec; color: #1b302d;
}
.dsh-wx-row-actions button.go,
.dsh-matrix-studio .dsh-wx-list .dsh-wx-row-actions button.go {
  color: #11654f; background: #e6f4ec; border-color: #c7e2d3; font-weight: 620;
  padding: 5px 10px;
}
.dsh-wx-row-actions button.go:hover,
.dsh-matrix-studio .dsh-wx-list .dsh-wx-row-actions button.go:hover {
  background: #11654f; border-color: #11654f; color: #fff;
}
.dsh-wx-row-actions button.danger,
.dsh-matrix-studio .dsh-wx-list .dsh-wx-row-actions button.danger {
  color: #a63d2f; background: #f9ecea; border-color: #ebbfb9; font-weight: 650;
}
.dsh-wx-row-actions button.danger:hover,
.dsh-matrix-studio .dsh-wx-list .dsh-wx-row-actions button.danger:hover {
  background: #f2dcd8; color: #8c2c20;
}
@container (max-width: 720px) {
  .dsh-wx-list-head { display: none; }
  .dsh-wx-row {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 10px 12px;
  }
  .dsh-wx-row-actions {
    grid-column: 1 / -1; justify-content: flex-start; flex-wrap: wrap;
    padding-top: 6px; border-top: 1px dashed #e7efea;
  }
}
.dsh-wx-empty {
  background: #fff; border: 1px dashed #c8d8d0; border-radius: 14px;
  padding: 36px 24px; text-align: center; color: #586d68;
}

/* Pipeline Bar & Split Studio */
.dsh-matrix-studio-desk:has([data-wx-studio]) {
  padding: 0;
  overflow: hidden;
}
.dsh-wx-pipeline {
  display: flex; align-items: center; justify-content: space-between;
  padding: 7px 16px; background: #f8fbf9; border-bottom: 1px solid #dce5e0;
  gap: 8px; overflow-x: auto; font-size: 12px; flex: none;
}
.dsh-wx-pipe-steps { display: flex; align-items: center; gap: 5px; }
.dsh-wx-pipe-step { padding: 3px 9px; border-radius: 999px; color: #586d68; white-space: nowrap; }
.dsh-wx-pipe-step.done { color: #11654f; background: #e8f5ee; }
.dsh-wx-pipe-step.now { color: #fff; background: #11654f; font-weight: 600; }

.dsh-wx-split {
  display: grid; grid-template-columns: minmax(280px, 340px) minmax(0, 1fr);
  flex: 1; min-height: 0; overflow: hidden;
}
.dsh-wx-chat-col {
  border-right: 1px solid #dce5e0; display: flex; flex-direction: column;
  background: #fafcfa; min-height: 0; overflow: hidden;
}
.dsh-wx-chat-head {
  padding: 9px 12px; border-bottom: 1px solid #e4ece7;
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  font-size: 12.5px; font-weight: 620; color: #1b302d; flex-wrap: wrap; background: #fff;
}
.dsh-wx-chat-title {
  display: inline-flex; align-items: center; gap: 7px;
}
.dsh-wx-chat-dot {
  width: 7px; height: 7px; border-radius: 50%; background: #11654f;
  box-shadow: 0 0 0 3px rgba(17, 101, 79, 0.14);
}
.dsh-wx-skill-bar {
  padding: 6px 12px; border-bottom: 1px solid #e6efe9;
  background: #f5fbf7; display: flex; align-items: center; justify-content: space-between; gap: 8px;
  font-size: 11.5px; color: #3d5650; flex: none;
}
.dsh-wx-skill-toggle {
  display: inline-flex; align-items: center; gap: 6px;
  cursor: pointer; font-weight: 600; color: #11654f; user-select: none;
}
.dsh-wx-skill-toggle input[type="checkbox"] {
  width: 14px; height: 14px; accent-color: #11654f; cursor: pointer; margin: 0; flex: none;
}
.dsh-wx-skill-toggle[data-enabled="false"] { color: #6e7f7a; font-weight: 500; }
.dsh-wx-skill-ver {
  font-size: 10.5px; color: #6a807a; background: #e6f2eb; padding: 1px 6px; border-radius: 999px;
}
.dsh-wx-chat-slot {
  position: relative;
  flex: 1; min-width: 0; min-height: 0; overflow: hidden;
  display: flex; flex-direction: column; background: #fff;
}
.dsh-wx-chat-scope {
  flex: 0 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 500;
  color: #586d68; background: #edf3ef; border: 1px solid #d9e5de;
}
.dsh-wx-chat-scope[data-active="true"] {
  color: #11654f; background: #e1f3ea; border-color: #9ecfb8; font-weight: 600;
}
/* Staged quote dock above composer (reusing DocCanvas ms-doc-refs aesthetic) */
.dsh-wx-refs {
  position: absolute; left: 10px; right: 10px; bottom: 10px; z-index: 8;
  display: flex; flex-direction: column; gap: 6px; padding: 8px 11px 9px;
  border: 1px solid #a8d4bf; border-radius: 12px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(10px);
  box-shadow: 0 -4px 18px -8px rgba(15, 23, 42, 0.14), 0 2px 10px -2px rgba(15, 23, 42, 0.08);
}
.dsh-wx-refs[data-docked="flow"] {
  position: static; margin: 6px 10px 8px; flex: none;
}
.dsh-wx-refs-head {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  font-size: 11px; color: #586d68;
}
.dsh-matrix-studio button.dsh-wx-refs-clear {
  font: inherit; font-size: 11px; color: #6a7d77;
  background: transparent; border: 0; padding: 1px 6px; border-radius: 6px; cursor: pointer;
}
.dsh-matrix-studio button.dsh-wx-refs-clear:hover { color: #1b302d; background: #edf3ef; }
.dsh-wx-refs-list {
  display: flex; flex-wrap: wrap; gap: 5px; max-height: 86px; overflow-y: auto;
}
.dsh-wx-chip {
  display: inline-flex; align-items: center; max-width: 100%; border-radius: 8px;
  background: #fff; border: 1px solid #b4d8c6;
  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04); overflow: hidden;
}
.dsh-matrix-studio .dsh-wx-chip button {
  font: inherit; font-size: 11.5px; color: inherit; background: transparent;
  border: 0; border-radius: 0; cursor: pointer;
}
.dsh-matrix-studio .dsh-wx-chip button:first-child {
  display: inline-flex; align-items: center; gap: 5px; min-width: 0; max-width: 210px;
  padding: 3px 7px; text-align: left;
}
.dsh-matrix-studio .dsh-wx-chip button:first-child:hover { background: #ecf7f1; }
.dsh-wx-chip-idx {
  flex: none; font: 600 10.5px/1.3 ui-monospace, monospace; color: #11654f; white-space: nowrap;
}
.dsh-wx-chip-text {
  min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #1b302d;
}
.dsh-matrix-studio .dsh-wx-chip button.dsh-wx-chip-del {
  flex: none; padding: 3px 6px; color: #7a8d87; border-left: 1px solid #e1ece6;
}
.dsh-matrix-studio .dsh-wx-chip button.dsh-wx-chip-del:hover { color: #a63d2f; background: #f9ecea; }
/* Cursor-style inline quote chips portaled into sent user message bubbles */
.dsh-wx-chat-slot .ms-doc-inline-quotes {
  display: flex; flex-wrap: wrap; align-items: center; gap: 4px;
  max-width: 100%; min-width: 0; margin-bottom: 4px;
}
.dsh-wx-chat-slot button.ms-doc-q-chip {
  display: inline-flex; align-items: center; gap: 4px;
  max-width: 100%; min-width: 0; overflow: hidden; box-sizing: border-box;
  margin: 0; padding: 2px 6px 2px 5px; border-radius: 6px; border: 0;
  background: rgba(17, 101, 79, 0.1); color: #11654f;
  font-family: inherit; font-size: 12px; font-weight: 500; line-height: 1.4;
  vertical-align: baseline; cursor: pointer; text-decoration: none;
}
.dsh-wx-chat-slot button.ms-doc-q-chip:hover { background: rgba(17, 101, 79, 0.18); }
.dsh-wx-chat-slot .ms-doc-q-ico { flex: none; font-size: 11px; line-height: 1; opacity: 0.72; color: #36564d; }
.dsh-wx-chat-slot .ms-doc-q-label {
  flex: 1 1 auto; min-width: 0;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #11654f;
}
.dsh-wx-chat-slot .ms-doc-q-tag {
  flex: none; padding: 0 4px; border-radius: 4px; font-size: 10.5px; font-weight: 600;
  color: #3d5b52; background: rgba(17, 101, 79, 0.1); white-space: nowrap;
}
.dsh-wx-chat-slot .ms-doc-q-chip[data-kind="text"] .ms-doc-q-tag {
  padding: 0; background: transparent; font-weight: 500; opacity: 0.75;
}
.dsh-wx-chat-slot .ms-doc-chat-native {
  flex: 1; display: flex; flex-direction: column;
  min-width: 0; min-height: 0; overflow: hidden;
}
.dsh-wx-chat-slot .ms-doc-chat-native > * {
  flex: 1; min-height: 0;
}
.dsh-wx-chat-slot .ms-doc-chat-native [data-conversation-scroll] {
  flex: 1; display: flex; flex-direction: column; min-height: 0;
}
.dsh-wx-chat-slot .ms-doc-chat-native [data-composer-seat] {
  margin-top: auto;
}
.dsh-wx-chat-slot .ms-doc-chat-note {
  margin: 0; padding: 14px; color: #586d68; font-size: 13px;
}
.dsh-wx-quick-pills { padding: 7px 10px 8px; display: flex; gap: 5px; flex-wrap: wrap; border-top: 1px solid #edf2ef; background: #fafcfa; flex: none; }
.dsh-matrix-studio button.dsh-wx-quick-pill {
  font-size: 11px; padding: 3px 9px; border-radius: 999px;
  border: 1px solid #dce5e0; background: #fff; color: #586d68; cursor: pointer;
}
.dsh-matrix-studio button.dsh-wx-quick-pill:hover { border-color: #11654f; color: #11654f; background: #e1f3ea; }
.dsh-wx-quote-chip {
  margin: 6px 10px 4px; padding: 5px 9px; border-radius: 7px;
  background: #e1f3ea; color: #11654f; font-size: 11.5px;
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
}
.dsh-wx-quote-chip button { border: 0; background: transparent; cursor: pointer; color: #11654f; font-weight: 700; }

.dsh-wx-canvas-col { display: flex; flex-direction: column; min-width: 0; min-height: 0; background: #f4f7f5; }
.dsh-wx-canvas-bar {
  position: relative;
  display: flex; align-items: center; justify-content: space-between;
  padding: 7px 14px; min-height: 44px; box-sizing: border-box;
  background: #ffffff; border-bottom: 1px solid #e4ece7;
  gap: 8px 12px; flex-wrap: wrap; font-size: 12px; flex: none;
}
.dsh-wx-bar-group {
  display: flex; align-items: center; gap: 6px; flex-wrap: wrap; min-width: 0;
}
.dsh-wx-bar-sep {
  width: 1px; height: 16px; background: #e1eae5; margin: 0 2px; flex: none;
}
.dsh-wx-swatches {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 2px 4px; border-radius: 999px; background: #f4f8f6; border: 1px solid #e4ece7;
}
.dsh-matrix-studio button.dsh-wx-swatch-btn {
  display: inline-flex; align-items: center; gap: 5px;
  height: 24px; padding: 0 5px; border: 0; border-radius: 999px;
  background: transparent; color: #4a605a; font-size: 11.5px; font-weight: 560;
  cursor: pointer; white-space: nowrap;
}
.dsh-matrix-studio button.dsh-wx-swatch-btn:hover {
  background: #e8f1ec; color: #1b302d;
}
.dsh-matrix-studio button.dsh-wx-swatch-btn[aria-pressed="true"] {
  padding: 0 9px 0 6px; background: #fff; color: #1b302d; font-weight: 620;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08), 0 0 0 1px #d3e2da;
}
.dsh-wx-swatch-dot {
  width: 11px; height: 11px; border-radius: 50%; flex: none;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.14);
}
.dsh-wx-swatch-label { line-height: 1; }
.dsh-wx-quiet-meta {
  font-size: 11.5px; color: #748781; font-variant-numeric: tabular-nums;
  white-space: nowrap; padding: 0 2px;
}
.dsh-wx-sync-dot-label {
  display: inline-flex; align-items: center; gap: 5px;
  font-size: 11.5px; color: #667b75; white-space: nowrap; padding: 0 4px;
}
.dsh-wx-sync-dot-label > i {
  width: 6px; height: 6px; border-radius: 50%; background: #9db0a9; flex: none;
}
.dsh-wx-sync-dot-label[data-tone="ok"] { color: #11654f; }
.dsh-wx-sync-dot-label[data-tone="ok"] > i { background: #07c160; }
.dsh-wx-sync-dot-label[data-tone="warn"] { color: #8a4b12; }
.dsh-wx-sync-dot-label[data-tone="warn"] > i { background: #e09120; }
.dsh-matrix-studio button.dsh-wx-ghost-btn {
  display: inline-flex; align-items: center; gap: 4px;
  height: 28px; padding: 0 9px; border-radius: 7px; border: 1px solid transparent;
  background: transparent; color: #4a605a; font-size: 12px; font-weight: 560;
  cursor: pointer; white-space: nowrap;
}
.dsh-matrix-studio button.dsh-wx-ghost-btn:hover:not(:disabled) {
  background: #edf4f0; color: #1b302d;
}
.dsh-matrix-studio button.dsh-wx-ghost-btn[aria-expanded="true"] {
  background: #e1f3ea; color: #11654f; border-color: #c1dfd0;
}
.dsh-matrix-studio button.dsh-wx-status-btn {
  display: inline-flex; align-items: center; gap: 5px;
  height: 26px; padding: 0 8px; border-radius: 999px; border: 1px solid transparent;
  background: transparent; font-size: 11.5px; font-weight: 580; cursor: pointer; white-space: nowrap;
}
.dsh-matrix-studio button.dsh-wx-status-btn.ok { color: #0a7a42; }
.dsh-matrix-studio button.dsh-wx-status-btn.ok > i {
  width: 6px; height: 6px; border-radius: 50%; background: #07c160;
}
.dsh-matrix-studio button.dsh-wx-status-btn.ok:hover,
.dsh-matrix-studio button.dsh-wx-status-btn.ok[aria-expanded="true"] {
  background: #e8f7ef; border-color: #bfe8d2;
}
.dsh-matrix-studio button.dsh-wx-status-btn.danger {
  background: #fbeeed; border-color: #ebc2bc; color: #a63d2f;
}
.dsh-matrix-studio button.dsh-wx-status-btn.danger:hover {
  background: #f5dfdc;
}
/* Floating Popovers for Version History & Compliance Details */
.dsh-wx-popover {
  position: absolute; top: calc(100% + 6px); right: 14px; z-index: 32;
  width: min(320px, calc(100% - 28px));
  background: #fff; border: 1px solid #d6e3dc; border-radius: 12px;
  box-shadow: 0 12px 32px rgba(15, 36, 28, 0.14), 0 2px 6px rgba(15, 36, 28, 0.06);
  overflow: hidden;
}
.dsh-wx-popover-head {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 10px 12px; border-bottom: 1px solid #edf2ef; background: #f8fbf9;
  font-size: 12px; font-weight: 650; color: #1b302d;
}
.dsh-matrix-studio .dsh-wx-popover-head button {
  width: 24px; height: 24px; padding: 0; border-radius: 6px; border: 0;
  background: transparent; color: #6c7f79; font-size: 12px; cursor: pointer;
}
.dsh-matrix-studio .dsh-wx-popover-head button:hover { background: #e8f0ec; color: #1b302d; }
.dsh-wx-popover-empty { margin: 0; padding: 14px 12px; font-size: 12px; color: #6b7d77; }
.dsh-wx-popover-body { padding: 10px 12px 12px; display: flex; flex-direction: column; gap: 8px; }
.dsh-wx-version-list { max-height: 260px; overflow-y: auto; padding: 4px 0; }
.dsh-wx-version-row {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 7px 12px; border-bottom: 1px solid #f1f5f3; font-size: 12px;
}
.dsh-wx-version-row:last-child { border-bottom: 0; }
.dsh-wx-version-row:hover { background: #f6fbf8; }
.dsh-wx-version-meta { display: flex; align-items: center; gap: 8px; min-width: 0; }
.dsh-wx-version-num {
  font: 650 11px/1.3 ui-monospace, monospace; color: #11654f;
  background: #e6f4ec; padding: 2px 6px; border-radius: 5px; flex: none;
}
.dsh-wx-version-info {
  color: #4f645e; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.dsh-matrix-studio button.dsh-wx-version-restore {
  padding: 3px 9px; border-radius: 6px; border: 1px solid #cde0d6;
  background: #fff; color: #11654f; font-size: 11.5px; font-weight: 600; cursor: pointer; flex: none;
}
.dsh-matrix-studio button.dsh-wx-version-restore:hover {
  background: #11654f; border-color: #11654f; color: #fff;
}
.dsh-wx-metric-line {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  font-size: 12px; color: #586d68; padding: 4px 0; border-bottom: 1px dashed #ebf1ee;
}
.dsh-wx-metric-line:last-child { border-bottom: 0; }
.dsh-wx-issue-list { display: flex; flex-direction: column; gap: 4px; font-size: 12px; line-height: 1.5; }
.dsh-wx-issue-list .err { color: #a63d2f; }
.dsh-wx-issue-list .warn { color: #8a4b12; }
.dsh-matrix-studio button.dsh-wx-theme-btn {
  padding: 4px 10px; border-radius: 999px; border: 1px solid #dce5e0;
  background: #fff; cursor: pointer; font-size: 11.5px; color: #586d68;
}
.dsh-matrix-studio button.dsh-wx-theme-btn:hover { border-color: #aac9ba; color: #1b302d; background: #f5faf7; }
.dsh-matrix-studio button.dsh-wx-theme-btn[aria-pressed="true"] {
  border-color: #11654f; background: #e1f3ea; color: #11654f; font-weight: 650;
}
.dsh-matrix-studio button.dsh-wx-pick-toggle {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 4px 10px; border-radius: 8px; border: 1px solid #d1dfd7;
  background: #fff; color: #415953; font-size: 12px; font-weight: 560; cursor: pointer;
}
.dsh-matrix-studio button.dsh-wx-pick-toggle:hover {
  border-color: #11654f; color: #11654f; background: #f2faf5;
}
.dsh-wx-pick-mark {
  width: 13px; height: 13px; box-sizing: border-box; flex: none;
  border-radius: 3px; border: 1.5px solid #8ca39c; background: #fff;
  display: inline-grid; place-items: center;
}
.dsh-wx-pick-mark::after {
  content: ''; width: 3px; height: 6px; border: solid transparent; border-width: 0 1.7px 1.7px 0;
  transform: rotate(40deg) translate(-0.5px, -1px);
}
.dsh-matrix-studio button.dsh-wx-pick-toggle[aria-pressed="true"] {
  border-color: #11654f; background: #11654f; color: #fff; font-weight: 650;
  box-shadow: 0 1px 3px rgba(17, 101, 79, 0.35);
}
.dsh-matrix-studio button.dsh-wx-pick-toggle[aria-pressed="true"]:hover {
  background: #0d5240; border-color: #0d5240; color: #fff;
}
.dsh-matrix-studio button.dsh-wx-pick-toggle[aria-pressed="true"] .dsh-wx-pick-mark {
  background: #fff; border-color: #fff;
}
.dsh-matrix-studio button.dsh-wx-pick-toggle[aria-pressed="true"] .dsh-wx-pick-mark::after {
  border-color: #11654f;
}

/* Article Canvas: Web Reading View (default) & Mobile Reading View */
.dsh-wx-article-stage {
  position: relative; flex: 1; padding: 20px 24px; overflow-y: auto; display: flex; justify-content: center;
}
.dsh-wx-article-stage[data-pick-mode="true"] .dsh-wx-article-body,
.dsh-wx-article-stage[data-pick-mode="true"] .dsh-wx-title-wrap,
.dsh-wx-article-stage[data-pick-mode="true"] .dsh-wx-article-title-input,
.dsh-wx-article-stage[data-pick-mode="true"] .dsh-wx-digest-box,
.dsh-wx-article-stage[data-pick-mode="true"] .dsh-wx-digest-input {
  cursor: crosshair; user-select: none;
}
/* Hover dashed overlay for Pick Block mode */
.dsh-wx-pick-overlay {
  position: absolute; pointer-events: none; z-index: 12;
  border: 2px dashed #11654f; background: rgba(17, 101, 79, 0.07);
  border-radius: 6px; transition: top 60ms ease, left 60ms ease, width 60ms ease, height 60ms ease;
}
.dsh-wx-pick-tag {
  position: absolute; top: -22px; left: -2px; padding: 1px 7px; border-radius: 4px;
  background: #11654f; color: #fff; font-size: 11px; font-weight: 600; line-height: 18px;
  white-space: nowrap; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.16);
}
/* Picked / Attached / Locate-Flash element outlines inside article canvas */
.dsh-wx-article-body [data-attached],
.dsh-wx-cover-media img[data-attached],
.dsh-wx-title-wrap[data-attached],
.dsh-wx-digest-box[data-attached] {
  outline: 2px solid #d09c2e; outline-offset: 3px; border-radius: 6px;
}
.dsh-wx-article-body [data-picked],
.dsh-wx-cover-media img[data-picked],
.dsh-wx-title-wrap[data-picked],
.dsh-wx-digest-box[data-picked] {
  outline: 2px solid #11654f !important; outline-offset: 2px; border-radius: 6px;
}
.dsh-wx-article-body td[data-picked],
.dsh-wx-article-body th[data-picked],
.dsh-wx-article-body tr[data-picked] > td,
.dsh-wx-article-body tr[data-picked] > th {
  background-color: rgba(17, 101, 79, 0.14) !important;
}
.dsh-wx-article-body [data-wx-flash="true"],
.dsh-wx-cover-media[data-wx-flash="true"],
.dsh-wx-title-wrap[data-wx-flash="true"],
.dsh-wx-digest-box[data-wx-flash="true"] {
  outline: 2.5px solid #07c160 !important; outline-offset: 3px; border-radius: 6px;
  box-shadow: 0 0 0 6px rgba(7, 193, 96, 0.18);
}
[data-pickable="true"]:hover {
  outline: 2px dashed #11654f; outline-offset: 2px; border-radius: 6px; cursor: crosshair;
}
/* Floating Selection / Pick Pill Bar (matching DocReader) */
.dsh-wx-float-bar {
  position: absolute; z-index: 16; display: flex; align-items: center; gap: 2px;
  width: max-content; max-width: calc(100% - 16px); padding: 4px; border-radius: 999px;
  background: rgba(255, 255, 255, 0.94); border: 1px solid rgba(17, 48, 45, 0.12);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.72), 0 1px 2px rgba(15, 23, 42, 0.06), 0 14px 36px -14px rgba(15, 23, 42, 0.36);
  backdrop-filter: blur(14px) saturate(1.3);
  transform: translateX(-50%); user-select: none;
}
.dsh-matrix-studio .dsh-wx-float-bar button {
  appearance: none; display: inline-flex; align-items: center; justify-content: center; gap: 5px;
  height: 30px; margin: 0; padding: 0 12px; border: 0; border-radius: 999px; cursor: pointer;
  background: transparent; color: #526761; font-size: 12px; font-weight: 600; line-height: 1;
  white-space: nowrap;
}
.dsh-matrix-studio .dsh-wx-float-bar > button.dsh-wx-float-add {
  padding: 0 13px; color: #fff;
  background: linear-gradient(180deg, #167a5f, #11654f 52%, #0d5240);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 1px 2px rgba(17, 101, 79, 0.4);
}
.dsh-matrix-studio .dsh-wx-float-bar > button.dsh-wx-float-add:hover { filter: brightness(1.07); }
.dsh-wx-float-rule {
  width: 1px; align-self: stretch; margin: 7px 4px; background: rgba(17, 48, 45, 0.14);
}
.dsh-matrix-studio .dsh-wx-float-bar > button.dsh-wx-float-sub:hover {
  background: rgba(17, 101, 79, 0.1); color: #11654f;
}
.dsh-wx-float-scopes {
  display: flex; align-items: center; height: 30px; padding: 2px; gap: 1px; border-radius: 999px;
  background: rgba(17, 48, 45, 0.06);
}
.dsh-matrix-studio .dsh-wx-float-scopes button.dsh-wx-float-sub {
  height: 26px; min-width: 4.2em; padding: 0 8px; border-radius: 999px;
  background: transparent; color: #526761; font-size: 11.5px; font-weight: 560;
}
.dsh-matrix-studio .dsh-wx-float-scopes button.dsh-wx-float-sub:hover {
  background: rgba(255, 255, 255, 0.72); color: #1b302d;
}
.dsh-matrix-studio .dsh-wx-float-scopes button.dsh-wx-float-sub[data-active="true"] {
  background: #fff; color: #11654f; font-weight: 650;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.12), 0 0 0 0.5px rgba(17, 101, 79, 0.32);
}
/* Tietu text selection quote bar & attached card ring */
.dsh-wx-img-slot[data-attached="true"] {
  outline: 2px solid #d09c2e; outline-offset: 2px;
}
.dsh-wx-field-quote-bar {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 6px 10px; margin: 2px 0 8px; border-radius: 8px;
  background: #eef8f3; border: 1px solid #bfe0ce; font-size: 12px; color: #11654f;
}
/* Fullscreen Image Lightbox */
.dsh-wx-lightbox {
  position: fixed; inset: 0; z-index: 80; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 12px; padding: 54px 24px 48px;
  background: rgba(8, 12, 20, 0.84); backdrop-filter: blur(8px);
}
.dsh-wx-lightbox-tools {
  position: fixed; top: 14px; right: 18px; display: flex; align-items: center; gap: 8px; z-index: 2;
}
.dsh-matrix-studio .dsh-wx-lightbox-tools button {
  min-width: 34px; height: 34px; padding: 0 13px; border-radius: 999px; cursor: pointer;
  border: 1px solid rgba(255, 255, 255, 0.32); background: rgba(15, 23, 42, 0.82); color: #f8fafc;
  font-family: inherit; font-size: 13px; font-weight: 600; line-height: 1;
}
.dsh-matrix-studio .dsh-wx-lightbox-tools button:hover {
  background: rgba(30, 41, 59, 0.96); border-color: rgba(255, 255, 255, 0.55);
}
.dsh-wx-lightbox-stage {
  max-width: 94vw; max-height: 80vh; overflow: auto; display: grid; place-items: center; border-radius: 12px;
}
.dsh-wx-lightbox-stage img {
  display: block; max-width: 92vw; max-height: 78vh; width: auto; height: auto;
  object-fit: contain; border-radius: 12px; cursor: zoom-in; box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55);
}
.dsh-wx-lightbox-stage img[data-actual="true"] { max-width: none; max-height: none; cursor: zoom-out; }
.dsh-wx-lightbox-foot {
  display: flex; flex-direction: column; align-items: center; gap: 3px; text-align: center;
  color: rgba(241, 245, 249, 0.9); font-size: 12.5px; max-width: min(680px, 90vw);
}
.dsh-wx-lightbox-alt { font-weight: 600; }
.dsh-wx-lightbox-hint { font-size: 11.5px; color: rgba(203, 213, 225, 0.72); }
.dsh-wx-article-sheet {
  width: 100%; background: #fff; border: 1px solid #dce5e0;
  overflow: hidden; align-self: start;
  transition: max-width 0.18s ease, border-radius 0.18s ease, box-shadow 0.18s ease;
}
.dsh-wx-article-sheet.is-web {
  max-width: 860px; border-radius: 14px;
  box-shadow: 0 6px 24px rgba(17,45,36,0.06);
}
.dsh-wx-article-sheet.is-mobile {
  max-width: 416px; border-radius: 26px;
  border: 6px solid #24302c;
  box-shadow: 0 16px 40px rgba(17,45,36,0.16);
}
.dsh-wx-mobile-chrome {
  display: flex; align-items: center; justify-content: space-between;
  padding: 8px 18px 6px; background: #1d2624; color: #dce7e2;
  font-size: 11px; font-weight: 600; letter-spacing: 0.02em;
}
.dsh-wx-mobile-pill {
  width: 68px; height: 14px; border-radius: 999px; background: #0f1513; display: inline-block;
}

/* Standalone Cover Image Preview (clean, unobstructed) */
.dsh-wx-cover-media {
  width: 100%; background: #eef3f0; overflow: hidden;
  display: flex; align-items: center; justify-content: center;
}
.dsh-wx-cover-media.is-empty {
  background: #fafcfa; padding: 18px 24px; border-bottom: 1px dashed #d8e5de;
}
.dsh-wx-cover-media.is-wide { aspect-ratio: 2.35 / 1; max-height: 310px; }
.dsh-wx-cover-media.is-square { padding: 14px; background: #edf2ef; }
.dsh-wx-cover-media.is-composite { padding: 14px; background: #edf2ef; }
.dsh-wx-cover-media.is-wide .dsh-wx-cover-img {
  width: 100%; height: 100%; object-fit: cover; display: block;
}
.dsh-wx-cover-media[data-stacked-cover="true"].is-wide .dsh-wx-cover-img {
  object-position: center top;
}
.dsh-wx-cover-media.is-square .dsh-wx-cover-img {
  width: 220px; height: 220px; object-fit: cover; display: block;
  border-radius: 10px; box-shadow: 0 6px 18px rgba(16, 36, 30, 0.16);
}
.dsh-wx-cover-media[data-stacked-cover="true"].is-square .dsh-wx-cover-img {
  object-position: center bottom;
}
.dsh-wx-cover-media.is-composite .dsh-wx-cover-img {
  max-height: 360px; width: auto; max-width: 100%; object-fit: contain; display: block;
  border-radius: 10px; box-shadow: 0 8px 24px rgba(16, 36, 30, 0.18);
}
.dsh-wx-article-sheet.is-mobile .dsh-wx-cover-media.is-square .dsh-wx-cover-img {
  width: 196px; height: 196px;
}
.dsh-wx-cover-empty {
  width: 100%; min-height: 78px;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
  text-align: center; padding: 10px 16px;
  border: 1.5px dashed #d3e1d9; border-radius: 10px; background: #ffffff;
}
.dsh-wx-cover-empty-title {
  font-size: 13px; font-weight: 600; color: #47605a;
}
.dsh-wx-cover-empty-sub {
  font-size: 11.5px; line-height: 1.5; color: #7a8e88; max-width: 480px;
}
.dsh-wx-cover-placeholder {
  width: 100%; height: 100%; min-height: 148px;
  display: grid; place-items: center; padding: 16px 24px; text-align: center;
  color: rgba(255,255,255,0.9); font-size: 13px; font-weight: 550;
}

/* Compact single-row Cover Control Bar */
.dsh-wx-cover-bar {
  display: flex; align-items: center; justify-content: space-between;
  gap: 8px; padding: 7px 20px; background: #f6faf7;
  border-bottom: 1px solid #e4ede8; flex-wrap: nowrap;
}
.dsh-wx-article-sheet.is-mobile .dsh-wx-cover-bar { padding: 6px 12px; gap: 6px; }
.dsh-wx-cover-actions { display: flex; align-items: center; gap: 6px; min-width: 0; }
.dsh-wx-cover-btn,
.dsh-matrix-studio button.dsh-wx-cover-btn,
.dsh-matrix-studio a.dsh-wx-cover-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 3px;
  font-size: 11px; font-weight: 550; line-height: 1.2; white-space: nowrap;
  padding: 3px 9px; border-radius: 999px; cursor: pointer; text-decoration: none;
  border: 1px solid #cfddd5; background: #ffffff; color: #2b403a;
}
.dsh-wx-cover-btn:hover,
.dsh-matrix-studio button.dsh-wx-cover-btn:hover,
.dsh-matrix-studio a.dsh-wx-cover-btn:hover { background: #eaf3ee; border-color: #aac9ba; }
.dsh-wx-cover-btn:disabled,
.dsh-matrix-studio button.dsh-wx-cover-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.dsh-wx-cover-btn.primary,
.dsh-matrix-studio button.dsh-wx-cover-btn.primary {
  background: #11654f; border-color: #11654f; color: #ffffff;
}
.dsh-wx-cover-btn.primary:hover:not(:disabled),
.dsh-matrix-studio button.dsh-wx-cover-btn.primary:hover:not(:disabled) { background: #0d5240; }
.dsh-wx-cover-status {
  font-size: 11px; font-weight: 550; color: #0b7a40; white-space: nowrap;
}
.dsh-wx-cover-hint {
  font-size: 11px; color: #6c7f79; white-space: nowrap;
}

/* Clean Article Title Header (below cover, matching WeChat layout) */
.dsh-wx-title-wrap { padding: 18px 36px 0; }
.dsh-wx-article-sheet.is-mobile .dsh-wx-title-wrap { padding: 14px 18px 0; }
.dsh-matrix-studio input.dsh-wx-article-title-input {
  width: 100%; border: 0; outline: none; background: transparent;
  color: #192420; font: 700 22px/1.38 inherit; padding: 2px 0;
}
.dsh-wx-article-sheet.is-mobile input.dsh-wx-article-title-input { font-size: 18.5px; line-height: 1.38; }
.dsh-matrix-studio input.dsh-wx-article-title-input::placeholder { color: #8c9c96; font-weight: 600; }

.dsh-wx-article-meta {
  padding: 8px 36px 0; font-size: 12px; color: #7a8a85; display: flex; gap: 10px; flex-wrap: wrap;
}
.dsh-wx-article-sheet.is-mobile .dsh-wx-article-meta { padding: 6px 18px 0; font-size: 11.5px; gap: 8px; }

.dsh-wx-digest-box {
  margin: 12px 36px 0; padding: 9px 12px; border-radius: 10px;
  background: #f6faf7; border: 1px solid #dfeae3;
}
.dsh-wx-article-sheet.is-mobile .dsh-wx-digest-box { margin: 10px 18px 0; padding: 8px 10px; }
.dsh-wx-digest-head {
  display: flex; align-items: center; justify-content: space-between;
  gap: 8px; margin-bottom: 6px; font-size: 11.5px; font-weight: 600; color: #47605a;
}
.dsh-wx-digest-tools { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
.dsh-wx-digest-count { font-size: 11px; font-weight: 500; color: #586d68; white-space: nowrap; }
.dsh-wx-digest-count.warn { color: #8a4b12; font-weight: 600; }
.dsh-wx-digest-gen,
.dsh-matrix-studio button.dsh-wx-digest-gen {
  border: 1px solid #c6ddd1; background: #fff; color: #11654f;
  padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600;
  line-height: 1.3; cursor: pointer; white-space: nowrap;
}
.dsh-wx-digest-gen:hover,
.dsh-matrix-studio button.dsh-wx-digest-gen:hover { background: #e1f3ea; }
.dsh-matrix-studio textarea.dsh-wx-digest-input {
  width: 100%; min-height: 52px; border: 1px solid #dce6e0; border-radius: 7px; background: #fff;
  padding: 6px 9px; font: 12.5px/1.55 inherit; color: #2b3d37; resize: vertical;
  box-sizing: border-box; outline: none;
}
.dsh-wx-article-sheet.is-mobile textarea.dsh-wx-digest-input {
  font-size: 12px; min-height: 46px; padding: 5px 8px;
}
.dsh-matrix-studio textarea.dsh-wx-digest-input:focus { border-color: #11654f; box-shadow: none; }
.dsh-wx-digest-hint { font-size: 11px; color: #8a4b12; margin-top: 4px; }
.dsh-wx-cover-dual-preview {
  display: grid; grid-template-columns: 1.85fr 1fr; gap: 10px;
  padding: 10px; border-radius: 10px; background: #f6faf7; border: 1px solid #dfeae3;
}
.dsh-wx-crop-item { display: flex; flex-direction: column; gap: 4px; font-size: 11px; color: #586d68; }
.dsh-wx-crop-thumb {
  width: 100%; border-radius: 7px; overflow: hidden; border: 1px solid #d5e2db;
  background: #eaf1ed;
}
.dsh-wx-crop-thumb.wide { aspect-ratio: 2.35 / 1; }
.dsh-wx-crop-thumb.square { aspect-ratio: 1 / 1; max-height: 92px; }
.dsh-wx-crop-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.dsh-wx-cover-dual-preview[data-stacked-cover="true"] .dsh-wx-crop-thumb.wide img { object-position: center top; }
.dsh-wx-cover-dual-preview[data-stacked-cover="true"] .dsh-wx-crop-thumb.square img { object-position: center bottom; }
.dsh-wx-article-body {
  padding: 20px 36px 40px; min-height: 360px; outline: none;
}
.dsh-wx-article-body:empty::before {
  content: attr(data-placeholder);
  color: #93a39d; font-size: 14.5px; line-height: 1.75; pointer-events: none;
}
.dsh-wx-article-sheet.is-mobile .dsh-wx-article-body {
  padding: 16px 20px 28px; min-height: 300px;
}

/* Tietu Official 1:1 Layout */
.dsh-wx-tietu-stage {
  flex: 1; min-height: 0; padding: 16px 18px; overflow-y: auto;
  display: grid; grid-template-columns: minmax(0, 1fr) 244px; gap: 16px;
  align-items: stretch;
  container-type: inline-size;
}
.dsh-wx-tietu-editor {
  background: #fff; border: 1px solid #dce5e0; border-radius: 14px;
  padding: 18px 20px 14px; box-shadow: 0 4px 16px rgba(17,45,36,0.04);
  display: flex; flex-direction: column; min-height: 100%; min-width: 0;
}
.dsh-wx-img-strip {
  display: flex; gap: 11px; overflow-x: auto; padding-bottom: 10px; margin-bottom: 12px;
  flex: none;
}
.dsh-wx-img-slot {
  width: 112px; aspect-ratio: 3 / 4; flex-shrink: 0; border-radius: 9px;
  position: relative; cursor: pointer; overflow: hidden;
  border: 2px solid #e3ece7; background: #edf7f1;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05); display: flex; flex-direction: column;
  transition: border-color 0.14s ease, box-shadow 0.14s ease, transform 0.14s ease;
}
.dsh-wx-img-slot:hover { border-color: #9ecfb8; }
.dsh-wx-img-slot[data-selected="true"] { border-color: #07c160; box-shadow: 0 4px 14px rgba(7,193,96,0.22); }
.dsh-wx-img-slot img { width: 100%; height: 100%; object-fit: cover; display: block; }
.dsh-wx-card-svg {
  width: 100%; height: 100%; display: block; overflow: hidden;
}
.dsh-wx-card-svg svg {
  width: 100%; height: 100%; display: block;
}
.dsh-matrix-studio button.dsh-wx-img-zoom {
  position: absolute; top: 5px; right: 5px; z-index: 2;
  width: 24px; height: 24px; padding: 0; border-radius: 7px;
  display: inline-flex; align-items: center; justify-content: center;
  background: rgba(17, 36, 30, 0.58); color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.24);
  backdrop-filter: blur(4px); cursor: pointer;
  opacity: 0.88; transition: background-color 0.14s ease, opacity 0.14s ease, transform 0.14s ease;
}
.dsh-wx-img-slot:hover .dsh-wx-img-zoom,
.dsh-wx-img-slot[data-selected="true"] .dsh-wx-img-zoom { opacity: 1; }
.dsh-matrix-studio button.dsh-wx-img-zoom:hover {
  background: #11654f; border-color: rgba(255, 255, 255, 0.45);
  transform: scale(1.06);
}
.dsh-wx-img-index {
  position: absolute; bottom: 5px; right: 5px; z-index: 1;
  font-size: 10px; font-weight: 600; line-height: 1.3;
  background: rgba(17, 36, 30, 0.62); color: #fff;
  padding: 1px 6px; border-radius: 5px; pointer-events: none;
}
.dsh-wx-img-add {
  width: 112px; aspect-ratio: 3 / 4; flex-shrink: 0; border-radius: 9px;
  border: 1.5px dashed #cfd9d4; background: #fafcfb; color: #7e9089;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 5px; cursor: pointer; font-size: 11.5px; line-height: 1.4; text-align: center; padding: 10px;
}
.dsh-wx-img-add:hover { border-color: #07c160; color: #11654f; background: #f2fbf6; }
.dsh-wx-tietu-inspector {
  flex: none;
  background: #f8fbf9; border: 1px solid #e1efe7; border-radius: 10px;
  padding: 10px 12px; margin-bottom: 12px; font-size: 12px;
}
.dsh-wx-tietu-inspector-head {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 8px; gap: 6px; flex-wrap: wrap;
}
.dsh-wx-tietu-inspector-actions {
  display: flex; gap: 5px; flex-wrap: wrap;
}
.dsh-wx-tietu-inspector-grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 8px;
}
.dsh-matrix-studio .dsh-wx-tietu-inspector-grid select:not(.ms-doc-chat-native *),
.dsh-matrix-studio .dsh-wx-tietu-inspector-grid input:not(.ms-doc-chat-native *) {
  width: 100%; border: 1px solid #dce5e0; border-radius: 7px;
  padding: 5px 9px; font-size: 12.5px; line-height: 1.4;
  background: #fff; color: #1b302d; box-sizing: border-box;
}
.dsh-wx-tietu-inspector-grid .is-full { grid-column: 1 / -1; }
.dsh-wx-tietu-title-row {
  flex: none;
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 6px 0 10px; border-bottom: 1px solid #edf2ef;
}
.dsh-wx-tietu-title,
.dsh-matrix-studio input.dsh-wx-tietu-title:not(.ms-doc-chat-native *) {
  flex: 1; min-width: 0; border: 0; border-radius: 0; outline: none; box-shadow: none;
  padding: 2px 0; background: transparent; color: #1b302d;
  font-family: inherit; font-size: 18px; font-weight: 650; line-height: 1.4;
}
.dsh-matrix-studio input.dsh-wx-tietu-title:not(.ms-doc-chat-native *):focus {
  border: 0; box-shadow: none; outline: none;
}
.dsh-wx-tietu-desc,
.dsh-matrix-studio textarea.dsh-wx-tietu-desc:not(.ms-doc-chat-native *) {
  flex: 1 1 200px; width: 100%; min-height: 180px;
  border: 0; border-radius: 0; outline: none; box-shadow: none;
  resize: none; padding: 12px 0; background: transparent; color: #2b3d37;
  font-family: inherit; font-size: 14px; font-weight: 400; line-height: 1.78;
}
.dsh-matrix-studio textarea.dsh-wx-tietu-desc:not(.ms-doc-chat-native *):hover,
.dsh-matrix-studio textarea.dsh-wx-tietu-desc:not(.ms-doc-chat-native *):focus,
.dsh-matrix-studio textarea.dsh-wx-tietu-desc:not(.ms-doc-chat-native *):focus-visible {
  border: 0; box-shadow: none; outline: none;
}
.dsh-wx-topic-bar {
  flex: none;
  display: flex; align-items: center; justify-content: space-between;
  padding: 10px 0 0; border-top: 1px solid #edf2ef; margin-top: auto;
  font-size: 11.5px; color: #586d68; flex-wrap: wrap; gap: 6px;
}
.dsh-matrix-studio button.dsh-wx-topic-chip {
  border: 1px solid #d5e5dc; background: #f5fbf7; color: #11654f;
  border-radius: 999px; padding: 2px 8px; font-size: 11px; cursor: pointer;
}
.dsh-matrix-studio button.dsh-wx-topic-chip:hover { background: #e1f3ea; }
.dsh-wx-native-settings {
  border: 1px solid #e6ece8; border-radius: 10px; overflow: hidden; background: #fff;
}
.dsh-wx-native-row {
  display: flex; align-items: center; justify-content: space-between;
  padding: 11px 14px; border-bottom: 1px solid #f0f3f1; font-size: 13px; gap: 10px;
}
.dsh-wx-native-row:last-child { border-bottom: 0; }
.dsh-wx-native-row input[type="text"] {
  border: 0; outline: none; text-align: right; color: #586d68; font-size: 12.5px; flex: 1;
}

/* Mini phone preview */
.dsh-wx-mini-phone {
  align-self: start; position: sticky; top: 0; min-width: 0;
  background: #fff; border: 1px solid #dce5e0; border-radius: 16px;
  padding: 10px; box-shadow: 0 6px 18px rgba(20,50,40,0.06);
}
.dsh-wx-mini-head {
  font-size: 11px; color: #586d68; margin-bottom: 6px;
  display: flex; justify-content: space-between; align-items: center;
}
.dsh-wx-mini-screen {
  position: relative; aspect-ratio: 3 / 4; border-radius: 10px; overflow: hidden;
  margin-bottom: 8px; background: #eef7f2; cursor: zoom-in;
  border: 1px solid #e3ece7;
}
.dsh-wx-mini-zoom-badge {
  position: absolute; right: 7px; bottom: 7px;
  padding: 2px 8px; border-radius: 999px;
  background: rgba(17, 36, 30, 0.64); color: #fff;
  font-size: 10.5px; font-weight: 550; letter-spacing: 0.01em;
  backdrop-filter: blur(4px); opacity: 0.85;
  transition: opacity 0.14s ease, background-color 0.14s ease;
  pointer-events: none;
}
.dsh-wx-mini-screen:hover .dsh-wx-mini-zoom-badge {
  opacity: 1; background: #11654f;
}
.dsh-wx-mini-dots { display: flex; justify-content: center; gap: 4px; margin-bottom: 8px; }
.dsh-wx-mini-dots span { width: 5px; height: 5px; border-radius: 50%; background: #d0ddd6; }
.dsh-wx-mini-dots span[data-on="true"] { background: #07c160; width: 12px; border-radius: 3px; }
@container (max-width: 680px) {
  .dsh-wx-tietu-stage {
    grid-template-columns: minmax(0, 1fr);
    align-items: start;
  }
  .dsh-wx-tietu-editor { min-height: 0; }
  .dsh-wx-mini-phone {
    position: static;
    display: grid; grid-template-columns: 140px minmax(0, 1fr); gap: 8px 12px;
    align-items: start;
  }
  .dsh-wx-mini-head { grid-column: 1 / -1; margin-bottom: 0; }
  .dsh-wx-mini-screen { margin-bottom: 0; }
  .dsh-wx-mini-meta { min-width: 0; }
}

/* Tietu Card Lightbox Stage & Prev/Next Controls */
.dsh-wx-tietu-lightbox-body {
  display: flex; align-items: center; justify-content: center; gap: 18px;
  max-width: 96vw; max-height: 82vh;
}
.dsh-wx-tietu-lightbox-card {
  width: min(540px, 78vw, calc(76vh * 0.75));
  aspect-ratio: 3 / 4;
  border-radius: 16px; overflow: hidden;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55);
  background: #fff;
}
.dsh-wx-tietu-lightbox-card svg {
  width: 100%; height: 100%; display: block;
}
.dsh-matrix-studio button.dsh-wx-lightbox-nav {
  flex: none; width: 42px; height: 42px; padding: 0; border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.32);
  background: rgba(15, 23, 42, 0.78); color: #f8fafc;
  font-size: 24px; line-height: 1; cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center;
}
.dsh-matrix-studio button.dsh-wx-lightbox-nav:hover {
  background: rgba(30, 41, 59, 0.96); border-color: rgba(255, 255, 255, 0.6);
}

/* Settings Drawer & Modals */
.dsh-wx-backdrop {
  position: fixed; inset: 0; background: rgba(16, 36, 30, 0.28);
  z-index: 60; display: flex; justify-content: flex-end;
}
.dsh-wx-modal-backdrop {
  position: fixed; inset: 0; background: rgba(16, 36, 30, 0.36);
  z-index: 70; display: grid; place-items: center; padding: 16px;
}
.dsh-wx-drawer {
  width: min(460px, 94vw); height: 100%; background: #fff;
  border-left: 1px solid #dce5e0; box-shadow: -12px 0 36px rgba(15, 40, 32, 0.14);
  display: flex; flex-direction: column; overflow: hidden;
}
.dsh-wx-drawer-head, .dsh-wx-modal-head {
  flex: none;
  padding: 14px 16px; border-bottom: 1px solid #dce5e0;
  display: flex; align-items: center; justify-content: space-between; gap: 8px; font-weight: 650;
}
.dsh-wx-drawer-tabs {
  flex: none;
  display: flex; align-items: center; gap: 4px; padding: 8px 12px; border-bottom: 1px solid #dce5e0;
  background: #f8fbf9; overflow-x: auto; scrollbar-width: none;
}
.dsh-wx-drawer-tabs button,
.dsh-matrix-studio .dsh-wx-drawer-tabs button {
  flex: none; border: 0; background: transparent; cursor: pointer;
  padding: 5px 10px; border-radius: 7px; font: 550 12.5px/1.25 inherit;
  color: #586d68; white-space: nowrap;
}
.dsh-wx-drawer-tabs button:hover,
.dsh-matrix-studio .dsh-wx-drawer-tabs button:hover {
  background: #eaf2ed; color: #1b302d;
}
.dsh-wx-drawer-tabs button[aria-selected="true"],
.dsh-matrix-studio .dsh-wx-drawer-tabs button[aria-selected="true"] {
  background: #e1f3ea; color: #11654f; font-weight: 650;
}
.dsh-wx-drawer-body, .dsh-wx-modal-body {
  padding: 16px; overflow-y: auto; flex: 1; min-height: 0; font-size: 13px;
}
/* Compact single-column stacked layout for SourcesPage inside the Settings Drawer */
.dsh-wx-drawer-body .dsh-matrix-studio-page[data-page="sources"] {
  padding-top: 0; gap: 12px; min-width: 0;
}
.dsh-wx-drawer-body .dsh-matrix-studio-page[data-page="sources"] .dsh-matrix-studio-page-tools {
  flex-direction: column; align-items: stretch; gap: 8px;
}
.dsh-wx-drawer-body .dsh-matrix-studio-page[data-page="sources"] .dsh-matrix-studio-lead {
  margin: 0 0 4px; font-size: 13px; line-height: 1.5; color: #1b302d; max-width: none;
}
.dsh-wx-drawer-body .dsh-matrix-studio-page[data-page="sources"] .dsh-matrix-studio-hint {
  margin: 0; font-size: 12px; line-height: 1.5; color: #586d68; max-width: none;
}
.dsh-wx-drawer-body .dsh-matrix-studio-page[data-page="sources"] .dsh-matrix-studio-page-tools-actions {
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
}
.dsh-wx-drawer-body .dsh-matrix-studio-page[data-page="sources"] .dsh-matrix-studio-page-tools-actions > button:not(.dsh-wx-ai-guide-btn) {
  font-size: 12.5px; padding: 5px 12px;
  border: 1px solid #d2dfd8; border-radius: 8px; background: #f8fbf9; color: #1b302d;
}
.dsh-wx-drawer-body .dsh-matrix-studio-page[data-page="sources"] .dsh-matrix-studio-page-tools-actions > button:not(.dsh-wx-ai-guide-btn):hover {
  background: #eaf3ee; border-color: #b4cec0;
}
.dsh-wx-drawer-body .dsh-matrix-studio-page[data-page="sources"] .dsh-matrix-studio-card {
  padding: 12px 14px; border: 1px solid #dce5e0; border-radius: 12px;
  background: #fff; box-shadow: none; display: flex; flex-direction: column; gap: 2px;
}
.dsh-wx-drawer-body .dsh-matrix-studio-page[data-page="sources"] .dsh-matrix-studio-card h3 {
  margin: 0 0 6px; font-size: 13.5px; font-weight: 650; color: #1b302d;
}
.dsh-matrix-studio .dsh-wx-drawer-body .dsh-matrix-studio-tool-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 5px 10px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px dashed #e1ebe6;
}
.dsh-matrix-studio .dsh-wx-drawer-body .dsh-matrix-studio-tool-row:last-child {
  border-bottom: 0; padding-bottom: 2px;
}
.dsh-matrix-studio .dsh-wx-drawer-body .dsh-matrix-studio-page[data-page="sources"] select {
  width: 100%; border: 1px solid #dce5e0; border-radius: 8px;
  padding: 6px 9px; font-size: 12.5px; color: #1b302d; background: #fff; box-sizing: border-box;
}
.dsh-wx-drawer-body .dsh-matrix-studio-tool-name {
  grid-column: 1; grid-row: 1;
  font-size: 13px; font-weight: 620; color: #1b302d; min-width: 0;
}
.dsh-wx-drawer-body .dsh-matrix-studio-tool-detail {
  grid-column: 1 / -1; grid-row: 2;
  font-size: 12px; line-height: 1.55; color: #586d68;
  padding-left: 14px; white-space: normal; word-break: break-word;
}
.dsh-wx-drawer-body .dsh-matrix-studio-tool-action {
  grid-column: 1 / -1; grid-row: 3; justify-self: start; width: 100%;
  padding-left: 14px; box-sizing: border-box;
}
.dsh-wx-drawer-body .dsh-matrix-studio-tool-action:has(.dsh-matrix-studio-chip) {
  grid-column: 2; grid-row: 1; justify-self: end; width: auto; padding-left: 0;
}
.dsh-wx-drawer-body .dsh-matrix-studio-tool-buttons {
  display: flex; flex-wrap: wrap; gap: 6px; justify-content: flex-start;
}
.dsh-wx-drawer-body .dsh-matrix-studio-tool-buttons .dsh-matrix-studio-hint {
  display: block; font-size: 11.5px; line-height: 1.45; color: #6c7f79;
  background: #f5f9f6; border: 1px solid #e4ede8; border-radius: 7px; padding: 5px 8px;
}
.dsh-wx-drawer-body .dsh-matrix-studio-tool-buttons button:not(.dsh-wx-ai-guide-btn) {
  padding: 4px 10px; font-size: 12px; border: 1px solid #cde0d6;
  border-radius: 7px; background: #f2faf5; color: #11654f;
}
.dsh-wx-drawer-body .dsh-matrix-studio-tool-buttons button:not(.dsh-wx-ai-guide-btn):hover {
  background: #e1f3ea;
}
.dsh-matrix-studio button.dsh-wx-ai-guide-btn,
.dsh-matrix-studio .dsh-wx-drawer-body button.dsh-wx-ai-guide-btn {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 5px 11px; font-size: 12px; font-weight: 600;
  border: 1px solid #11654f; border-radius: 8px;
  background: #11654f; color: #fff; cursor: pointer;
}
.dsh-matrix-studio button.dsh-wx-ai-guide-btn:hover:not(:disabled),
.dsh-matrix-studio .dsh-wx-drawer-body button.dsh-wx-ai-guide-btn:hover:not(:disabled) {
  background: #0d5240; border-color: #0d5240; color: #fff;
}
.dsh-matrix-studio button.dsh-wx-ai-guide-btn:disabled,
.dsh-matrix-studio .dsh-wx-drawer-body button.dsh-wx-ai-guide-btn:disabled {
  opacity: 0.6; cursor: not-allowed;
}
.dsh-wx-drawer-body .dsh-matrix-studio-chip[data-tone="ok"] {
  font-size: 11.5px; padding: 2px 8px; background: #e7f8ef;
  color: #058a43; border-color: #b7ebd0; white-space: nowrap;
}
.dsh-wx-modal {
  width: min(480px, 100%); background: #fff; border-radius: 14px;
  border: 1px solid #dce5e0; box-shadow: 0 20px 50px rgba(10,35,28,0.22); overflow: hidden;
  max-height: 90vh; display: flex; flex-direction: column;
}
.dsh-wx-modal-foot {
  padding: 12px 18px; border-top: 1px solid #dce5e0;
  display: flex; justify-content: flex-end; gap: 8px; background: #fafcfa;
}

/* Redesigned Push-to-Draft Modal (spacious 2-column layout: Title, Digest, Body | Cover) */
.dsh-wx-push-modal {
  width: min(740px, 94vw);
  max-height: min(86vh, 660px);
  border-radius: 16px;
  border: 1px solid #d5e2db;
  box-shadow: 0 24px 64px rgba(12, 34, 27, 0.24), 0 4px 16px rgba(12, 34, 27, 0.08);
}
.dsh-wx-push-head {
  flex: none;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  padding: 15px 20px; border-bottom: 1px solid #e6eee9; background: #ffffff;
}
.dsh-wx-push-head-left {
  display: flex; align-items: center; gap: 10px; min-width: 0; flex-wrap: wrap;
}
.dsh-wx-push-title {
  margin: 0; font-size: 15.5px; font-weight: 680; color: #162925; letter-spacing: -0.01em;
}
.dsh-wx-push-acct-pill {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 3px 10px; border-radius: 999px; font-size: 12px; line-height: 1.3;
  background: #f2f7f4; border: 1px solid #d9e7df; color: #2b443e; max-width: 100%;
}
.dsh-wx-push-acct-pill i {
  width: 6px; height: 6px; border-radius: 50%; flex: none; background: #07c160;
}
.dsh-wx-push-acct-pill em {
  font-style: normal; font-size: 11px; color: #058a43; font-weight: 600;
  padding-left: 4px; border-left: 1px solid #d0e2d8; white-space: nowrap;
}
.dsh-wx-push-acct-pill.warn { background: #fff8ee; border-color: #eed6b5; }
.dsh-wx-push-acct-pill.warn i { background: #d98218; }
.dsh-wx-push-acct-pill.warn em { color: #8a4b12; border-left-color: #ebd2b0; }
.dsh-wx-push-acct-pill.danger { background: #fdf1ef; border-color: #efc5bf; }
.dsh-wx-push-acct-pill.danger i { background: #c54031; }
.dsh-wx-push-acct-pill.danger em { color: #a63d2f; border-left-color: #ecc0b9; }
.dsh-matrix-studio button.dsh-wx-push-close {
  width: 30px; height: 30px; padding: 0; border-radius: 8px; flex: none;
  border: 1px solid transparent; background: transparent; color: #5f736d; font-size: 14px;
}
.dsh-matrix-studio button.dsh-wx-push-close:hover {
  background: #edf3ef; color: #162925;
}
.dsh-wx-push-body {
  flex: 1; min-height: 0; overflow-y: auto;
  padding: 18px 20px; background: #fbfdfb;
  display: flex; flex-direction: column; gap: 14px;
}
.dsh-wx-push-alert {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  padding: 10px 14px; border-radius: 10px; font-size: 12.5px;
}
.dsh-wx-push-alert.warn { background: #fff7eb; border: 1px solid #efd6b3; color: #7a4310; }
.dsh-wx-push-alert.danger { background: #fcf0ee; border: 1px solid #eec3bc; color: #9c3426; }
.dsh-wx-push-alert-text {
  display: flex; flex-direction: column; gap: 2px; min-width: 0;
}
.dsh-wx-push-alert-text strong { font-weight: 620; font-size: 12.5px; }
.dsh-wx-push-alert-text span { font-size: 11.5px; line-height: 1.45; opacity: 0.9; }
.dsh-wx-push-alert-actions {
  display: flex; flex-direction: column; gap: 6px; flex: none; align-items: stretch;
}
.dsh-wx-push-inline-btn,
.dsh-matrix-studio button.dsh-wx-push-inline-btn,
.dsh-matrix-studio a.dsh-wx-push-inline-btn {
  display: inline-flex; align-items: center; justify-content: center;
  flex: none; white-space: nowrap; padding: 5px 12px; border-radius: 8px;
  font-size: 12px; font-weight: 600; background: #ffffff; color: #1b302d;
  border: 1px solid #d5c7b2; text-decoration: none; cursor: pointer;
}
.dsh-wx-push-inline-btn:hover,
.dsh-matrix-studio button.dsh-wx-push-inline-btn:hover,
.dsh-matrix-studio a.dsh-wx-push-inline-btn:hover { background: #fffdf9; border-color: #bfa889; }
.dsh-wx-push-inline-btn.primary,
.dsh-matrix-studio button.dsh-wx-push-inline-btn.primary,
.dsh-matrix-studio a.dsh-wx-push-inline-btn.primary {
  background: #11654f; border-color: #11654f; color: #ffffff;
}
.dsh-wx-push-inline-btn.primary:hover,
.dsh-matrix-studio button.dsh-wx-push-inline-btn.primary:hover,
.dsh-matrix-studio a.dsh-wx-push-inline-btn.primary:hover {
  background: #0d5240; border-color: #0d5240; color: #ffffff;
}

.dsh-wx-push-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.24fr) minmax(248px, 0.92fr);
  gap: 18px;
  align-items: start;
}
.dsh-wx-push-col-main {
  display: flex; flex-direction: column; gap: 14px; min-width: 0;
}
.dsh-wx-push-col-cover { min-width: 0; }
.dsh-wx-push-block {
  display: flex; flex-direction: column; gap: 6px;
}
.dsh-wx-push-block-head {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
}
.dsh-wx-push-block-head label,
.dsh-wx-push-label {
  font-size: 12.5px; font-weight: 620; color: #243b36; margin: 0;
}
.dsh-wx-push-head-tools {
  display: flex; align-items: center; gap: 8px; flex: none;
}
.dsh-wx-push-count {
  font-size: 11.5px; color: #6a7d77; font-variant-numeric: tabular-nums; white-space: nowrap;
}
.dsh-wx-push-count.warn { color: #9c5313; font-weight: 600; }
.dsh-wx-push-link-btn,
.dsh-matrix-studio button.dsh-wx-push-link-btn,
.dsh-matrix-studio label.dsh-wx-push-link-btn {
  display: inline-flex; align-items: center; justify-content: center;
  padding: 2px 9px; border-radius: 999px; font-size: 11.5px; font-weight: 600; line-height: 1.4;
  white-space: nowrap; flex: none; cursor: pointer; margin: 0;
  color: #11654f; background: #eaf6f0; border: 1px solid #cae5d7;
}
.dsh-wx-push-link-btn:hover,
.dsh-matrix-studio button.dsh-wx-push-link-btn:hover,
.dsh-matrix-studio label.dsh-wx-push-link-btn:hover {
  background: #dbf0e5; border-color: #a9d6bf;
}
.dsh-matrix-studio button.dsh-wx-push-link-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.dsh-matrix-studio input.dsh-wx-push-input:not(.ms-doc-chat-native *) {
  width: 100%; padding: 8px 11px; border-radius: 9px;
  border: 1px solid #d5e2db; background: #ffffff; color: #162925;
  font-family: inherit; font-size: 13.5px; font-weight: 600; line-height: 1.4;
  box-sizing: border-box;
}
.dsh-matrix-studio input.dsh-wx-push-input:not(.ms-doc-chat-native *):focus {
  outline: none; border-color: #11654f; box-shadow: 0 0 0 3px rgba(17, 101, 79, 0.12);
}
.dsh-matrix-studio textarea.dsh-wx-push-textarea:not(.ms-doc-chat-native *) {
  width: 100%; min-height: 76px; padding: 8px 11px; border-radius: 9px;
  border: 1px solid #d5e2db; background: #ffffff; color: #263a35;
  font-family: inherit; font-size: 13px; line-height: 1.62; resize: vertical;
  box-sizing: border-box;
}
.dsh-matrix-studio textarea.dsh-wx-push-textarea:not(.ms-doc-chat-native *):focus {
  outline: none; border-color: #11654f; box-shadow: 0 0 0 3px rgba(17, 101, 79, 0.12);
}
.dsh-wx-push-subhint { font-size: 11.5px; color: #6a7d77; }
.dsh-wx-push-subhint.warn { color: #8a4b12; }

.dsh-wx-push-body-card {
  padding: 11px 13px; border-radius: 10px;
  background: #ffffff; border: 1px solid #e1ebe6;
  display: flex; flex-direction: column; gap: 6px;
}
.dsh-wx-push-body-card-head {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
}
.dsh-wx-push-body-meta {
  display: flex; align-items: baseline; gap: 8px; font-size: 12.5px; color: #243b36;
}
.dsh-wx-push-body-meta span { font-size: 11.5px; color: #6a7d77; }
.dsh-wx-push-badge {
  display: inline-flex; align-items: center; padding: 2px 8px; border-radius: 999px;
  font-size: 11px; font-weight: 600; white-space: nowrap;
}
.dsh-wx-push-badge.ok { background: #e7f8ef; color: #058a43; }
.dsh-wx-push-badge.warn { background: #fff4e5; color: #8a4b12; }
.dsh-wx-push-badge.danger { background: #fcede9; color: #a63d2f; }
.dsh-matrix-studio button.dsh-wx-push-fix-btn {
  padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600;
  white-space: nowrap; color: #a63d2f; background: #fff; border: 1px solid #e8b8b0;
}
.dsh-matrix-studio button.dsh-wx-push-fix-btn:hover { background: #f9ecea; }
.dsh-wx-push-body-excerpt {
  margin: 0; font-size: 12px; line-height: 1.55; color: #60746e;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.dsh-wx-push-tietu-title {
  margin: 0; font-size: 14px; font-weight: 620; color: #162925;
}

.dsh-wx-push-cover-card {
  padding: 12px 13px; border-radius: 12px;
  background: #ffffff; border: 1px solid #e1ebe6;
  display: flex; flex-direction: column; gap: 10px;
}
.dsh-wx-push-cover-stack {
  display: flex; flex-direction: column; gap: 10px;
}
.dsh-wx-push-preview-item {
  display: flex; flex-direction: column; gap: 5px;
}
.dsh-wx-push-thumb {
  overflow: hidden; border-radius: 8px; border: 1px solid #dce6e0; background: #eef4f0;
}
.dsh-wx-push-thumb.wide { width: 100%; aspect-ratio: 2.35 / 1; }
.dsh-wx-push-thumb.square { width: 62px; height: 62px; flex: none; border-radius: 7px; }
.dsh-wx-push-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.dsh-wx-push-cover-stack[data-stacked-cover="true"] .dsh-wx-push-thumb.wide img { object-position: center top; }
.dsh-wx-push-cover-stack[data-stacked-cover="true"] .dsh-wx-push-thumb.square img { object-position: center bottom; }
.dsh-wx-push-caption {
  font-size: 11px; color: #6e817b; line-height: 1.3;
}
.dsh-wx-push-forward-card {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 8px 10px; border-radius: 9px; background: #f7faf8; border: 1px solid #e4ede8;
}
.dsh-wx-push-forward-info {
  display: flex; flex-direction: column; gap: 4px; min-width: 0; flex: 1;
}
.dsh-wx-push-forward-title {
  font-size: 12px; font-weight: 600; color: #1c312d; line-height: 1.35;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.dsh-wx-push-cover-empty {
  padding: 20px 14px; border-radius: 9px; border: 1.5px dashed #d3e1d9; background: #fafcfa;
  text-align: center; display: flex; flex-direction: column; gap: 5px;
}
.dsh-wx-push-cover-empty strong { font-size: 12.5px; color: #36504a; }
.dsh-wx-push-cover-empty span { font-size: 11.5px; line-height: 1.5; color: #758983; }

.dsh-wx-push-result {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 10px 13px; border-radius: 10px; font-size: 12.5px;
}
.dsh-wx-push-result.ok { background: #e7f8ef; border: 1px solid #a9e5c5; color: #0b6938; }
.dsh-wx-push-result.warn { background: #fff7eb; border: 1px solid #efd6b3; color: #8a4b12; }
.dsh-wx-push-result.danger { background: #fcf0ee; border: 1px solid #eec3bc; color: #a63d2f; }

.dsh-wx-push-foot {
  justify-content: space-between; align-items: center; gap: 12px;
  padding: 12px 20px; background: #ffffff; border-top: 1px solid #e6eee9;
}
.dsh-wx-push-foot-note {
  font-size: 11.5px; color: #788a84; line-height: 1.4;
}
.dsh-wx-push-foot-actions {
  display: flex; align-items: center; gap: 8px; flex: none;
}
.dsh-wx-push-foot-actions button { white-space: nowrap; }
@media (max-width: 660px) {
  .dsh-wx-push-grid { grid-template-columns: minmax(0, 1fr); }
  .dsh-wx-push-foot { flex-direction: column; align-items: stretch; }
  .dsh-wx-push-foot-actions { justify-content: flex-end; }
}
.dsh-wx-field { margin-bottom: 12px; }
.dsh-wx-field label { display: block; font-size: 12px; font-weight: 600; color: #586d68; margin-bottom: 4px; }
.dsh-wx-field input[type="text"],
.dsh-wx-field input[type="password"],
.dsh-wx-field select,
.dsh-wx-field textarea {
  width: 100%; border: 1px solid #dce5e0; border-radius: 8px;
  padding: 7px 10px; font: 13px/1.4 inherit; color: #1b302d; box-sizing: border-box;
}
.dsh-wx-toggle {
  display: flex; align-items: center; justify-content: space-between;
  padding: 8px 0; border-bottom: 1px solid #eef3f0; font-size: 13px;
}
.dsh-wx-check-row {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 8px 10px; border-radius: 8px; background: #f7fbf9; margin-bottom: 8px;
  border: 1px solid #e1efe7;
}
.dsh-wx-check-row.warn { background: #fff5e8; border-color: #ecd3b4; }
.dsh-wx-check-row.danger { background: #f9ecea; border-color: #ebbfb9; }
.dsh-wx-ip-box {
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
  padding: 6px 10px; border-radius: 8px;
  background: rgba(255, 255, 255, 0.85); border: 1px solid #e6cb9f;
}
.dsh-wx-ip-label { font-size: 12px; color: #6e4a18; font-weight: 550; }
.dsh-wx-ip-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 13px; font-weight: 700; color: #162925;
  padding: 2px 8px; border-radius: 6px; background: #fff3dd; border: 1px solid #e5c38b;
  user-select: all;
}
.dsh-wx-ip-missing { font-size: 11.5px; color: #8a561a; }

/* XHS Placeholder */
.dsh-wx-xhs-placeholder {
  flex: 1; display: grid; place-items: center; padding: 48px 24px; text-align: center;
  background: linear-gradient(180deg, #ffffff 0%, #fff8f9 100%);
}
.dsh-wx-xhs-badge {
  width: 56px; height: 56px; border-radius: 16px; margin: 0 auto 14px;
  background: #ffecef; color: #ff2442; display: grid; place-items: center;
  font-size: 18px; font-weight: 700;
}
`;
//# sourceMappingURL=styles-wx.js.map