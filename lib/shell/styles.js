/**
 * Studio chrome. Colors come from the host alias tokens so light and dark
 * schemes stay intact. Wide panels put the catalog on the left and the
 * workspace on the right; narrow panels turn the catalog into a strip above.
 */
import { createWorkspaceCss } from './styles-create.js';
import { wxStyles } from './styles-wx.js';
const baseCss = `
.dsh-matrix-studio {
  --ms-accent-soft: color-mix(in srgb, var(--dsw-alias-link) 14%, transparent);
  box-sizing: border-box;
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  align-items: stretch;
  gap: 0.8rem;
  min-width: 0;
  min-height: 0;
  height: 100%;
  overflow: auto;
  padding: 0.85rem 1rem 1rem;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-size: var(--dsh-content-font-size, 13px);
  line-height: 1.5;
}
.dsh-matrix-studio *,
.dsh-matrix-studio *::before,
.dsh-matrix-studio *::after {
  box-sizing: border-box;
}
[data-platform='darwin'] .dsh-matrix-studio-main {
  padding-top: var(--dsh-frame-top-clearance, 0px);
}
.dsh-matrix-studio[data-layout="split"] {
  overflow: hidden;
}
.dsh-matrix-studio button:not(.ms-doc-chat-native *) {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  margin: 0;
  padding: 0.35rem 0.7rem;
  font: inherit;
  line-height: 1.3;
  color: inherit;
  background: transparent;
  border: 0;
  border-radius: var(--dsw-radius-sm, 8px);
  cursor: pointer;
  transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
}
.dsh-matrix-studio button:not(.ms-doc-chat-native *):hover {
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-matrix-studio button:not(.ms-doc-chat-native *):focus-visible,
.dsh-matrix-studio input:not(.ms-doc-chat-native *):focus-visible,
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *):focus-visible {
  outline: 2px solid var(--dsw-alias-link);
  outline-offset: 2px;
}
.dsh-matrix-studio-glyph {
  display: block;
  flex: none;
}
.dsh-matrix-studio-shell {
  display: flex;
  flex: 1 1 auto;
  gap: 0.75rem;
  min-width: 0;
  min-height: 0;
}
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-shell {
  flex-direction: row;
  align-items: stretch;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-shell {
  flex-direction: column;
}
.dsh-matrix-studio-catalog {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  min-width: 0;
  min-height: 0;
  padding: 0.85rem 0.6rem 0.9rem;
  border-radius: var(--dsw-radius-lg, 16px);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 5.5%, var(--dsw-alias-bg-base));
  box-shadow: inset 0 0 0 0.5px var(--dsw-alias-border-l2);
}
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-catalog {
  flex: 0 0 12.5rem;
  width: 12.5rem;
  overflow: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--dsw-alias-scrollbar-bg-l1) transparent;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-catalog {
  flex: none;
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 0.6rem;
  padding: 0.6rem 0.7rem;
}
.dsh-matrix-studio-brand {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0 0.35rem 0.2rem;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-brand {
  padding: 0 0.35rem 0 0;
}
.dsh-matrix-studio-logo {
  display: grid;
  place-items: center;
  width: 1.85rem;
  height: 1.85rem;
  border-radius: 0.6rem;
  color: var(--dsw-alias-label-on-color);
  background: var(--dsw-alias-button-info-fill);
  box-shadow: 0 1px 0 color-mix(in srgb, white 24%, transparent) inset;
}
.dsh-matrix-studio-tree,
.dsh-matrix-studio-tree ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
.dsh-matrix-studio-tree {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  min-width: 0;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-tree,
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-tree > li {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.15rem;
}
.dsh-matrix-studio-tree ul {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  margin: 0.1rem 0 0.25rem;
  padding-left: 0;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-tree ul,
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-tree ul ul {
  flex-direction: row;
  flex-wrap: wrap;
  margin: 0;
  padding-left: 0;
}
/* One row per tree node: the disclosure triangle, then the label button. */
.dsh-matrix-studio-row {
  display: flex;
  align-items: center;
  gap: 0.2rem;
  min-width: 0;
}
/* Indentation comes from the level, so every domain sits at the same left edge. */
.dsh-matrix-studio-row[data-level="2"] {
  padding-left: 0.75rem;
}
.dsh-matrix-studio-row[data-level="3"] {
  padding-left: 1.5rem;
}
/* The narrow strip is a row of names, so the level no longer indents it. */
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-row {
  padding-left: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-caret,
.dsh-matrix-studio-caret-space {
  display: grid;
  place-items: center;
  flex: none;
  box-sizing: border-box;
  width: 1.35rem;
  height: 1.35rem;
  padding: 0;
  border: 0;
  border-radius: 0.25rem;
  background: transparent;
  color: inherit;
}
.dsh-matrix-studio .dsh-matrix-studio-caret:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
}
.dsh-matrix-studio-caret::before {
  content: "";
  width: 0;
  height: 0;
  border-left: 0.32rem solid var(--dsw-alias-label-tertiary);
  border-top: 0.24rem solid transparent;
  border-bottom: 0.24rem solid transparent;
  transition: transform 140ms ease;
}
.dsh-matrix-studio-caret[data-open="true"]::before {
  transform: rotate(90deg);
}
/* The label takes the rest of the row, so every level starts and ends the same.
   justify-content is repeated because the shared button rule centres by default. */
.dsh-matrix-studio .dsh-matrix-studio-row > .dsh-matrix-studio-node {
  flex: 1 1 auto;
  justify-content: flex-start;
  width: auto;
  min-width: 0;
}
.dsh-matrix-studio-node {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 0.4rem;
  flex: 1 1 auto;
  width: 100%;
  min-width: 0;
  min-height: 1.85rem;
  padding: 0.3rem 0.5rem;
  border-radius: var(--dsw-radius-sm, 8px);
  color: var(--dsw-alias-label-secondary);
  text-align: start;
  white-space: nowrap;
}
.dsh-matrix-studio .dsh-matrix-studio-node {
  justify-content: flex-start;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-node {
  flex: none;
  width: auto;
}
.dsh-matrix-studio-node:hover {
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio-node[data-level="1"] {
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio-node[data-level="1"][data-enabled="false"] {
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-node[data-level="2"] {
  font-weight: 500;
}
.dsh-matrix-studio-leaf {
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio-node[data-domain-node="media"] .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-state-done-primary);
}
.dsh-matrix-studio-node[data-domain-node="stock"] .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-state-error-primary);
}
.dsh-matrix-studio-node[data-domain-node="office"] .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-button-info-fill);
}
.dsh-matrix-studio-node[data-domain-node="commerce"] .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-state-warn-primary);
}
.dsh-matrix-studio-node[data-level="2"][data-channel="xhs"] .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-state-error-primary);
}
.dsh-matrix-studio-node[data-level="2"][data-channel="wx"] .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-state-success-primary);
}
.dsh-matrix-studio-node[data-page-tab="config"] .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-state-done-primary);
}
.dsh-matrix-studio-node[data-page-tab="create"] .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-state-success-primary);
}
.dsh-matrix-studio-node[aria-current="true"] {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-layer-3);
  box-shadow:
    0 1px 2px rgba(0, 0, 0, 0.1),
    0 0 0 0.5px var(--dsw-alias-border-l2);
}
.dsh-matrix-studio-leaf[aria-current="true"] {
  color: var(--dsw-alias-label-primary);
  border-radius: 999px;
  box-shadow: 0 0 0 0.5px var(--dsw-alias-border-l2);
}
.dsh-matrix-studio-desk {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: auto;
  padding: 0.65rem 0.9rem 1rem;
  border-radius: var(--dsw-radius-lg, 16px);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-1);
  scrollbar-width: thin;
  scrollbar-color: var(--dsw-alias-scrollbar-bg-l1) transparent;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-desk {
  min-height: 14rem;
}
.dsh-matrix-studio-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem 0.65rem;
  padding-bottom: 0.7rem;
  border-bottom: 0.5px solid var(--dsw-alias-border-l1);
}
.dsh-matrix-studio-account-bar {
  display: flex;
  flex: none;
  align-items: center;
  gap: 0.4rem;
  margin-left: auto;
}
.dsh-matrix-studio-accounts {
  position: relative;
}
.dsh-matrix-studio button.dsh-matrix-studio-account-trigger {
  gap: 0.55rem;
  max-width: 100%;
  padding: 0.18rem 0.18rem 0.18rem 0.7rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
  box-shadow: inset 0 0 0 1px var(--dsw-alias-border-l2);
  white-space: nowrap;
}
.dsh-matrix-studio button.dsh-matrix-studio-account-trigger:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent);
}
.dsh-matrix-studio button.dsh-matrix-studio-account-trigger[aria-expanded="true"] {
  box-shadow: inset 0 0 0 1px var(--dsw-alias-link);
}
.dsh-matrix-studio-account-current {
  display: inline-flex;
  align-items: baseline;
  gap: 0.35rem;
  min-width: 0;
}
.dsh-matrix-studio-account-label {
  font-weight: 600;
}
.dsh-matrix-studio-account-mask {
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
}
.dsh-matrix-studio-account-cue {
  display: inline-flex;
  align-items: center;
  gap: 0.12rem;
  padding: 0.28rem 0.5rem 0.28rem 0.62rem;
  border-radius: 999px;
  color: var(--dsw-alias-label-on-color);
  background: var(--dsw-alias-button-info-fill);
  font-size: 12px;
  font-weight: 650;
  line-height: 1;
}
.dsh-matrix-studio-account-cue .dsh-matrix-studio-glyph {
  transition: transform 140ms ease;
}
.dsh-matrix-studio-account-trigger[aria-expanded="true"] .dsh-matrix-studio-account-cue .dsh-matrix-studio-glyph {
  transform: rotate(180deg);
}
.dsh-matrix-studio button.dsh-matrix-studio-account-add {
  padding: 0.32rem 0.75rem;
  border-radius: 999px;
  white-space: nowrap;
  box-shadow: inset 0 0 0 1px var(--dsw-alias-border-l2);
}
.dsh-matrix-studio-account-menu {
  position: absolute;
  z-index: 2;
  top: calc(100% + 0.25rem);
  right: 0;
  min-width: 12rem;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 0.35rem;
  border-radius: 0.6rem;
  background: var(--dsw-alias-bg-layer-1);
  border: 0.5px solid var(--dsw-alias-border-l1);
}
.dsh-matrix-studio-account-menu button {
  justify-content: flex-start;
  width: 100%;
}
.dsh-matrix-studio-account-menu button[aria-current="true"] {
  font-weight: 650;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
}
.dsh-matrix-studio-dialog {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  align-self: flex-start;
  gap: 0.75rem;
  width: min(100%, 28rem);
  margin: 0.9rem 0 0;
  padding: 0.95rem 1rem 1rem;
  border-radius: 14px;
  border: 1px solid var(--dsw-alias-border-l2);
}
.dsh-matrix-studio-path {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  margin: 0;
  font-size: 1.02rem;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.dsh-matrix-studio-path > span:last-child > span:last-child {
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio-slash {
  color: var(--dsw-alias-label-tertiary);
  font-weight: 400;
}
.dsh-matrix-studio-current {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.dsh-matrix-studio button.dsh-matrix-studio-back {
  min-height: 1.8rem;
  padding: 0.15rem 0.6rem;
  border-radius: 999px;
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-matrix-studio-head-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 0.45rem;
}
.dsh-matrix-studio button.dsh-matrix-studio-head-open {
  border-radius: 999px;
  white-space: nowrap;
  box-shadow: inset 0 0 0 1px var(--dsw-alias-border-l2);
}
.dsh-matrix-studio button.dsh-matrix-studio-head-new {
  margin-left: 0;
}

.dsh-matrix-studio-muted {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-hint,
.dsh-matrix-studio-note {
  margin: 0;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 1.5;
}
.dsh-matrix-studio-lead {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  line-height: 1.55;
}
.dsh-matrix-studio-kicker {
  margin: 0 0 0.15rem;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio-soon {
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-lg, 16px);
  background: var(--dsw-alias-bg-layer-1);
}
.dsh-matrix-studio-count {
  min-width: 1.3rem;
  height: 1.3rem;
  padding: 0 0.35rem;
  display: inline-grid;
  place-items: center;
  border-radius: 999px;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
}
.dsh-matrix-studio-counts-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(7.5rem, 1fr));
  gap: 0.55rem;
}
.dsh-matrix-studio button.dsh-matrix-studio-card {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 0.4rem;
  min-height: 2.6rem;
  padding: 0.55rem 0.75rem;
  border-radius: var(--dsw-radius-md, 12px);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-secondary);
  font-weight: 500;
}
.dsh-matrix-studio button.dsh-matrix-studio-card:hover {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-matrix-studio button.dsh-matrix-studio-card[aria-pressed="true"] {
  color: var(--dsw-alias-label-primary);
  border-color: color-mix(in srgb, var(--ms-status, var(--dsw-alias-link)) 55%, var(--dsw-alias-border-l2));
  background: color-mix(in srgb, var(--ms-status, var(--dsw-alias-link)) 12%, var(--dsw-alias-bg-base));
}
.dsh-matrix-studio-card[data-status-card="创作中"] { --ms-status: var(--dsw-alias-state-business-primary); }
.dsh-matrix-studio-card[data-status-card="待确认"] { --ms-status: var(--dsw-alias-state-warn-primary); }
.dsh-matrix-studio-card[data-status-card="已交付"] { --ms-status: var(--dsw-alias-state-success-primary); }
.dsh-matrix-studio-card[data-status-card="待复核"] { --ms-status: var(--dsw-alias-state-done-primary); }
.dsh-matrix-studio-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
.dsh-matrix-studio-table th {
  padding: 0.35rem 0.5rem;
  text-align: start;
  font-size: 12px;
  font-weight: 600;
  color: var(--dsw-alias-label-tertiary);
  border-bottom: 0.5px solid var(--dsw-alias-border-l1);
}
.dsh-matrix-studio-table td {
  padding: 0.4rem 0.5rem;
  text-align: start;
  vertical-align: middle;
  border-bottom: 0.5px solid var(--dsw-alias-border-l1);
}
.dsh-matrix-studio-table th:last-child,
.dsh-matrix-studio-table td:last-child {
  width: 1%;
  white-space: nowrap;
}
.dsh-matrix-studio-work-row:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-matrix-studio-work-row[data-current="true"] {
  background: var(--ms-accent-soft);
}
.dsh-matrix-studio button.dsh-matrix-studio-work {
  justify-content: flex-start;
  width: auto;
  min-width: 0;
  padding: 0.2rem 0.25rem;
  border-radius: var(--dsw-radius-sm, 8px);
  text-align: start;
  background: transparent;
}
.dsh-matrix-studio-work-actions {
  display: inline-flex;
  flex: none;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.1rem;
  margin-left: 0.35rem;
}
.dsh-matrix-studio-work-actions button {
  min-height: 1.55rem;
  padding: 0.12rem 0.42rem;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio button.dsh-matrix-studio-danger {
  color: var(--dsw-alias-state-error-primary);
}
.dsh-matrix-studio-rename {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.35rem;
  min-width: 0;
  padding: 0.45rem;
  border-radius: var(--dsw-radius-md, 12px);
  background: var(--ms-accent-soft);
  box-shadow: inset 2.5px 0 0 var(--dsw-alias-link);
}
.dsh-matrix-studio-rename input {
  width: 100%;
  padding: 0.4rem 0.5rem;
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsw-alias-bg-base);
  box-shadow: inset 0 0 0 0.5px var(--dsw-alias-border-l2);
}
.dsh-matrix-studio-rename-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.25rem;
}
.dsh-matrix-studio-rename button {
  flex: none;
  min-height: 1.7rem;
  padding: 0.15rem 0.55rem;
  font-size: 12px;
}
.dsh-matrix-studio-work-title {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-width: 0;
  max-width: 100%;
  font-weight: 600;
}
.dsh-matrix-studio-work-title > button {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-matrix-studio-dot,
.dsh-matrix-studio-status::before {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 999px;
  background: var(--ms-status, var(--dsw-alias-label-tertiary));
  flex: none;
}
.dsh-matrix-studio-work[data-status="创作中"],
.dsh-matrix-studio-status[data-status="创作中"],
.dsh-matrix-studio-dot[data-status="创作中"] { --ms-status: var(--dsw-alias-state-business-primary); }
.dsh-matrix-studio-work[data-status="待确认"],
.dsh-matrix-studio-status[data-status="待确认"],
.dsh-matrix-studio-dot[data-status="待确认"] { --ms-status: var(--dsw-alias-state-warn-primary); }
.dsh-matrix-studio-work[data-status="已交付"],
.dsh-matrix-studio-status[data-status="已交付"],
.dsh-matrix-studio-dot[data-status="已交付"] { --ms-status: var(--dsw-alias-state-success-primary); }
.dsh-matrix-studio-work[data-status="待复核"],
.dsh-matrix-studio-status[data-status="待复核"],
.dsh-matrix-studio-dot[data-status="待复核"] { --ms-status: var(--dsw-alias-state-done-primary); }
.dsh-matrix-studio .dsh-matrix-studio-work:hover,
.dsh-matrix-studio .dsh-matrix-studio-work[aria-current="true"],
.dsh-matrix-studio .dsh-matrix-studio-work[aria-current="true"]:hover {
  background: transparent;
  box-shadow: none;
}
.dsh-matrix-studio .dsh-matrix-studio-work[aria-current="true"] {
  color: var(--dsw-alias-link);
}
.dsh-matrix-studio-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  align-self: center;
  text-align: center;
  gap: 0.35rem;
  width: min(100%, 18rem);
  padding: 1.5rem 0.75rem 1rem;
}
.dsh-matrix-studio-empty .dsh-matrix-studio-muted {
  color: var(--dsw-alias-label-primary);
  font-weight: 600;
}
.dsh-matrix-studio-empty-mark,
.dsh-matrix-studio-soon-mark,
.dsh-matrix-studio-stat-icon {
  display: grid;
  place-items: center;
  flex: none;
  border-radius: 0.85rem;
}
.dsh-matrix-studio-empty-mark,
.dsh-matrix-studio-soon-mark {
  width: 3.15rem;
  height: 3.15rem;
  margin-bottom: 0.2rem;
  color: var(--dsw-alias-link);
  background: var(--ms-accent-soft);
}
.dsh-matrix-studio-soon-mark[data-tone="media"] {
  color: var(--dsw-alias-state-done-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-done-primary) 16%, transparent);
}
.dsh-matrix-studio-soon-mark[data-tone="stock"] {
  color: var(--dsw-alias-state-error-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 16%, transparent);
}
.dsh-matrix-studio-soon-mark[data-tone="office"] {
  color: var(--dsw-alias-button-info-fill);
  background: color-mix(in srgb, var(--dsw-alias-button-info-fill) 16%, transparent);
}
.dsh-matrix-studio-soon-mark[data-tone="commerce"] {
  color: var(--dsw-alias-state-warn-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 16%, transparent);
}
.dsh-matrix-studio button.dsh-matrix-studio-primary {
  flex: none;
  color: var(--dsw-alias-label-on-color);
  background: var(--dsw-alias-button-info-fill);
  font-weight: 600;
  white-space: nowrap;
  border-radius: 999px;
  box-shadow: inset 0 1px 0 color-mix(in srgb, white 24%, transparent);
}
.dsh-matrix-studio button.dsh-matrix-studio-primary:hover {
  color: var(--dsw-alias-label-on-color);
  background: var(--dsw-alias-button-info-hover);
}
.dsh-matrix-studio-page {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 0.85rem;
  min-height: 0;
  padding-top: 0.95rem;
}
.dsh-matrix-studio-page > .dsh-matrix-studio-empty {
  flex: 1 1 auto;
  justify-content: center;
}
.dsh-matrix-studio-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(13.5rem, 1fr));
  gap: 0.7rem;
}
.dsh-matrix-studio-stat {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  margin: 0;
  padding: 0.85rem 0.9rem 0.95rem;
  border-radius: var(--dsw-radius-md, 12px);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-label-primary) 3%, transparent), transparent 42%),
    var(--dsw-alias-bg-base);
}
.dsh-matrix-studio-stat[data-state="unavailable"] {
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-state-warn-primary) 10%, transparent), transparent 46%),
    var(--dsw-alias-bg-base);
}
.dsh-matrix-studio-stat header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
}
.dsh-matrix-studio-stat p {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 1.55;
}
.dsh-matrix-studio-stat-icon {
  width: 1.85rem;
  height: 1.85rem;
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-matrix-studio-stat[data-state="unavailable"] .dsh-matrix-studio-stat-icon {
  color: var(--dsw-alias-state-warn-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent);
}
.dsh-matrix-studio-badge {
  margin-left: auto;
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--dsw-alias-state-warn-label);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 16%, transparent);
}
.dsh-matrix-studio-search {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  min-width: 0;
  padding: 0.22rem 0.22rem 0.22rem 0.7rem;
  border-radius: 999px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
  transition: border-color 140ms ease, box-shadow 140ms ease;
}
.dsh-matrix-studio-search:focus-within {
  border-color: color-mix(in srgb, var(--dsw-alias-link) 55%, var(--dsw-alias-border-l2));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-link) 18%, transparent);
}
.dsh-matrix-studio-search > .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio input:not(.ms-doc-chat-native *) {
  flex: 1 1 auto;
  width: auto;
  min-width: 0;
  margin: 0;
  padding: 0.4rem 0.15rem;
  font: inherit;
  color: var(--dsw-alias-label-primary);
  background: transparent;
  border: 0;
  border-radius: 0;
}
.dsh-matrix-studio input:not(.ms-doc-chat-native *)::placeholder {
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio-search input:focus-visible {
  outline: none;
}
.dsh-matrix-studio-result {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.65rem;
  min-width: 0;
  padding: 0.9rem 0.95rem;
  border-radius: var(--dsw-radius-md, 12px);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
}
.dsh-matrix-studio-result-head {
  display: flex;
  align-items: flex-start;
  gap: 0.45rem;
  font-weight: 600;
  line-height: 1.45;
}
.dsh-matrix-studio-result-head .dsh-matrix-studio-glyph {
  margin-top: 0.15rem;
  color: var(--dsw-alias-link);
}
.dsh-matrix-studio [data-adapter="unavailable"] {
  margin: 0;
  padding: 0.55rem 0.7rem;
  border-radius: var(--dsw-radius-sm, 8px);
  border: 0.5px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 32%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 9%, transparent);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 1.5;
}
.dsh-matrix-studio-kept {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  margin: 0;
  padding: 0.35rem 0.7rem;
  border-radius: 999px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 16%, transparent);
}
.dsh-matrix-studio-kept .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-state-success-primary);
}
.dsh-matrix-studio-canvas {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(16rem, 0.85fr);
  gap: 0.85rem;
  align-items: start;
  min-width: 0;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-canvas {
  grid-template-columns: minmax(0, 1fr);
}
.dsh-matrix-studio-note {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  min-width: 0;
}
.dsh-matrix-studio-cover {
  min-height: 6.5rem;
  padding: 0.45rem;
  border-radius: var(--dsw-radius-md, 12px);
  background:
    linear-gradient(145deg, var(--ms-accent-soft), transparent 62%),
    color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-matrix-studio-block-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
  margin: 0;
  font: inherit;
}
.dsh-matrix-studio-block-wrap[data-kind="title"] .dsh-matrix-studio-block {
  font-size: 1.05rem;
  font-weight: 600;
}
.dsh-matrix-studio-block {
  justify-content: flex-start;
  width: 100%;
  padding: 0.4rem 0.55rem;
  text-align: left;
  white-space: pre-wrap;
}
.dsh-matrix-studio-block[aria-pressed="true"] {
  background: var(--ms-accent-soft);
  box-shadow: inset 2px 0 0 var(--dsw-alias-link);
}
.dsh-matrix-studio-suggest {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.4rem;
  margin: 0;
  padding: 0.55rem 0.65rem;
  border-radius: var(--dsw-radius-sm, 8px);
  background: color-mix(in srgb, var(--dsw-alias-link) 12%, transparent);
}
.dsh-matrix-studio-suggest p {
  margin: 0;
}
.dsh-matrix-studio-suggest[data-state="stale"] {
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent);
}
.dsh-matrix-studio-talk {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  min-width: 0;
  padding: 0.9rem;
  border-radius: var(--dsw-radius-md, 12px);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
}
.dsh-matrix-studio-transcript {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}
.dsh-matrix-studio-transcript p {
  margin: 0;
  padding: 0.5rem 0.65rem;
  border-radius: var(--dsw-radius-sm, 8px);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent);
}
.dsh-matrix-studio-transcript p[data-role="assistant"] {
  background: var(--ms-accent-soft);
}
.dsh-matrix-studio-quote {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.25rem 0.35rem 0.25rem 0.7rem;
  border-radius: 999px;
  background: var(--ms-accent-soft);
}
.dsh-matrix-studio-quote > span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-matrix-studio-ask {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
}
.dsh-matrix-studio-ask > span {
  font-size: 12px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *) {
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 0.55rem 0.7rem;
  font: inherit;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-base);
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm, 8px);
  resize: vertical;
}
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *)::placeholder {
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}
.dsh-matrix-studio-sheet {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem 1.05rem 1.05rem;
  border-radius: var(--dsw-radius-md, 12px);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background:
    linear-gradient(180deg, var(--ms-accent-soft), transparent 2.6rem),
    var(--dsw-alias-bg-base);
}
.dsh-matrix-studio-sheet h2,
.dsh-matrix-studio-sheet h3 {
  margin: 0;
  font: inherit;
}
.dsh-matrix-studio-sheet h2 {
  font-size: 1.2rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.35;
}
.dsh-matrix-studio-sheet-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-start;
  gap: 0.35rem 0.85rem;
}
.dsh-matrix-studio-sheet-head h2 {
  flex: 0 1 auto;
  min-width: 0;
}
.dsh-matrix-studio-sheet-head .dsh-matrix-studio-work-actions {
  padding-right: 0;
}
.dsh-matrix-studio-sheet h3 {
  font-size: 12px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
}
.dsh-matrix-studio-chip,
.dsh-matrix-studio-status {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.16rem 0.55rem;
  border-radius: 999px;
  font-size: 12px;
  line-height: 1.4;
}
.dsh-matrix-studio-chip {
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-matrix-studio-status {
  padding-left: 0.45rem;
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--ms-status, var(--dsw-alias-label-tertiary)) 14%, transparent);
}
.dsh-matrix-studio-evidence-block {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}
.dsh-matrix-studio-evidence {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin: 0;
  padding: 0;
}
.dsh-matrix-studio-evidence li {
  display: flex;
  align-items: flex-start;
  gap: 0.45rem;
  padding: 0.55rem 0.7rem;
  border-radius: var(--dsw-radius-sm, 8px);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 4.5%, transparent);
}
.dsh-matrix-studio-evidence .dsh-matrix-studio-glyph {
  margin-top: 0.15rem;
  color: var(--dsw-alias-link);
}
.dsh-matrix-studio-note {
  max-width: 40rem;
}
.dsh-matrix-studio-soon {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  justify-content: center;
  min-height: 12rem;
  overflow: auto;
  padding: 1.15rem 1.2rem 1.25rem;
}
.dsh-matrix-studio-soon-hero {
  display: flex;
  align-items: center;
  gap: 0.85rem;
}
.dsh-matrix-studio-soon-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
}
.dsh-matrix-studio-soon-hero .dsh-matrix-studio-soon-mark {
  margin-bottom: 0;
}
.dsh-matrix-studio-alert {
  display: flex;
  align-items: flex-start;
  gap: 0.4rem;
  margin: 0;
  padding: 0.55rem 0.65rem;
  border-radius: var(--dsw-radius-sm, 8px);
  border: 0.5px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 35%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 12%, var(--dsw-alias-bg-base));
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio-alert .dsh-matrix-studio-glyph {
  margin-top: 0.15rem;
  color: var(--dsw-alias-state-warn-primary);
}
.dsh-matrix-studio-skeletons {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}
.dsh-matrix-studio-skeletons span {
  display: block;
  height: 2.7rem;
  border-radius: var(--dsw-radius-md, 12px);
  background: linear-gradient(
    90deg,
    var(--dsw-alias-bg-skeleton) 0%,
    color-mix(in srgb, var(--dsw-alias-label-primary) 8%, var(--dsw-alias-bg-skeleton)) 45%,
    var(--dsw-alias-bg-skeleton) 100%
  );
  background-size: 200% 100%;
  animation: dsh-matrix-studio-shimmer 1.15s ease-in-out infinite;
}
@keyframes dsh-matrix-studio-in {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: none; }
}
.dsh-matrix-studio-page {
  animation: dsh-matrix-studio-in 180ms ease;
}
@keyframes dsh-matrix-studio-shimmer {
  from { background-position: 100% 0; }
  to { background-position: -100% 0; }
}
.dsh-matrix-studio-qr {
  width: 11.5rem;
  height: 11.5rem;
  object-fit: contain;
  border-radius: var(--dsw-radius-sm, 8px);
  background: #fff;
}
.dsh-matrix-studio-notes {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
.dsh-matrix-studio-note-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.55rem;
  padding: 0.85rem 0.9rem;
  border-radius: var(--dsw-radius-md, 12px);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
}
.dsh-matrix-studio-note-card p,
.dsh-matrix-studio-preview p {
  margin: 0;
}
.dsh-matrix-studio-counts {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem 0.8rem;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.dsh-matrix-studio-preview {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 0.75rem 0.8rem;
  border-radius: var(--dsw-radius-md, 12px);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 3%, var(--dsw-alias-bg-base));
}
.dsh-matrix-studio button:not(.ms-doc-chat-native *):disabled {
  opacity: 0.45;
}
.dsh-matrix-studio-fields {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.7rem;
  max-width: 28rem;
}
.dsh-matrix-studio-fields label,
.dsh-matrix-studio-cover-picker {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.3rem;
  font-weight: 600;
}
.dsh-matrix-studio-fields fieldset {
  border: 0;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.7rem;
}
.dsh-matrix-studio-fields legend {
  font-weight: 650;
  padding: 0;
}
.dsh-matrix-studio-fields label.dsh-matrix-studio-check {
  flex-direction: row;
  align-items: center;
  gap: 0.45rem;
  font-weight: 500;
}
.dsh-matrix-studio-fields label.dsh-matrix-studio-check input {
  width: auto;
}
.dsh-matrix-studio-section {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.75rem;
  margin-top: 1.15rem;
}
.dsh-matrix-studio-section h3 {
  margin: 0;
  font-size: 0.95rem;
}
.dsh-matrix-studio-fields input,
.dsh-matrix-studio-cover-picker input {
  width: min(100%, 24rem);
  padding: 0.45rem 0.7rem;
  border-radius: var(--dsw-radius-sm, 8px);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
  color: inherit;
  font: inherit;
}
.dsh-matrix-studio [data-draft="ready"],
.dsh-matrix-studio [data-draft="closed"] {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.55rem;
  margin-top: 0.85rem;
}
.dsh-matrix-studio {
  --ms-line: color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent);
  --ms-line-strong: color-mix(in srgb, var(--dsw-alias-label-primary) 26%, transparent);
  --ms-card: var(--dsw-alias-bg-layer-3, color-mix(in srgb, var(--dsw-alias-label-primary) 9%, var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-base))));
  --ms-field: color-mix(in srgb, var(--dsw-alias-label-primary) 10%, var(--dsw-alias-bg-base));
  padding: 0.7rem;
  gap: 0;
}
.dsh-matrix-studio-shell {
  gap: 0.65rem;
}
.dsh-matrix-studio-catalog {
  gap: 0.4rem;
  padding: 0.75rem 0.55rem 0.85rem;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 3.2%, var(--dsw-alias-bg-base));
  box-shadow: none;
  border: 1px solid var(--ms-line);
}
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-catalog {
  flex-basis: 14.5rem;
  width: 14.5rem;
}
.dsh-matrix-studio-brand {
  padding: 0.15rem 0.45rem 0.55rem;
  margin-bottom: 0.15rem;
  border-bottom: 1px solid var(--ms-line);
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-brand {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: 0;
}
.dsh-matrix-studio-logo {
  width: 1.7rem;
  height: 1.7rem;
  border-radius: 0.5rem;
}
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-row {
  gap: 0.05rem;
}
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-caret,
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-caret-space {
  order: 2;
  width: 1.15rem;
  height: 1.15rem;
  margin-left: 0.1rem;
}
/* The disclosure mark sits on the right, so depth is only this padding.
   Each step is one icon plus the label gap, which puts a child icon under its parent's text. */
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-row[data-level="2"] {
  padding-left: calc(15px + 0.4rem);
}
/* A stage has no icon. One more step puts its label under a channel label, not the domain label. */
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-row[data-kind="stage"] {
  padding-left: calc(2 * (15px + 0.4rem));
}
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-row[data-level="3"] {
  padding-left: calc(2 * (15px + 0.4rem));
}
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-row[data-level="3"] .dsh-matrix-studio-caret-space,
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-row[data-kind="stage"] .dsh-matrix-studio-caret-space,
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-row[data-kind="page"] .dsh-matrix-studio-caret-space {
  display: none;
}
.dsh-matrix-studio-node {
  min-height: 2rem;
  padding: 0.28rem 0.5rem;
  border-radius: 0.55rem;
}
.dsh-matrix-studio-node[data-level="3"] {
  min-height: 1.75rem;
  color: var(--dsw-alias-label-secondary);
  font-weight: 500;
}
.dsh-matrix-studio-node[data-page-tab] .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio-node:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-matrix-studio-node[aria-current="true"] {
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-link) 16%, transparent);
  box-shadow: inset 2px 0 0 var(--dsw-alias-link);
}
.dsh-matrix-studio-node[data-level="2"][aria-current="true"] {
  background: transparent;
  box-shadow: none;
  font-weight: 650;
}
.dsh-matrix-studio-node[data-page-tab][aria-current="true"] .dsh-matrix-studio-glyph {
  color: var(--dsw-alias-link);
}
.dsh-matrix-studio-node.dsh-matrix-studio-leaf[aria-current="true"] {
  border-radius: 0.55rem;
  box-shadow: inset 2px 0 0 var(--dsw-alias-link);
}
.dsh-matrix-studio-node[aria-current="true"]:hover {
  background: color-mix(in srgb, var(--dsw-alias-link) 20%, transparent);
}
.dsh-matrix-studio-node[data-level="2"][aria-current="true"]:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-matrix-studio-desk {
  padding: 1.05rem 1.25rem 1.35rem;
  border: 1px solid var(--ms-line);
  background: var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-base));
}
.dsh-matrix-studio-head {
  align-items: center;
  gap: 0.75rem 1rem;
  padding-bottom: 0.8rem;
  border-bottom: 1px solid var(--ms-line);
}
.dsh-matrix-studio-heading {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.45rem;
  min-width: 0;
}
.dsh-matrix-studio-path {
  flex-direction: row;
  align-items: center;
  gap: 0;
  font-size: inherit;
  font-weight: 500;
  letter-spacing: 0;
}
.dsh-matrix-studio-crumb {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  min-width: 0;
  margin-left: 0.8rem;
  padding-left: 0.8rem;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: 0;
}
.dsh-matrix-studio-crumb::before {
  content: "";
  position: absolute;
  left: 0;
  top: 50%;
  width: 1px;
  height: 0.85rem;
  transform: translateY(-50%);
  background: var(--ms-line-strong);
}
.dsh-matrix-studio-path .dsh-matrix-studio-crumb-here {
  color: var(--dsw-alias-label-primary);
  font-weight: 550;
}
.dsh-matrix-studio-slash {
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  font-weight: 400;
  line-height: 1;
  opacity: 1;
}
.dsh-matrix-studio-title {
  color: var(--dsw-alias-label-primary);
  font-size: 1.22rem;
  font-weight: 620;
  letter-spacing: -0.01em;
  line-height: 1.25;
  white-space: nowrap;
}
.dsh-matrix-studio-page {
  gap: 0.85rem;
  padding-top: 0.7rem;
}
.dsh-matrix-studio-config {
  max-width: 44rem;
}
.dsh-matrix-studio-lead {
  max-width: 40rem;
  font-size: 13px;
}
.dsh-matrix-studio-page-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.65rem 1rem;
}
.dsh-matrix-studio-page-tools .dsh-matrix-studio-lead,
.dsh-matrix-studio-page-tools .dsh-matrix-studio-hint {
  max-width: 36rem;
}
.dsh-matrix-studio-page-tools > button {
  min-height: 2rem;
  padding: 0.3rem 0.75rem;
  border-radius: 999px;
  border: 1px solid var(--ms-line-strong);
  background: var(--ms-field);
}
.dsh-matrix-studio-banner {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.45rem;
  width: 100%;
  padding: 0.75rem 0.9rem 0.75rem 1rem;
  border-radius: 12px;
  border: 1px solid var(--ms-line-strong);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
  box-shadow: inset 3px 0 0 var(--dsw-alias-label-tertiary);
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio-banner[data-tone="ok"] {
  border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 38%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent);
  box-shadow: inset 3px 0 0 var(--dsw-alias-state-success-primary);
}
.dsh-matrix-studio-banner[data-tone="warn"] {
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 42%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent);
  box-shadow: inset 3px 0 0 var(--dsw-alias-state-warn-primary);
}
.dsh-matrix-studio-banner > p {
  margin: 0;
  font-weight: 600;
  line-height: 1.45;
}
.dsh-matrix-studio-banner > p[data-mp-probe] {
  font-weight: 500;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-masks:empty {
  display: none;
}
.dsh-matrix-studio-masks {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}
.dsh-matrix-studio-masks p {
  margin: 0;
  padding: 0.12rem 0.5rem;
  border-radius: 999px;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-fields {
  align-items: stretch;
  gap: 0.75rem;
  width: 100%;
  max-width: none;
}
.dsh-matrix-studio .dsh-matrix-studio-fields fieldset {
  width: 100%;
  margin: 0;
  padding: 0.85rem 0.95rem 1rem;
  border: 1px solid var(--ms-line);
  border-radius: 14px;
  background: var(--ms-card);
  gap: 0.7rem;
}
.dsh-matrix-studio .dsh-matrix-studio-fields legend {
  float: none;
  width: 100%;
  padding: 0;
  font-size: 14px;
  font-weight: 650;
  letter-spacing: -0.01em;
}
.dsh-matrix-studio .dsh-matrix-studio-fields .dsh-matrix-studio-hint {
  max-width: none;
}
.dsh-matrix-studio .dsh-matrix-studio-fields label:not(.dsh-matrix-studio-check) {
  width: 100%;
  gap: 0.35rem;
  font-size: 12px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-field-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.7rem;
  width: 100%;
}
.dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-field-grid {
  grid-template-columns: 1fr 1fr;
}
.dsh-matrix-studio .dsh-matrix-studio-fields input:not([type="checkbox"]) {
  width: 100%;
  min-height: 2.35rem;
  padding: 0.45rem 0.7rem;
  border-radius: 10px;
  border: 1px solid var(--ms-line-strong);
  background: var(--ms-field);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  box-shadow: none;
}
.dsh-matrix-studio .dsh-matrix-studio-fields input:not([type="checkbox"])::placeholder {
  color: var(--dsw-alias-label-tertiary);
  font-weight: 500;
}
.dsh-matrix-studio .dsh-matrix-studio-fields input:not([type="checkbox"]):hover {
  border-color: color-mix(in srgb, var(--dsw-alias-label-primary) 32%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-fields input:not([type="checkbox"]):focus,
.dsh-matrix-studio .dsh-matrix-studio-fields input:not([type="checkbox"]):focus-visible {
  outline: none;
  border-color: var(--dsw-alias-link);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-link) 22%, transparent);
}
.dsh-matrix-studio-checks {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  width: 100%;
}
.dsh-matrix-studio .dsh-matrix-studio-fields label.dsh-matrix-studio-check {
  justify-content: space-between;
  width: 100%;
  min-height: 2.6rem;
  padding: 0.5rem 0.7rem;
  border-radius: 10px;
  font-weight: 550;
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 4.5%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-fields label.dsh-matrix-studio-check[data-locked="true"] {
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-check-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.05rem;
  min-width: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-fields label.dsh-matrix-studio-check input {
  appearance: none;
  flex: none;
  width: 2.05rem;
  height: 1.22rem;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 24%, transparent);
  position: relative;
  cursor: pointer;
}
.dsh-matrix-studio .dsh-matrix-studio-fields label.dsh-matrix-studio-check input::after {
  content: "";
  position: absolute;
  top: 0.14rem;
  left: 0.14rem;
  width: 0.94rem;
  height: 0.94rem;
  border-radius: 999px;
  background: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.28);
  transition: transform 160ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-fields label.dsh-matrix-studio-check input:checked {
  background: var(--dsw-alias-button-info-fill);
}
.dsh-matrix-studio .dsh-matrix-studio-fields label.dsh-matrix-studio-check input:checked::after {
  transform: translateX(0.82rem);
}
.dsh-matrix-studio .dsh-matrix-studio-fields label.dsh-matrix-studio-check input:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}
.dsh-matrix-studio .dsh-matrix-studio-fields label.dsh-matrix-studio-check input:focus-visible {
  outline: 2px solid var(--dsw-alias-link);
  outline-offset: 2px;
  box-shadow: none;
}
.dsh-matrix-studio-field-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
  width: 100%;
}
.dsh-matrix-studio .dsh-matrix-studio-field-actions button {
  min-height: 2rem;
}
.dsh-matrix-studio .dsh-matrix-studio-dialog {
  border-color: var(--ms-line);
  background: var(--ms-card);
}
.dsh-matrix-studio .dsh-matrix-studio-dialog-title {
  margin: 0;
  font-size: 14px;
  font-weight: 650;
  letter-spacing: -0.01em;
}
.dsh-matrix-studio .dsh-matrix-studio-dialog [data-probe] {
  margin: 0;
  color: var(--dsw-alias-state-warn-primary);
  font-size: 12px;
  line-height: 1.5;
}
.dsh-matrix-studio .dsh-matrix-studio-dialog label {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.35rem;
  width: 100%;
  margin: 0;
  font-size: 12px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio .dsh-matrix-studio-dialog input {
  width: 100%;
  min-height: 2.35rem;
  padding: 0.45rem 0.7rem;
  border-radius: 10px;
  border: 1px solid var(--ms-line-strong);
  background: var(--ms-field);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  box-shadow: none;
}
.dsh-matrix-studio .dsh-matrix-studio-dialog input:hover {
  border-color: color-mix(in srgb, var(--dsw-alias-label-primary) 32%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-dialog input:focus,
.dsh-matrix-studio .dsh-matrix-studio-dialog input:focus-visible {
  outline: none;
  border-color: var(--dsw-alias-link);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-link) 22%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-dialog .dsh-matrix-studio-field-actions {
  justify-content: flex-end;
  margin-top: 0.15rem;
}
.dsh-matrix-studio .dsh-matrix-studio-dialog .dsh-matrix-studio-field-actions button:not(.dsh-matrix-studio-primary) {
  min-height: 2.2rem;
  padding: 0.4rem 0.9rem;
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-dialog .dsh-matrix-studio-field-actions .dsh-matrix-studio-primary {
  min-height: 2.2rem;
  padding: 0.4rem 1.15rem;
}
.dsh-matrix-studio-config-empty {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.45rem;
  max-width: 36rem;
}
.dsh-matrix-studio-form-bar {
  display: flex;
  justify-content: flex-end;
  width: 100%;
}
.dsh-matrix-studio .dsh-matrix-studio-form-bar .dsh-matrix-studio-primary {
  min-height: 2.2rem;
  padding: 0.4rem 1.15rem;
}
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *) {
  border: 1px solid var(--ms-line-strong);
  border-radius: 10px;
  background: var(--ms-field);
}
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *):focus,
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *):focus-visible {
  outline: none;
  border-color: var(--dsw-alias-link);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-link) 22%, transparent);
}
.dsh-matrix-studio-counts-cards {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.dsh-matrix-studio button.dsh-matrix-studio-card {
  flex: none;
  min-height: 2.15rem;
  padding: 0.28rem 0.8rem 0.28rem 0.35rem;
  border-radius: 999px;
  border: 1px solid var(--ms-line-strong);
  background: var(--ms-card);
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio button.dsh-matrix-studio-card[aria-pressed="true"] {
  border-color: color-mix(in srgb, var(--ms-status, var(--dsw-alias-link)) 50%, var(--ms-line));
}
.dsh-matrix-studio-board .dsh-matrix-studio-table {
  border-collapse: separate;
  border-spacing: 0 0.4rem;
}
.dsh-matrix-studio-board .dsh-matrix-studio-table th {
  border-bottom: 0;
  padding: 0 0.75rem 0.1rem;
}
.dsh-matrix-studio-board .dsh-matrix-studio-table td {
  border-bottom: 0;
  padding: 0.65rem 0.75rem;
  background: var(--ms-card);
}
.dsh-matrix-studio-board .dsh-matrix-studio-table td:first-child {
  border-radius: 12px 0 0 12px;
}
.dsh-matrix-studio-board .dsh-matrix-studio-table td:last-child {
  border-radius: 0 12px 12px 0;
}
.dsh-matrix-studio-board .dsh-matrix-studio-work-row:hover td {
  background: color-mix(in srgb, var(--dsw-alias-link) 8%, var(--ms-card));
}
.dsh-matrix-studio-page > .dsh-matrix-studio-section {
  width: 100%;
  margin-top: 0;
  padding: 0.95rem 1rem 1.05rem;
  border: 1px solid var(--ms-line);
  border-radius: 14px;
  background: var(--ms-card);
}
.dsh-matrix-studio-section h3 {
  font-size: 14px;
  font-weight: 650;
}
.dsh-matrix-studio-stat[data-metric] p {
  font-size: 1.45rem;
  font-weight: 650;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio-stat[data-metric] header {
  font-size: 12px;
  font-weight: 500;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-stat[data-state="installed"] .dsh-matrix-studio-stat-icon,
.dsh-matrix-studio-stat[data-state="logged-in"] .dsh-matrix-studio-stat-icon {
  color: var(--dsw-alias-state-success-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent);
}
.dsh-matrix-studio-table tbody tr:hover td {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 4%, transparent);
}
@media (prefers-reduced-motion: reduce) {
  .dsh-matrix-studio,
  .dsh-matrix-studio * {
    animation: none !important;
    transition: none !important;
  }
}
/* Topic card (wx-pipeline). Collapsed once the work has a body. */
.dsh-matrix-studio-brief {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.75rem 0.85rem;
  border: 1px solid var(--dsw-alias-border-secondary);
  border-radius: 10px;
  background: var(--dsw-alias-bg-secondary);
}
.dsh-matrix-studio-brief > h3 {
  margin: 0;
  font-size: 1.08em;
  font-weight: 600;
}
.dsh-matrix-studio-brief[data-brief="collapsed"] {
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 0.4rem 0.6rem 0.4rem 0.85rem;
}
.dsh-matrix-studio-brief-summary {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  min-width: 0;
}
.dsh-matrix-studio-brief-summary span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 550;
}
.dsh-matrix-studio-brief-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 0.7fr) minmax(0, 0.7fr);
  gap: 0.5rem;
}
@media (max-width: 640px) {
  .dsh-matrix-studio-brief-row { grid-template-columns: 1fr; }
}
.dsh-matrix-studio-field {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-width: 0;
}
.dsh-matrix-studio-field > span {
  font-size: 0.92em;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-field > input,
.dsh-matrix-studio-field > textarea,
.dsh-matrix-studio-field > select {
  width: 100%;
  font: inherit;
  color: inherit;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-secondary);
  border-radius: 8px;
  padding: 0.3rem 0.5rem;
  resize: vertical;
}
.dsh-matrix-studio-brief-actions {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}
/* Live conversation mirror (wx-pipeline). */
.dsh-matrix-studio-talk[data-talk="live"] .dsh-matrix-studio-transcript {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  max-height: 26rem;
  overflow-y: auto;
}
.dsh-matrix-studio-live-row {
  border-radius: 10px;
  padding: 0.35rem 0.6rem;
  line-height: 1.55;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.dsh-matrix-studio-live-row.dsh-matrix-studio-live-mine {
  align-self: flex-end;
  max-width: 88%;
  background: var(--dsw-alias-bg-secondary);
}
.dsh-matrix-studio-live-row.dsh-matrix-studio-live-assistant {
  background: color-mix(in srgb, var(--dsw-alias-bg-secondary) 60%, transparent);
}
.dsh-matrix-studio-live-row.dsh-matrix-studio-live-tool {
  font-size: 0.92em;
  color: var(--dsw-alias-label-secondary);
  border-left: 2px solid var(--dsw-alias-border-secondary);
  border-radius: 0 6px 6px 0;
  padding: 0.2rem 0.5rem;
}
.dsh-matrix-studio-live-row[data-stopped="true"] {
  opacity: 0.75;
  font-style: italic;
}
.dsh-matrix-studio-live-tool-line {
  font-family: var(--dsh-mono-font-family, ui-monospace, monospace);
}
/* Version strip (wx-pipeline). */
.dsh-matrix-studio-versions {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: 0.4rem 0.6rem;
  border-bottom: 1px solid var(--dsw-alias-border-secondary);
  background: color-mix(in srgb, var(--dsw-alias-bg-secondary) 50%, transparent);
}
.dsh-matrix-studio-version-track {
  display: flex;
  gap: 0.35rem;
  overflow-x: auto;
  padding-bottom: 0.1rem;
}
.dsh-matrix-studio-version {
  flex: 0 0 auto;
  border: 1px solid var(--dsw-alias-border-secondary);
  border-radius: 999px;
  background: transparent;
  padding: 0.1rem 0.55rem;
  font-size: 0.92em;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-version[data-current="true"] {
  border-color: var(--dsw-alias-state-success-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent);
  color: var(--dsw-alias-label-primary);
  font-weight: 600;
}
.dsh-matrix-studio-version-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  font-size: 0.94em;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-version-actions {
  display: inline-flex;
  gap: 0.35rem;
}
.dsh-matrix-studio-version-diff {
  list-style: none;
  margin: 0.4rem 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  font-size: 0.95em;
}
.dsh-matrix-studio-version-diff li {
  display: grid;
  grid-template-columns: 1rem minmax(0, 1fr);
  gap: 0.3rem;
}
.dsh-matrix-studio-version-diff li[data-diff="added"] {
  color: var(--dsw-alias-state-success-primary);
}
.dsh-matrix-studio-version-diff li[data-diff="removed"] {
  color: var(--dsw-alias-label-secondary);
  text-decoration: line-through;
}
.dsh-matrix-studio-diff-mark {
  font-family: var(--dsh-mono-font-family, ui-monospace, monospace);
  text-align: center;
}
.dsh-matrix-studio-adopt {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-top: 0.35rem;
  padding-top: 0.35rem;
  border-top: 1px dashed var(--dsw-alias-border-secondary);
}
/* Materials on the topic card (wx-pipeline). */
.dsh-matrix-studio-brief-materials {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding-top: 0.5rem;
  border-top: 1px solid var(--dsw-alias-border-secondary);
}
.dsh-matrix-studio-brief-materials > header {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}
.dsh-matrix-studio-brief-materials .dsh-matrix-studio-actions {
  flex-wrap: wrap;
}
.dsh-matrix-studio-brief-materials input[data-field="material-link"] {
  flex: 1 1 16rem;
  min-width: 0;
  font: inherit;
  color: inherit;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-secondary);
  border-radius: 8px;
  padding: 0.3rem 0.5rem;
}
.dsh-matrix-studio-brief-paste {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.dsh-matrix-studio-brief-paste textarea {
  width: 100%;
  font: inherit;
  color: inherit;
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-secondary);
  border-radius: 8px;
  padding: 0.35rem 0.5rem;
  resize: vertical;
}
.dsh-matrix-studio-materials {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.dsh-matrix-studio-materials li {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.2rem 0.45rem;
  border-radius: 8px;
  background: color-mix(in srgb, var(--dsw-alias-bg-secondary) 60%, transparent);
  font-size: 0.95em;
}
.dsh-matrix-studio-material-title {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-matrix-studio-materials li button {
  border: 0;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  padding: 0 0.2rem;
  cursor: pointer;
}
/* Sources page (wx-pipeline). */
.dsh-matrix-studio-tool-row {
  display: grid;
  grid-template-columns: minmax(9rem, 0.9fr) minmax(0, 2fr) auto;
  gap: 0.6rem;
  align-items: center;
  padding: 0.45rem 0;
  border-bottom: 1px solid color-mix(in srgb, var(--dsw-alias-border-secondary) 60%, transparent);
  font-size: 0.97em;
}
.dsh-matrix-studio-tool-row:last-child { border-bottom: 0; }
.dsh-matrix-studio-tool-name {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-weight: 550;
}
.dsh-matrix-studio-tool-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex: 0 0 auto;
}
.dsh-matrix-studio-tool-dot[data-tone="ok"] { background: var(--dsw-alias-state-success-primary); }
.dsh-matrix-studio-tool-dot[data-tone="warn"] { background: #b47512; }
.dsh-matrix-studio-tool-dot[data-tone="bad"] { background: #a53434; }
.dsh-matrix-studio-tool-dot[data-tone="off"] { background: var(--dsw-alias-label-tertiary, #b6ada1); }
.dsh-matrix-studio-tool-detail {
  color: var(--dsw-alias-label-secondary);
  min-width: 0;
}
.dsh-matrix-studio-tool-action { justify-self: end; }
.dsh-matrix-studio-tool-buttons {
  display: inline-flex;
  gap: 0.35rem;
  flex-wrap: wrap;
  justify-content: flex-end;
}
.dsh-matrix-studio-chip[data-tone="ok"] {
  color: var(--dsw-alias-state-success-primary);
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-success-primary) 40%, transparent);
  border-radius: 999px;
  padding: 0 0.45rem;
  font-size: 0.9em;
}
@media (max-width: 640px) {
  .dsh-matrix-studio-tool-row { grid-template-columns: 1fr; gap: 0.2rem; }
  .dsh-matrix-studio-tool-action { justify-self: start; }
}
/* Phone preview (wx-pipeline). The frame is preview-only; nothing here is written. */
.dsh-matrix-studio-device-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.6rem 0;
  align-items: center;
}
.dsh-matrix-studio-device-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  align-items: center;
  justify-content: center;
  width: 100%;
}
.dsh-matrix-studio-device-controls label {
  display: flex;
  gap: 0.3rem;
  align-items: center;
  font-size: 0.92em;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-device {
  flex: 0 0 auto;
  max-width: 375px;
  border: 1px solid var(--dsw-alias-border-secondary);
  border-radius: 22px;
  padding: 1.6rem 1.1rem 1.6rem;
  overflow-wrap: anywhere;
  box-shadow: 0 6px 18px rgb(0 0 0 / 12%);
}
.dsh-matrix-studio-device-notch {
  width: 74px;
  height: 5px;
  margin: -0.9rem auto 0.9rem;
  border-radius: 999px;
  background: currentColor;
  opacity: 0.25;
}
.dsh-matrix-studio-device-title {
  margin: 0 0 0.8rem;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.35;
}
.dsh-matrix-studio-device-body figure,
.dsh-matrix-studio-device-body img {
  max-width: 100%;
}
.dsh-matrix-studio-device-body img {
  height: auto;
}
.dsh-matrix-studio-copy {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  align-items: center;
  padding: 0.6rem 0;
}
/* Material confirmation before the first send that carries material. */
.dsh-matrix-studio-material-confirm {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
  padding: 0.4rem 0.6rem;
  border: 1px solid var(--dsw-alias-border-secondary);
  border-radius: 8px;
}

/* ==================================================================
   Editorial theme.

   The rules above keep the layout skeleton (grids, flex rows, scroll
   owners). This layer owns the look: one warm neutral ramp, an iris
   brand, a teal accent, and a 1.5x larger type scale with a visible
   hierarchy. Every tint is mixed from the host tokens, so the studio
   keeps working in both light and dark without a theme switch.
   ================================================================== */
.dsh-matrix-studio {
  --ms-brand: color-mix(in srgb, #6a5ae0 84%, var(--dsw-alias-label-primary));
  --ms-brand-deep: color-mix(in srgb, #6a5ae0 62%, var(--dsw-alias-label-primary));
  --ms-accent: color-mix(in srgb, #0f9d8b 80%, var(--dsw-alias-label-primary));
  --ms-amber: color-mix(in srgb, #d99b2b 86%, var(--dsw-alias-label-primary));
  --ms-rose: color-mix(in srgb, #d2495b 82%, var(--dsw-alias-label-primary));
  --ms-sky: color-mix(in srgb, #3a86c8 82%, var(--dsw-alias-label-primary));
  --ms-on-brand: #fff;

  --ms-panel: color-mix(in srgb, var(--dsw-alias-label-primary) 3.2%, var(--dsw-alias-bg-base));
  --ms-panel-2: color-mix(in srgb, var(--dsw-alias-label-primary) 6.4%, var(--dsw-alias-bg-base));
  --ms-brand-wash: color-mix(in srgb, #6a5ae0 9%, var(--dsw-alias-bg-base));
  --ms-brand-wash-2: color-mix(in srgb, #6a5ae0 17%, var(--dsw-alias-bg-base));
  --ms-line: color-mix(in srgb, var(--dsw-alias-label-primary) 10%, transparent);
  --ms-line-strong: color-mix(in srgb, var(--dsw-alias-label-primary) 19%, transparent);
  --ms-field: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, var(--dsw-alias-bg-base));
  --ms-shadow-1: 0 1px 2px rgb(24 16 56 / 6%), 0 10px 24px -20px rgb(24 16 56 / 40%);
  --ms-shadow-2: 0 2px 5px rgb(24 16 56 / 7%), 0 22px 48px -28px rgb(24 16 56 / 52%);
  --ms-ring: 0 0 0 3px color-mix(in srgb, #6a5ae0 26%, transparent);

  gap: 0;
  padding: 0.9rem 1.05rem 1.15rem;
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 1.62;
  font-feature-settings: "tnum" 0;
  background:
    radial-gradient(120% 60% at 6% -12%, color-mix(in srgb, #6a5ae0 10%, transparent), transparent 62%),
    radial-gradient(85% 55% at 102% -4%, color-mix(in srgb, #0f9d8b 7%, transparent), transparent 58%),
    var(--dsw-alias-bg-base);
  -webkit-font-smoothing: antialiased;
}
.dsh-matrix-studio ::-webkit-scrollbar {
  width: 9px;
  height: 9px;
}
.dsh-matrix-studio ::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 16%, transparent);
}
.dsh-matrix-studio ::-webkit-scrollbar-thumb:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 28%, transparent);
}
.dsh-matrix-studio ::-webkit-scrollbar-track {
  background: transparent;
}

/* --- Shell, catalog, brand ---------------------------------------- */
.dsh-matrix-studio-shell {
  gap: 0.8rem;
}
.dsh-matrix-studio-catalog {
  gap: 0.45rem;
  padding: 0.8rem 0.6rem 0.95rem;
  border: 1px solid var(--ms-line);
  border-radius: 18px;
  background: linear-gradient(180deg, var(--ms-panel-2), var(--ms-panel) 15rem);
  box-shadow: var(--ms-shadow-1);
}
.dsh-matrix-studio-brand {
  gap: 0.55rem;
  padding: 0.1rem 0.45rem 0.65rem;
  margin-bottom: 0.15rem;
  border-bottom: 1px solid var(--ms-line);
  font-size: 12.5px;
  font-weight: 650;
  letter-spacing: 0.02em;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-logo {
  border-radius: 9px;
  color: var(--ms-on-brand);
  background: linear-gradient(140deg, var(--ms-brand), var(--ms-accent));
  box-shadow: 0 5px 12px -6px color-mix(in srgb, #6a5ae0 70%, transparent);
}
.dsh-matrix-studio-node {
  border-radius: 9px;
  font-weight: 520;
  transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
}
.dsh-matrix-studio-node:hover {
  background: var(--ms-panel-2);
}
.dsh-matrix-studio-node[aria-current="true"] {
  background: linear-gradient(90deg, var(--ms-brand-wash-2), var(--ms-brand-wash));
  box-shadow: inset 2.5px 0 0 var(--ms-brand);
}
.dsh-matrix-studio-node[data-level="2"][aria-current="true"] {
  color: var(--ms-brand);
  background: transparent;
  box-shadow: none;
}
.dsh-matrix-studio-node[data-level="2"][aria-current="true"]:hover {
  background: var(--ms-brand-wash);
}
.dsh-matrix-studio-node.dsh-matrix-studio-leaf[aria-current="true"] {
  box-shadow: inset 2.5px 0 0 var(--ms-brand);
}
/* A page drawn directly under 工作台 keeps the page highlight, not the channel one. */
.dsh-matrix-studio-node[data-level="2"][data-page-tab][aria-current="true"] {
  color: var(--dsw-alias-label-primary);
  background: linear-gradient(90deg, var(--ms-brand-wash-2), var(--ms-brand-wash));
  box-shadow: inset 2.5px 0 0 var(--ms-brand);
  font-weight: 520;
}
.dsh-matrix-studio-node[data-level="2"][data-page-tab][aria-current="true"]:hover {
  background: linear-gradient(90deg, var(--ms-brand-wash-2), var(--ms-brand-wash));
}

/* --- Desk, header, breadcrumb ------------------------------------- */
.dsh-matrix-studio-desk {
  padding: 1.05rem 1.2rem 1.3rem;
  border: 1px solid var(--ms-line);
  border-radius: 18px;
  background: linear-gradient(180deg, var(--ms-panel), var(--dsw-alias-bg-base) 11rem);
  box-shadow: var(--ms-shadow-1);
}
.dsh-matrix-studio-head {
  gap: 0.7rem 1rem;
  padding-bottom: 0.9rem;
  border-bottom: 1px solid var(--ms-line);
}
.dsh-matrix-studio-title {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  font-size: 1.45rem;
  font-weight: 660;
  letter-spacing: -0.018em;
  line-height: 1.2;
}
.dsh-matrix-studio-title::before {
  content: "";
  flex: none;
  width: 0.4rem;
  height: 1.2rem;
  border-radius: 999px;
  background: linear-gradient(180deg, var(--ms-brand), var(--ms-accent));
}
.dsh-matrix-studio-crumb {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio .dsh-matrix-studio-path > span:last-child > span:last-child {
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio button.dsh-matrix-studio-back {
  min-height: 1.95rem;
  padding: 0.2rem 0.75rem;
  color: var(--dsw-alias-label-secondary);
  background: var(--ms-panel);
  box-shadow: inset 0 0 0 1px var(--ms-line);
}
.dsh-matrix-studio button.dsh-matrix-studio-back:hover {
  color: var(--ms-brand);
  background: var(--ms-brand-wash);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, #6a5ae0 35%, transparent);
}

/* --- Buttons ------------------------------------------------------ */
.dsh-matrix-studio button:not(.ms-doc-chat-native *) {
  border-radius: 10px;
  font-weight: 550;
  transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease,
    box-shadow 160ms ease, transform 140ms ease;
}
.dsh-matrix-studio button:not(.ms-doc-chat-native *):hover {
  background: var(--ms-panel-2);
}
.dsh-matrix-studio button:not(.ms-doc-chat-native *):active:not(:disabled) {
  transform: translateY(0.5px);
}
.dsh-matrix-studio button.dsh-matrix-studio-primary {
  min-height: 2.15rem;
  padding: 0.35rem 1.05rem;
  color: var(--ms-on-brand);
  font-weight: 620;
  border: 1px solid transparent;
  border-radius: 999px;
  background: linear-gradient(135deg, var(--ms-brand), var(--ms-brand-deep));
  box-shadow: 0 1px 2px rgb(24 16 56 / 18%), 0 10px 22px -14px color-mix(in srgb, #6a5ae0 85%, transparent);
}
.dsh-matrix-studio button.dsh-matrix-studio-primary:hover:not(:disabled) {
  color: var(--ms-on-brand);
  background: linear-gradient(135deg, color-mix(in srgb, var(--ms-brand) 86%, #fff), var(--ms-brand));
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgb(24 16 56 / 18%), 0 16px 32px -16px color-mix(in srgb, #6a5ae0 90%, transparent);
}
.dsh-matrix-studio button.dsh-matrix-studio-primary:disabled {
  opacity: 0.45;
  box-shadow: none;
  transform: none;
}
.dsh-matrix-studio button.dsh-matrix-studio-danger {
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio button.dsh-matrix-studio-danger:hover {
  color: var(--ms-rose);
  background: color-mix(in srgb, #d2495b 14%, transparent);
}
.dsh-matrix-studio-work-actions button {
  padding: 0.18rem 0.5rem;
  border-radius: 999px;
  font-size: 12px;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio-work-actions button:hover {
  color: var(--dsw-alias-label-primary);
  background: var(--ms-panel-2);
}

/* --- Account switcher --------------------------------------------- */
.dsh-matrix-studio button.dsh-matrix-studio-account-trigger {
  gap: 0.5rem;
  padding: 0.22rem 0.24rem 0.22rem 0.3rem;
  border: 1px solid var(--ms-line);
  background: var(--ms-panel);
  box-shadow: none;
}
.dsh-matrix-studio button.dsh-matrix-studio-account-trigger:hover {
  background: var(--ms-panel-2);
  border-color: var(--ms-line-strong);
}
.dsh-matrix-studio button.dsh-matrix-studio-account-trigger[aria-expanded="true"] {
  border-color: color-mix(in srgb, var(--ms-brand) 55%, transparent);
  box-shadow: var(--ms-ring);
}
.dsh-matrix-studio-account-current {
  align-items: center;
  gap: 0.45rem;
}
.dsh-matrix-studio-account-current::before {
  content: "";
  flex: none;
  width: 1.45rem;
  height: 1.45rem;
  border-radius: 999px;
  background: linear-gradient(140deg, var(--ms-brand), var(--ms-accent));
  box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--dsw-alias-bg-base) 55%, transparent);
}
.dsh-matrix-studio-account-label {
  font-size: 12.5px;
  font-weight: 620;
}
.dsh-matrix-studio-account-mask {
  font-size: 11px;
}
.dsh-matrix-studio-account-cue {
  gap: 0.1rem;
  padding: 0.3rem 0.55rem 0.3rem 0.65rem;
  background: var(--ms-brand);
  color: var(--ms-on-brand);
  font-size: 11.5px;
  font-weight: 620;
}
.dsh-matrix-studio button.dsh-matrix-studio-account-add {
  padding: 0.34rem 0.8rem;
  color: var(--dsw-alias-label-secondary);
  box-shadow: none;
  border: 1px dashed var(--ms-line-strong);
}
.dsh-matrix-studio button.dsh-matrix-studio-account-add:hover {
  color: var(--ms-brand);
  border-color: color-mix(in srgb, var(--ms-brand) 55%, transparent);
  background: var(--ms-brand-wash);
}
.dsh-matrix-studio-account-menu {
  padding: 0.4rem;
  border-radius: 14px;
  border: 1px solid var(--ms-line);
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 96%, var(--dsw-alias-label-primary));
  box-shadow: var(--ms-shadow-2);
}
.dsh-matrix-studio-account-menu button[aria-current="true"] {
  color: var(--ms-brand);
  background: var(--ms-brand-wash);
}

/* --- Chips, status pills, meta ------------------------------------ */
.dsh-matrix-studio-meta {
  gap: 0.5rem;
  padding: 0;
}
.dsh-matrix-studio-chip,
.dsh-matrix-studio-status {
  gap: 0.4rem;
  padding: 0.22rem 0.65rem;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 550;
}
.dsh-matrix-studio-chip {
  color: var(--ms-brand);
  background: var(--ms-brand-wash);
  border: 1px solid color-mix(in srgb, #6a5ae0 26%, transparent);
}
.dsh-matrix-studio-status {
  color: var(--ms-status, var(--dsw-alias-label-secondary));
  background: color-mix(in srgb, var(--ms-status, var(--dsw-alias-label-tertiary)) 14%, transparent);
  border: 1px solid color-mix(in srgb, var(--ms-status, var(--dsw-alias-label-tertiary)) 30%, transparent);
  font-weight: 620;
}
.dsh-matrix-studio-work[data-status="创作中"],
.dsh-matrix-studio-status[data-status="创作中"],
.dsh-matrix-studio-dot[data-status="创作中"],
.dsh-matrix-studio-card[data-status-card="创作中"] {
  --ms-status: var(--ms-brand);
}
.dsh-matrix-studio-work[data-status="待确认"],
.dsh-matrix-studio-status[data-status="待确认"],
.dsh-matrix-studio-dot[data-status="待确认"],
.dsh-matrix-studio-card[data-status-card="待确认"] {
  --ms-status: var(--ms-amber);
}
.dsh-matrix-studio-work[data-status="已交付"],
.dsh-matrix-studio-status[data-status="已交付"],
.dsh-matrix-studio-dot[data-status="已交付"],
.dsh-matrix-studio-card[data-status-card="已交付"] {
  --ms-status: var(--ms-accent);
}
.dsh-matrix-studio-work[data-status="待复核"],
.dsh-matrix-studio-status[data-status="待复核"],
.dsh-matrix-studio-dot[data-status="待复核"],
.dsh-matrix-studio-card[data-status-card="待复核"] {
  --ms-status: var(--ms-sky);
}
.dsh-matrix-studio-dot,
.dsh-matrix-studio-status::before {
  width: 0.42rem;
  height: 0.42rem;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ms-status, var(--dsw-alias-label-tertiary)) 18%, transparent);
}

/* --- Work board ---------------------------------------------------- */
.dsh-matrix-studio-counts-cards {
  gap: 0.6rem;
}
.dsh-matrix-studio button.dsh-matrix-studio-card {
  position: relative;
  display: grid;
  grid-template-columns: auto auto 1fr;
  align-items: center;
  gap: 0.45rem;
  min-height: 3.1rem;
  padding: 0.6rem 0.8rem;
  overflow: hidden;
  border: 1px solid var(--ms-line);
  border-radius: 14px;
  background: var(--ms-panel);
  color: var(--dsw-alias-label-secondary);
  box-shadow: var(--ms-shadow-1);
  transition: transform 150ms ease, border-color 150ms ease, background-color 150ms ease, box-shadow 150ms ease;
}
.dsh-matrix-studio button.dsh-matrix-studio-card::after {
  content: "";
  position: absolute;
  inset: 0 0 auto;
  height: 2px;
  background: var(--ms-status, var(--ms-brand));
  opacity: 0.7;
}
.dsh-matrix-studio button.dsh-matrix-studio-card:hover {
  color: var(--dsw-alias-label-primary);
  border-color: var(--ms-line-strong);
  transform: translateY(-1px);
  box-shadow: var(--ms-shadow-2);
}
.dsh-matrix-studio button.dsh-matrix-studio-card[aria-pressed="true"] {
  color: var(--dsw-alias-label-primary);
  border-color: color-mix(in srgb, var(--ms-status, var(--ms-brand)) 55%, transparent);
  background: color-mix(in srgb, var(--ms-status, var(--ms-brand)) 12%, var(--ms-panel));
  box-shadow: var(--ms-shadow-2);
}
.dsh-matrix-studio-count {
  min-width: 0;
  height: auto;
  padding: 0;
  justify-items: start;
  border-radius: 0;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-size: 1.4rem;
  font-weight: 680;
  letter-spacing: -0.03em;
}
.dsh-matrix-studio-card[aria-pressed="true"] .dsh-matrix-studio-count {
  color: var(--ms-status, var(--ms-brand));
}

/* --- Work table ---------------------------------------------------- */
.dsh-matrix-studio-board .dsh-matrix-studio-table {
  border-spacing: 0 0.45rem;
}
.dsh-matrix-studio-board .dsh-matrix-studio-table th {
  padding: 0 0.85rem 0.15rem;
  font-size: 11px;
  font-weight: 620;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio-board .dsh-matrix-studio-table td {
  padding: 0.7rem 0.85rem;
  border-bottom: 0;
  background: var(--ms-panel);
  transition: background-color 140ms ease;
}
.dsh-matrix-studio-board .dsh-matrix-studio-table td:first-child {
  border-radius: 13px 0 0 13px;
  box-shadow: inset 2.5px 0 0 transparent;
}
.dsh-matrix-studio-board .dsh-matrix-studio-table td:last-child {
  border-radius: 0 13px 13px 0;
}
.dsh-matrix-studio-board .dsh-matrix-studio-work-row:hover td {
  background: var(--ms-brand-wash);
}
.dsh-matrix-studio-board .dsh-matrix-studio-work-row:hover td:first-child {
  box-shadow: inset 2.5px 0 0 var(--ms-brand);
}
.dsh-matrix-studio-work-row[data-current="true"] td {
  background: var(--ms-brand-wash);
}
.dsh-matrix-studio-work-title {
  gap: 0.55rem;
}
.dsh-matrix-studio-work-title > button,
.dsh-matrix-studio button.dsh-matrix-studio-work {
  padding: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
  letter-spacing: -0.005em;
}
.dsh-matrix-studio button.dsh-matrix-studio-work:hover {
  color: var(--ms-brand);
  background: transparent;
}
.dsh-matrix-studio-untitled {
  color: var(--dsw-alias-label-tertiary);
}

/* --- Empty, loading ------------------------------------------------ */
.dsh-matrix-studio-empty {
  gap: 0.55rem;
  padding: 2.4rem 1.2rem;
  border: 1px dashed var(--ms-line-strong);
  border-radius: 16px;
  background:
    radial-gradient(80% 120% at 50% 0%, var(--ms-brand-wash), transparent 70%),
    var(--ms-panel);
}
.dsh-matrix-studio-empty-mark {
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  margin-bottom: 0.15rem;
  border-radius: 999px;
  color: var(--ms-brand);
  background: var(--ms-brand-wash-2);
  box-shadow: 0 0 0 6px color-mix(in srgb, #6a5ae0 7%, transparent);
}
.dsh-matrix-studio-empty .dsh-matrix-studio-muted {
  font-size: 14px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio-skeletons span {
  height: 3.1rem;
  border-radius: 13px;
  background: linear-gradient(
    90deg,
    var(--ms-panel) 0%,
    color-mix(in srgb, #6a5ae0 12%, var(--ms-panel)) 45%,
    var(--ms-panel) 100%
  );
  background-size: 220% 100%;
}

/* --- Topic card ---------------------------------------------------- */
.dsh-matrix-studio-brief {
  position: relative;
  gap: 0.6rem;
  padding: 1rem 1.05rem 1.05rem;
  overflow: hidden;
  border: 1px solid var(--ms-line);
  border-radius: 16px;
  background: linear-gradient(180deg, var(--ms-brand-wash), var(--ms-panel) 9rem);
  box-shadow: var(--ms-shadow-1);
}
.dsh-matrix-studio-brief::before {
  content: "";
  position: absolute;
  inset: 0 0 auto;
  height: 3px;
  background: linear-gradient(90deg, var(--ms-brand), var(--ms-accent) 55%, transparent);
  opacity: 0.9;
}
.dsh-matrix-studio-brief > h3 {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.02rem;
  font-weight: 650;
  letter-spacing: -0.005em;
}
.dsh-matrix-studio-brief > h3::before {
  content: "";
  flex: none;
  width: 1.6rem;
  height: 1.6rem;
  border-radius: 9px;
  background:
    radial-gradient(circle at 34% 34%, #fff 0 22%, transparent 23%),
    linear-gradient(140deg, var(--ms-brand), var(--ms-accent));
  box-shadow: 0 4px 10px -6px color-mix(in srgb, #6a5ae0 80%, transparent);
}
.dsh-matrix-studio-brief[data-brief="collapsed"] {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 0.6rem;
  padding: 0.55rem 0.65rem 0.55rem 1rem;
}
.dsh-matrix-studio-brief[data-brief="collapsed"]::before {
  inset: 0 auto 0 0;
  width: 3px;
  height: auto;
  border-radius: 16px 0 0 16px;
  background: linear-gradient(180deg, var(--ms-brand), var(--ms-accent));
}
.dsh-matrix-studio-brief-summary {
  gap: 0.5rem;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-brief-summary span {
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio-brief-summary .dsh-matrix-studio-glyph {
  color: var(--ms-brand);
}
.dsh-matrix-studio-brief-row {
  gap: 0.65rem;
}
.dsh-matrix-studio-field {
  gap: 0.32rem;
}
.dsh-matrix-studio-field > span {
  font-size: 11.5px;
  font-weight: 620;
  letter-spacing: 0.045em;
  text-transform: uppercase;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-field > input,
.dsh-matrix-studio-field > textarea,
.dsh-matrix-studio-field > select {
  height: 2.35rem;
  padding: 0.35rem 0.7rem;
  border: 1px solid var(--ms-line);
  border-radius: 10px;
  background-color: var(--ms-field);
  color: var(--dsw-alias-label-primary);
  transition: border-color 140ms ease, box-shadow 140ms ease, background-color 140ms ease;
}
.dsh-matrix-studio-field > textarea {
  height: auto;
  min-height: 4.6rem;
  padding: 0.5rem 0.7rem;
  line-height: 1.6;
}
.dsh-matrix-studio-field > input[data-field="topic"] {
  height: 2.85rem;
  font-size: 1.02rem;
  font-weight: 560;
  letter-spacing: -0.005em;
}
.dsh-matrix-studio-field > select {
  appearance: none;
  padding-right: 1.9rem;
  background-image:
    linear-gradient(45deg, transparent 50%, var(--dsw-alias-label-secondary) 50%),
    linear-gradient(135deg, var(--dsw-alias-label-secondary) 50%, transparent 50%);
  background-position: calc(100% - 15px) 53%, calc(100% - 10px) 53%;
  background-size: 5px 5px, 5px 5px;
  background-repeat: no-repeat;
  cursor: pointer;
}
.dsh-matrix-studio-field > input:hover,
.dsh-matrix-studio-field > textarea:hover,
.dsh-matrix-studio-field > select:hover {
  border-color: var(--ms-line-strong);
}
.dsh-matrix-studio-field > input:focus,
.dsh-matrix-studio-field > textarea:focus,
.dsh-matrix-studio-field > select:focus {
  outline: none;
  border-color: var(--ms-brand);
  box-shadow: var(--ms-ring);
}
.dsh-matrix-studio-brief-actions {
  gap: 0.5rem;
  padding-top: 0.3rem;
}
.dsh-matrix-studio-brief-materials {
  gap: 0.45rem;
  padding-top: 0.7rem;
  border-top: 1px dashed var(--ms-line);
}
.dsh-matrix-studio-brief-materials > header strong {
  font-size: 12px;
  font-weight: 620;
  letter-spacing: 0.03em;
}
.dsh-matrix-studio-materials li {
  gap: 0.5rem;
  padding: 0.35rem 0.55rem;
  border-radius: 9px;
  background: var(--ms-panel-2);
  border: 1px solid var(--ms-line);
}
.dsh-matrix-studio-materials li button {
  border-radius: 999px;
  width: 1.35rem;
  height: 1.35rem;
  display: grid;
  place-items: center;
}
.dsh-matrix-studio-materials li button:hover {
  color: var(--ms-rose);
  background: color-mix(in srgb, #d2495b 14%, transparent);
}

/* --- Canvas: sheet + conversation ---------------------------------- */
.dsh-matrix-studio-page {
  gap: 0.9rem;
  padding-top: 0.85rem;
}
.dsh-matrix-studio-canvas {
  grid-template-columns: minmax(0, 1.28fr) minmax(18rem, 0.92fr);
  gap: 0.95rem;
  align-items: start;
}
.dsh-matrix-studio-sheet {
  gap: 0.85rem;
  padding: 1.05rem 1.15rem 1.2rem;
  border: 1px solid var(--ms-line);
  border-radius: 18px;
  background:
    linear-gradient(180deg, var(--ms-brand-wash), transparent 6rem),
    var(--ms-panel);
  box-shadow: var(--ms-shadow-1);
}
.dsh-matrix-studio-sheet-head {
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.5rem 0.85rem;
  padding-bottom: 0.8rem;
  border-bottom: 1px dashed var(--ms-line);
}
.dsh-matrix-studio-sheet-title {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  min-width: 0;
}
.dsh-matrix-studio-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 10.5px;
  font-weight: 680;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--ms-brand);
}
.dsh-matrix-studio-eyebrow .dsh-matrix-studio-glyph {
  opacity: 0.9;
}
.dsh-matrix-studio-sheet h2 {
  font-size: 1.32rem;
  font-weight: 660;
  letter-spacing: -0.018em;
  line-height: 1.3;
  overflow-wrap: anywhere;
}
.dsh-matrix-studio-sheet h3 {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 11px;
  font-weight: 680;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-sheet h3::before {
  content: "";
  flex: none;
  width: 0.36rem;
  height: 0.36rem;
  border-radius: 999px;
  background: var(--ms-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, #0f9d8b 16%, transparent);
}
.dsh-matrix-studio-note {
  gap: 0.2rem;
}
.dsh-matrix-studio-block {
  padding: 0.45rem 0.7rem;
  border: 1px solid transparent;
  border-radius: 10px;
  line-height: 1.75;
  transition: background-color 140ms ease, border-color 140ms ease, box-shadow 140ms ease;
}
.dsh-matrix-studio-block:hover {
  background: var(--ms-panel-2);
  border-color: var(--ms-line);
}
.dsh-matrix-studio-block[aria-pressed="true"] {
  background: var(--ms-brand-wash);
  border-color: color-mix(in srgb, #6a5ae0 34%, transparent);
  box-shadow: inset 3px 0 0 var(--ms-brand);
}
.dsh-matrix-studio-block-wrap[data-kind="title"] .dsh-matrix-studio-block {
  font-size: 1.16rem;
  letter-spacing: -0.012em;
}
.dsh-matrix-studio-suggest {
  gap: 0.5rem;
  padding: 0.7rem 0.8rem;
  border: 1px solid color-mix(in srgb, #6a5ae0 30%, transparent);
  border-radius: 12px;
  background: var(--ms-brand-wash);
  box-shadow: inset 3px 0 0 var(--ms-brand);
}
.dsh-matrix-studio-suggest[data-state="stale"] {
  border-color: color-mix(in srgb, #d99b2b 38%, transparent);
  background: color-mix(in srgb, #d99b2b 12%, var(--dsw-alias-bg-base));
  box-shadow: inset 3px 0 0 var(--ms-amber);
}
.dsh-matrix-studio-evidence-block {
  gap: 0.5rem;
  padding-top: 0.75rem;
  border-top: 1px dashed var(--ms-line);
}
.dsh-matrix-studio-evidence li {
  gap: 0.55rem;
  padding: 0.55rem 0.75rem;
  border-radius: 10px;
  background: var(--ms-panel-2);
  border: 1px solid var(--ms-line);
}
.dsh-matrix-studio-evidence .dsh-matrix-studio-glyph {
  color: var(--ms-accent);
}
.dsh-matrix-studio-versions {
  gap: 0.45rem;
  padding: 0 0 0.6rem;
  border-bottom: 1px dashed var(--ms-line);
  background: transparent;
}
.dsh-matrix-studio-version {
  padding: 0.2rem 0.68rem;
  border: 1px solid var(--ms-line);
  border-radius: 999px;
  background: var(--ms-panel);
  font-size: 11.5px;
  font-weight: 550;
  color: var(--dsw-alias-label-secondary);
  transition: color 140ms ease, border-color 140ms ease, background-color 140ms ease;
}
.dsh-matrix-studio-version:hover {
  color: var(--ms-brand);
  border-color: color-mix(in srgb, #6a5ae0 45%, transparent);
  background: var(--ms-brand-wash);
}
.dsh-matrix-studio-version[data-current="true"] {
  color: var(--ms-on-brand);
  border-color: transparent;
  background: linear-gradient(135deg, var(--ms-brand), var(--ms-brand-deep));
  box-shadow: 0 6px 14px -10px color-mix(in srgb, #6a5ae0 90%, transparent);
}
.dsh-matrix-studio-version[data-current="true"]:hover {
  color: var(--ms-on-brand);
  background: linear-gradient(135deg, var(--ms-brand), var(--ms-brand-deep));
}

/* --- Phone preview ------------------------------------------------- */
.dsh-matrix-studio-device-wrap {
  gap: 0.6rem;
  padding: 0.75rem 0 0.2rem;
  border-top: 1px dashed var(--ms-line);
}
.dsh-matrix-studio-device-controls label {
  padding: 0.15rem 0.55rem;
  border: 1px solid var(--ms-line);
  border-radius: 999px;
  background: var(--ms-panel);
  font-size: 11.5px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-device-controls select {
  font: inherit;
  color: var(--dsw-alias-label-primary);
  background: transparent;
  border: 0;
  cursor: pointer;
}
.dsh-matrix-studio-device-controls select:focus-visible {
  outline: none;
  color: var(--ms-brand);
}
.dsh-matrix-studio-device {
  border: 1px solid var(--ms-line);
  border-radius: 28px;
  box-shadow: 0 24px 48px -28px rgb(24 16 56 / 55%), 0 2px 6px rgb(24 16 56 / 10%);
}
.dsh-matrix-studio-device-notch {
  opacity: 0.16;
}

/* --- Conversation panel -------------------------------------------- */
.dsh-matrix-studio-talk {
  position: sticky;
  top: 0;
  gap: 0.7rem;
  padding: 0.9rem 0.95rem 1rem;
  border: 1px solid var(--ms-line);
  border-radius: 18px;
  background: linear-gradient(180deg, var(--ms-brand-wash), var(--ms-panel) 9rem);
  box-shadow: var(--ms-shadow-1);
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-talk {
  position: static;
}
.dsh-matrix-studio-talk-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding-bottom: 0.6rem;
  border-bottom: 1px solid var(--ms-line);
}
.dsh-matrix-studio-talk-title {
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  font-size: 13px;
  font-weight: 650;
  letter-spacing: -0.005em;
}
.dsh-matrix-studio-talk-title .dsh-matrix-studio-glyph {
  color: var(--ms-brand);
}
.dsh-matrix-studio-talk-state {
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  font-size: 11px;
  font-weight: 550;
  letter-spacing: 0.02em;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio-pulse {
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 999px;
  background: var(--ms-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, #0f9d8b 18%, transparent);
}
.dsh-matrix-studio-talk-state[data-streaming="true"] .dsh-matrix-studio-pulse {
  background: var(--ms-amber);
  box-shadow: 0 0 0 3px color-mix(in srgb, #d99b2b 20%, transparent);
  animation: dsh-matrix-studio-pulse 1.2s ease-in-out infinite;
}
@keyframes dsh-matrix-studio-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.45; transform: scale(0.78); }
}
.dsh-matrix-studio-talk[data-talk="live"] .dsh-matrix-studio-transcript {
  gap: 0.55rem;
  min-height: 4rem;
  max-height: 30rem;
  padding-right: 0.15rem;
}
.dsh-matrix-studio-live-row {
  padding: 0.55rem 0.72rem;
  border-radius: 13px;
  font-size: 13px;
  line-height: 1.66;
}
.dsh-matrix-studio-live-row.dsh-matrix-studio-live-mine {
  max-width: 92%;
  color: var(--ms-on-brand);
  background: linear-gradient(135deg, var(--ms-brand), var(--ms-brand-deep));
  border-bottom-right-radius: 4px;
  box-shadow: 0 10px 22px -16px color-mix(in srgb, #6a5ae0 85%, transparent);
}
.dsh-matrix-studio-live-row.dsh-matrix-studio-live-assistant {
  border: 1px solid var(--ms-line);
  border-bottom-left-radius: 4px;
  background: var(--ms-panel-2);
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio-live-row.dsh-matrix-studio-live-tool {
  padding: 0.2rem 0.6rem;
  border: 0;
  border-left: 2px solid color-mix(in srgb, #0f9d8b 45%, transparent);
  border-radius: 0 8px 8px 0;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11.5px;
}
.dsh-matrix-studio-quote {
  padding: 0.3rem 0.35rem 0.3rem 0.75rem;
  border: 1px solid color-mix(in srgb, #6a5ae0 28%, transparent);
  background: var(--ms-brand-wash);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.dsh-matrix-studio-quote button {
  padding: 0.15rem 0.5rem;
  border-radius: 999px;
  font-size: 11.5px;
}
.dsh-matrix-studio-ask {
  gap: 0.4rem;
}
.dsh-matrix-studio-ask > span {
  font-size: 11px;
  font-weight: 650;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *) {
  min-height: 4.2rem;
  padding: 0.6rem 0.75rem;
  border: 1px solid var(--ms-line);
  border-radius: 12px;
  background: var(--ms-field);
  line-height: 1.6;
  transition: border-color 140ms ease, box-shadow 140ms ease;
}
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *):hover {
  border-color: var(--ms-line-strong);
}
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *):focus,
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *):focus-visible {
  outline: none;
  border-color: var(--ms-brand);
  box-shadow: var(--ms-ring);
}
.dsh-matrix-studio-actions {
  gap: 0.45rem;
}
.dsh-matrix-studio-actions > button:not(.dsh-matrix-studio-primary) {
  border: 1px solid var(--ms-line);
  background: var(--ms-panel);
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-actions > button:not(.dsh-matrix-studio-primary):hover {
  color: var(--dsw-alias-label-primary);
  border-color: var(--ms-line-strong);
}

/* --- Alerts, banners, hints ---------------------------------------- */
.dsh-matrix-studio-hint {
  font-size: 11.5px;
  line-height: 1.55;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio-muted {
  font-size: 13px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio-alert {
  gap: 0.45rem;
  padding: 0.6rem 0.75rem;
  border: 1px solid color-mix(in srgb, #d99b2b 38%, transparent);
  border-left-width: 3px;
  border-radius: 10px;
  background: color-mix(in srgb, #d99b2b 11%, var(--dsw-alias-bg-base));
  font-size: 12.5px;
}
.dsh-matrix-studio-alert .dsh-matrix-studio-glyph {
  color: var(--ms-amber);
}
.dsh-matrix-studio-banner {
  padding: 0.8rem 0.95rem;
  border-radius: 12px;
  box-shadow: inset 3px 0 0 var(--ms-line-strong);
}
.dsh-matrix-studio-banner[data-tone="ok"] {
  box-shadow: inset 3px 0 0 var(--ms-accent);
  background: color-mix(in srgb, #0f9d8b 12%, transparent);
}
.dsh-matrix-studio-banner[data-tone="warn"] {
  box-shadow: inset 3px 0 0 var(--ms-amber);
  background: color-mix(in srgb, #d99b2b 12%, transparent);
}

/* --- Config, dialog, sources --------------------------------------- */
.dsh-matrix-studio .dsh-matrix-studio-section {
  padding: 1rem 1.05rem 1.1rem;
  border: 1px solid var(--ms-line);
  border-radius: 16px;
  background: var(--ms-panel);
  box-shadow: var(--ms-shadow-1);
}
.dsh-matrix-studio .dsh-matrix-studio-section h3 {
  font-size: 1rem;
  font-weight: 650;
}
.dsh-matrix-studio .dsh-matrix-studio-dialog {
  border: 1px solid var(--ms-line);
  border-radius: 16px;
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 97%, var(--dsw-alias-label-primary));
  box-shadow: var(--ms-shadow-2);
}
.dsh-matrix-studio .dsh-matrix-studio-dialog-title {
  font-size: 1.05rem;
  font-weight: 650;
}
.dsh-matrix-studio .dsh-matrix-studio-dialog label > span {
  font-size: 11.5px;
  font-weight: 620;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio .dsh-matrix-studio-dialog input {
  border: 1px solid var(--ms-line);
  border-radius: 10px;
  background: var(--ms-field);
}
.dsh-matrix-studio .dsh-matrix-studio-dialog input:focus {
  outline: none;
  border-color: var(--ms-brand);
  box-shadow: var(--ms-ring);
}
.dsh-matrix-studio .dsh-matrix-studio-stat {
  border: 1px solid var(--ms-line);
  border-radius: 14px;
  background: linear-gradient(180deg, var(--ms-panel-2), var(--ms-panel));
  box-shadow: var(--ms-shadow-1);
}
.dsh-matrix-studio .dsh-matrix-studio-stat-icon {
  color: var(--ms-brand);
  background: var(--ms-brand-wash);
  border-radius: 10px;
}
.dsh-matrix-studio .dsh-matrix-studio-tool-row {
  padding: 0.55rem 0;
  border-bottom: 1px dashed var(--ms-line);
}
.dsh-matrix-studio .dsh-matrix-studio-search {
  border: 1px solid var(--ms-line);
  border-radius: 999px;
  background: var(--ms-field);
}
.dsh-matrix-studio .dsh-matrix-studio-search:focus-within {
  border-color: var(--ms-brand);
  box-shadow: var(--ms-ring);
}
.dsh-matrix-studio input:not(.ms-doc-chat-native *),
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *),
.dsh-matrix-studio select:not(.ms-doc-chat-native *) {
  font-family: inherit;
}
.dsh-matrix-studio input:not(.ms-doc-chat-native *)::placeholder,
.dsh-matrix-studio textarea:not(.ms-doc-chat-native *)::placeholder {
  color: color-mix(in srgb, var(--dsw-alias-label-tertiary) 82%, transparent);
}

/* --- Narrow panels -------------------------------------------------- */
@media (max-width: 860px) {
  .dsh-matrix-studio-canvas {
    grid-template-columns: minmax(0, 1fr);
  }
  .dsh-matrix-studio-talk {
    position: static;
  }
  .dsh-matrix-studio[data-layout="split"] .dsh-matrix-studio-catalog {
    flex-basis: 11.5rem;
    width: 11.5rem;
  }
}
`;
/** The creation workspace restyle is appended last so it wins over the skeleton. */
export const studioCss = `${baseCss}\n${createWorkspaceCss}\n${wxStyles}`;
let installed = false;
export function ensureStyles() {
    if (installed || typeof document === 'undefined')
        return;
    const current = document.querySelector('style[data-dsh-matrix-studio]');
    if (current !== null) {
        if (current.textContent !== studioCss)
            current.textContent = studioCss;
        installed = true;
        return;
    }
    const style = document.createElement('style');
    style.dataset.matrixStudio = '';
    style.textContent = studioCss;
    document.head.appendChild(style);
    installed = true;
}
//# sourceMappingURL=styles.js.map