/**
 * Scoped stylesheet for the redesigned WeChat creation system (V2.1):
 * account switcher pill, 4-tab settings drawer, per-account works library,
 * article mobile reading studio, 1:1 official tietu editor, preflight push modal,
 * and Xiaohongshu placeholder.
 */
export const wxStyles = `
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
.dsh-wx-acct-pill {
  display: inline-flex; align-items: center; gap: 7px;
  padding: 4px 10px 4px 6px; border-radius: 999px;
  border: 1px solid #dce5e0; background: #f8fbf9;
  cursor: pointer; font: 550 12.5px/1.2 inherit; color: #1b302d;
}
.dsh-wx-acct-pill:hover { border-color: #aac9ba; background: #e1f3ea; }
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

.dsh-wx-btn {
  display: inline-flex; align-items: center; gap: 5px;
  border: 1px solid #dce5e0; background: #fff; color: #1b302d;
  padding: 6px 11px; border-radius: 8px; cursor: pointer;
  font: 550 12.5px/1.2 inherit;
}
.dsh-wx-btn:hover { background: #eaf0ec; }
.dsh-wx-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.dsh-wx-btn.primary { background: #11654f; color: #fff; border-color: #11654f; }
.dsh-wx-btn.primary:hover { background: #0d5240; }
.dsh-wx-btn.push { background: #07c160; color: #fff; border-color: #07c160; }
.dsh-wx-btn.push:hover { background: #06ad56; }
.dsh-wx-btn.danger { color: #a63d2f; border-color: #ebbfb9; background: #fff; }
.dsh-wx-btn.danger:hover { background: #f9ecea; }

.dsh-wx-tag {
  display: inline-flex; align-items: center; gap: 4px;
  font-size: 11.5px; font-weight: 550; padding: 2px 9px; border-radius: 999px;
  border: 1px solid #dce5e0; background: #fff; color: #586d68;
}
.dsh-wx-tag.ok { background: #e7f8ef; color: #058a43; border-color: #b7ebd0; }
.dsh-wx-tag.accent { background: #e1f3ea; color: #11654f; border-color: #bcdcc9; }
.dsh-wx-tag.warn { background: #fff5e8; color: #8a4b12; border-color: #ecd3b4; }
.dsh-wx-tag.danger { background: #f9ecea; color: #a63d2f; border-color: #ebbfb9; }

/* Works Library */
.dsh-wx-lib { padding: 18px 20px; flex: 1; background: #fafcfa; overflow-y: auto; }
.dsh-wx-lib-toolbar {
  display: flex; align-items: center; justify-content: space-between;
  gap: 10px; flex-wrap: wrap; margin-bottom: 14px;
}
.dsh-wx-seg { display: inline-flex; background: #eaf0ec; padding: 3px; border-radius: 9px; gap: 2px; }
.dsh-wx-seg button {
  border: 0; background: transparent; cursor: pointer;
  padding: 5px 10px; border-radius: 7px; font: 550 12px/1.2 inherit; color: #586d68;
}
.dsh-wx-seg button[aria-pressed="true"] {
  background: #fff; color: #1b302d; box-shadow: 0 1px 3px rgba(0,0,0,0.08);
}
.dsh-wx-search {
  border: 1px solid #dce5e0; border-radius: 8px; padding: 6px 10px;
  font: 12.5px/1.3 inherit; background: #fff; color: #1b302d; width: 220px; outline: none;
}
.dsh-wx-search:focus { border-color: #11654f; }
.dsh-wx-lib-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px;
}
.dsh-wx-card {
  background: #fff; border: 1px solid #dce5e0; border-radius: 12px;
  overflow: hidden; display: flex; flex-direction: column;
  transition: transform 0.14s, border-color 0.14s, box-shadow 0.14s;
}
.dsh-wx-card:hover { border-color: #11654f; box-shadow: 0 8px 22px rgba(17,101,79,0.09); }
.dsh-wx-card-thumb {
  height: 112px; padding: 12px; position: relative; cursor: pointer;
  display: flex; flex-direction: column; justify-content: flex-end;
  background: linear-gradient(135deg, #105c47 0%, #1d8a68 100%); color: #fff;
}
.dsh-wx-card-thumb.tietu {
  height: 136px; background: linear-gradient(155deg, #edf7f1 0%, #d8efe2 100%); color: #1b302d;
}
.dsh-wx-card-thumb img {
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
}
.dsh-wx-card-thumb-badge {
  position: absolute; top: 8px; left: 8px; z-index: 2;
  font-size: 10.5px; font-weight: 600; padding: 2px 8px; border-radius: 999px;
  background: rgba(17, 45, 36, 0.72); color: #fff;
}
.dsh-wx-card-body { padding: 12px 13px; flex: 1; display: flex; flex-direction: column; gap: 7px; cursor: pointer; }
.dsh-wx-card-title { font-size: 13.5px; font-weight: 650; line-height: 1.4; color: #1b302d; margin: 0; }
.dsh-wx-card-meta { font-size: 11.5px; color: #586d68; display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.dsh-wx-card-foot {
  display: flex; align-items: center; justify-content: space-between;
  padding: 8px 12px; border-top: 1px solid #eef3f0; background: #fbfdfb; gap: 6px;
}
.dsh-wx-card-foot button {
  border: 0; background: transparent; cursor: pointer; font-size: 11.5px;
  color: #586d68; padding: 3px 6px; border-radius: 5px;
}
.dsh-wx-card-foot button:hover { background: #eaf0ec; color: #1b302d; }
.dsh-wx-card-foot button.go { color: #11654f; font-weight: 650; }
.dsh-wx-empty {
  background: #fff; border: 1px dashed #c8d8d0; border-radius: 14px;
  padding: 36px 24px; text-align: center; color: #586d68;
}

/* Pipeline Bar & Split Studio */
.dsh-wx-pipeline {
  display: flex; align-items: center; justify-content: space-between;
  padding: 7px 16px; background: #f8fbf9; border-bottom: 1px solid #dce5e0;
  gap: 8px; overflow-x: auto; font-size: 12px;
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
  padding: 9px 12px; border-bottom: 1px solid #dce5e0;
  display: flex; align-items: center; justify-content: space-between;
  font-size: 12px; font-weight: 620; color: #586d68;
}
.dsh-wx-chat-slot { flex: 1; min-height: 0; overflow: auto; display: flex; flex-direction: column; }
.dsh-wx-quick-pills { padding: 7px 10px 4px; display: flex; gap: 5px; flex-wrap: wrap; border-top: 1px solid #edf2ef; }
.dsh-wx-quick-pill {
  font-size: 11px; padding: 3px 8px; border-radius: 999px;
  border: 1px solid #dce5e0; background: #fff; color: #586d68; cursor: pointer;
}
.dsh-wx-quick-pill:hover { border-color: #11654f; color: #11654f; background: #e1f3ea; }
.dsh-wx-quote-chip {
  margin: 6px 10px 4px; padding: 5px 9px; border-radius: 7px;
  background: #e1f3ea; color: #11654f; font-size: 11.5px;
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
}
.dsh-wx-quote-chip button { border: 0; background: transparent; cursor: pointer; color: #11654f; font-weight: 700; }

.dsh-wx-canvas-col { display: flex; flex-direction: column; min-width: 0; min-height: 0; background: #f4f7f5; }
.dsh-wx-canvas-bar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 8px 14px; background: #fff; border-bottom: 1px solid #dce5e0;
  gap: 8px; flex-wrap: wrap; font-size: 12px;
}
.dsh-wx-theme-btn {
  padding: 3px 9px; border-radius: 999px; border: 1px solid #dce5e0;
  background: #fff; cursor: pointer; font-size: 11.5px; color: #586d68;
}
.dsh-wx-theme-btn[aria-pressed="true"] {
  border-color: #11654f; background: #e1f3ea; color: #11654f; font-weight: 600;
}

/* Article Phone Canvas */
.dsh-wx-article-stage { flex: 1; padding: 18px 20px; overflow-y: auto; display: flex; justify-content: center; }
.dsh-wx-phone {
  width: 100%; max-width: 440px; background: #fff; border: 1px solid #dce5e0;
  border-radius: 16px; box-shadow: 0 8px 24px rgba(17,45,36,0.06);
  overflow: hidden; align-self: start;
}
.dsh-wx-cover {
  min-height: 142px; position: relative; padding: 16px 20px;
  display: flex; flex-direction: column; justify-content: flex-end;
  background: linear-gradient(135deg, #0f5a46 0%, #1d8a68 65%, #6bc49c 100%);
  color: #fff; background-size: cover; background-position: center;
}
.dsh-wx-cover-upload {
  position: absolute; top: 10px; right: 10px; z-index: 2;
  font-size: 11px; background: rgba(0,0,0,0.45); color: #fff;
  padding: 4px 10px; border-radius: 999px; cursor: pointer; border: 0;
}
.dsh-wx-article-title-input {
  width: 100%; border: 0; outline: none; background: transparent;
  color: #fff; font: 700 18px/1.35 inherit; text-shadow: 0 1px 4px rgba(0,0,0,0.35);
}
.dsh-wx-article-title-input::placeholder { color: rgba(255,255,255,0.75); }
.dsh-wx-article-body {
  padding: 18px 20px 24px; min-height: 260px; outline: none;
}

/* Tietu Official 1:1 Layout */
.dsh-wx-tietu-stage {
  flex: 1; padding: 16px 18px; overflow-y: auto;
  display: grid; grid-template-columns: minmax(0, 1fr) 232px; gap: 16px; align-items: start;
}
.dsh-wx-tietu-editor {
  background: #fff; border: 1px solid #dce5e0; border-radius: 14px;
  padding: 20px 22px; box-shadow: 0 4px 16px rgba(17,45,36,0.04);
}
.dsh-wx-img-strip {
  display: flex; gap: 10px; overflow-x: auto; padding-bottom: 10px; margin-bottom: 14px;
}
.dsh-wx-img-slot {
  width: 96px; aspect-ratio: 3 / 4; flex-shrink: 0; border-radius: 8px;
  position: relative; cursor: pointer; overflow: hidden;
  border: 2px solid transparent; background: #edf7f1;
  box-shadow: 0 2px 6px rgba(0,0,0,0.05); display: flex; flex-direction: column;
}
.dsh-wx-img-slot[data-selected="true"] { border-color: #07c160; box-shadow: 0 4px 12px rgba(7,193,96,0.22); }
.dsh-wx-img-slot img { width: 100%; height: 100%; object-fit: cover; display: block; }
.dsh-wx-img-add {
  width: 96px; aspect-ratio: 3 / 4; flex-shrink: 0; border-radius: 8px;
  border: 1.5px dashed #cfd9d4; background: #fafcfb; color: #8c9c95;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 4px; cursor: pointer; font-size: 11px; text-align: center; padding: 8px;
}
.dsh-wx-img-add:hover { border-color: #07c160; color: #11654f; background: #f2fbf6; }
.dsh-wx-tietu-title-row {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 6px 0 10px; border-bottom: 1px solid #f0f3f1;
}
.dsh-wx-tietu-title {
  flex: 1; border: 0; outline: none; font: 600 18px/1.4 inherit; color: #1b302d; background: transparent;
}
.dsh-wx-tietu-desc {
  width: 100%; border: 0; outline: none; resize: vertical; min-height: 120px;
  padding: 12px 0; font: 14px/1.75 inherit; color: #2b3d37; background: transparent;
}
.dsh-wx-topic-bar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 6px 0 14px; border-bottom: 1px solid #ecefef; margin-bottom: 14px;
  font-size: 11.5px; color: #586d68; flex-wrap: wrap; gap: 6px;
}
.dsh-wx-topic-chip {
  border: 1px solid #d5e5dc; background: #f5fbf7; color: #11654f;
  border-radius: 999px; padding: 2px 8px; font-size: 11px; cursor: pointer;
}
.dsh-wx-native-settings {
  border: 1px solid #e6ece8; border-radius: 10px; overflow: hidden; background: #fff;
}
.dsh-wx-native-row {
  display: flex; align-items: center; justify-content: space-between;
  padding: 11px 14px; border-bottom: 1px solid #f0f3f1; font-size: 13px; gap: 10px;
}
.dsh-wx-native-row:last-child { border-bottom: 0; }
.dsh-wx-native-row input[type="text"] {
  border: 0; outline: none; text-align: right; color: #586d68; font: 12.5px inherit; flex: 1;
}

/* Mini phone preview */
.dsh-wx-mini-phone {
  background: #fff; border: 1px solid #dce5e0; border-radius: 16px;
  padding: 10px; box-shadow: 0 6px 18px rgba(20,50,40,0.06);
}
.dsh-wx-mini-screen {
  aspect-ratio: 3 / 4; border-radius: 10px; overflow: hidden; margin-bottom: 8px;
  background: #eef7f2;
}
.dsh-wx-mini-dots { display: flex; justify-content: center; gap: 4px; margin-bottom: 8px; }
.dsh-wx-mini-dots span { width: 5px; height: 5px; border-radius: 50%; background: #d0ddd6; }
.dsh-wx-mini-dots span[data-on="true"] { background: #07c160; width: 12px; border-radius: 3px; }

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
  width: min(440px, 94vw); height: 100%; background: #fff;
  border-left: 1px solid #dce5e0; box-shadow: -12px 0 36px rgba(15, 40, 32, 0.14);
  display: flex; flex-direction: column;
}
.dsh-wx-drawer-head, .dsh-wx-modal-head {
  padding: 14px 16px; border-bottom: 1px solid #dce5e0;
  display: flex; align-items: center; justify-content: space-between; font-weight: 650;
}
.dsh-wx-drawer-tabs {
  display: flex; gap: 4px; padding: 8px 14px; border-bottom: 1px solid #dce5e0;
  background: #f8fbf9; overflow-x: auto;
}
.dsh-wx-drawer-tabs button {
  border: 0; background: transparent; cursor: pointer; padding: 5px 9px;
  border-radius: 7px; font: 550 12px/1.2 inherit; color: #586d68; white-space: nowrap;
}
.dsh-wx-drawer-tabs button[aria-selected="true"] { background: #e1f3ea; color: #11654f; }
.dsh-wx-drawer-body, .dsh-wx-modal-body { padding: 16px; overflow-y: auto; flex: 1; font-size: 13px; }
.dsh-wx-modal {
  width: min(480px, 100%); background: #fff; border-radius: 14px;
  border: 1px solid #dce5e0; box-shadow: 0 20px 50px rgba(10,35,28,0.22); overflow: hidden;
  max-height: 90vh; display: flex; flex-direction: column;
}
.dsh-wx-modal-foot {
  padding: 12px 18px; border-top: 1px solid #dce5e0;
  display: flex; justify-content: flex-end; gap: 8px; background: #fafcfa;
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