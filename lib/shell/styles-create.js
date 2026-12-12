/**
 * The creation workspace.
 *
 * Adaptive editorial surface built from host design tokens so light and dark
 * themes both feel cohesive, calm, and focused. Key principles:
 * - Unified neutral surfaces with restrained WeChat emerald & studio iris accents
 * - Clear visual hierarchy: identity stepper -> topic card -> sheet & assistant
 * - Progressive disclosure for optional materials and pre-draft delivery settings
 */
export const createWorkspaceCss = `
/* --- Palette & surface tokens -------------------------------------- */
.dsh-matrix-studio {
  --ms-iris: #6a5ae0;
  --ms-iris-2: #8a7bff;
  --ms-iris-ink: color-mix(in srgb, #6a5ae0 85%, var(--dsw-alias-label-primary));
  --ms-teal: #0f9d8b;
  --ms-amber-2: #d99b2b;
  --ms-rose-2: #d2495b;
  --ms-wx: #07c160;
  --ms-wx-deep: #059e4e;
  --ms-xhs: #ff3557;
  --ms-surface: color-mix(in srgb, var(--dsw-alias-label-primary) 2.5%, var(--dsw-alias-bg-base));
  --ms-surface-2: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, var(--dsw-alias-bg-base));
  --ms-surface-3: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, var(--dsw-alias-bg-base));
  --ms-card: var(--ms-surface);
  --ms-card-2: var(--ms-surface-2);
  --ms-card-line: color-mix(in srgb, var(--dsw-alias-label-primary) 11%, transparent);
  --ms-card-line-strong: color-mix(in srgb, var(--dsw-alias-label-primary) 20%, transparent);
  --ms-channel-wash: color-mix(in srgb, var(--ms-channel, var(--ms-iris)) 10%, var(--dsw-alias-bg-base));
  background:
    radial-gradient(90% 50% at 6% -12%, color-mix(in srgb, #6a5ae0 8%, transparent), transparent 60%),
    radial-gradient(65% 40% at 100% -8%, color-mix(in srgb, #07c160 6%, transparent), transparent 58%),
    var(--dsw-alias-bg-base);
}
.dsh-matrix-studio .dsh-matrix-studio-desk {
  background: linear-gradient(180deg, var(--ms-surface), var(--dsw-alias-bg-base) 14rem);
}
.dsh-matrix-studio .dsh-matrix-studio-page.dsh-matrix-studio-create {
  gap: 0.85rem;
  padding-top: 0.65rem;
}
.dsh-matrix-studio .dsh-matrix-studio-page.dsh-matrix-studio-create[data-channel="wx"] {
  --ms-channel: var(--ms-wx);
}
.dsh-matrix-studio .dsh-matrix-studio-page.dsh-matrix-studio-create[data-channel="xhs"] {
  --ms-channel: var(--ms-xhs);
}

/* --- Accessibility helper ------------------------------------------ */
.dsh-matrix-studio .dsh-matrix-studio-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

/* --- Identity band: channel, title, status, progress --------------- */
.dsh-matrix-studio .dsh-matrix-studio-create-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1.1rem;
  padding: 0.7rem 0.95rem;
  border-radius: 14px;
  border: 1px solid var(--ms-card-line);
  background:
    linear-gradient(115deg, color-mix(in srgb, var(--ms-channel, var(--ms-iris)) 9%, transparent), transparent 46%),
    var(--ms-surface);
}
.dsh-matrix-studio .dsh-matrix-studio-create-id {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  min-width: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-channel-badge {
  display: grid;
  place-items: center;
  flex: none;
  width: 2.15rem;
  height: 2.15rem;
  border-radius: 11px;
  color: #fff;
  background: linear-gradient(145deg, var(--ms-channel, var(--ms-iris)), color-mix(in srgb, var(--ms-channel, var(--ms-iris)) 74%, #000));
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 24%),
    0 6px 14px -8px color-mix(in srgb, var(--ms-channel, var(--ms-iris)) 75%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-create-who {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.16rem;
  min-width: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-create-title {
  max-width: 24rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  font-weight: 650;
  letter-spacing: -0.01em;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-create-meta {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
}
.dsh-matrix-studio .dsh-matrix-studio-create-kicker {
  font-size: 11.5px;
  font-weight: 550;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio .dsh-matrix-studio-create-account {
  color: var(--dsw-alias-label-primary);
  font-weight: 600;
}
.dsh-matrix-studio .dsh-matrix-studio-create-meta .dsh-matrix-studio-status {
  padding: 0.1rem 0.5rem 0.1rem 0.42rem;
  font-size: 11px;
}

/* --- Progress stepper ---------------------------------------------- */
.dsh-matrix-studio .dsh-matrix-studio-steps {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.dsh-matrix-studio .dsh-matrix-studio-step {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.2rem 0.52rem 0.2rem 0.26rem;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 550;
  color: var(--dsw-alias-label-tertiary);
  background: transparent;
  transition: background-color 140ms ease, color 140ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-step + .dsh-matrix-studio-step::before {
  content: "";
  width: 0.75rem;
  height: 1px;
  margin-left: -0.35rem;
  margin-right: 0.05rem;
  background: var(--ms-card-line-strong);
}
.dsh-matrix-studio .dsh-matrix-studio-step-dot {
  display: grid;
  place-items: center;
  flex: none;
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-tertiary);
  background: var(--ms-surface-3);
}
.dsh-matrix-studio .dsh-matrix-studio-step[data-state="done"] {
  color: var(--ms-teal);
}
.dsh-matrix-studio .dsh-matrix-studio-step[data-state="done"] .dsh-matrix-studio-step-dot {
  color: #fff;
  background: var(--ms-teal);
}
.dsh-matrix-studio .dsh-matrix-studio-step[data-state="now"] {
  color: var(--dsw-alias-label-primary);
  font-weight: 620;
  background: color-mix(in srgb, var(--ms-channel, var(--ms-iris)) 12%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-step[data-state="now"] .dsh-matrix-studio-step-dot {
  color: #fff;
  background: var(--ms-channel, var(--ms-iris));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ms-channel, var(--ms-iris)) 18%, transparent);
}

/* --- Topic card ---------------------------------------------------- */
.dsh-matrix-studio .dsh-matrix-studio-brief {
  gap: 0.75rem;
  padding: 1rem 1.1rem 1.05rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 16px;
  background: var(--ms-surface);
  box-shadow: var(--ms-shadow-1);
}
.dsh-matrix-studio .dsh-matrix-studio-brief::before {
  background: linear-gradient(90deg, var(--ms-iris), var(--ms-wx) 60%, transparent);
  height: 2.5px;
  opacity: 0.85;
}
.dsh-matrix-studio .dsh-matrix-studio-brief[data-brief="collapsed"] {
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  gap: 0.65rem;
  padding: 0.55rem 0.7rem 0.55rem 0.85rem;
  background: var(--ms-surface);
}
.dsh-matrix-studio .dsh-matrix-studio-brief[data-brief="collapsed"]::before {
  background: var(--ms-iris);
}
.dsh-matrix-studio .dsh-matrix-studio-brief-mark {
  display: grid;
  place-items: center;
  flex: none;
  width: 2rem;
  height: 2rem;
  border-radius: 10px;
  color: #fff;
  background: linear-gradient(140deg, var(--ms-iris), var(--ms-iris-2));
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 26%),
    0 6px 14px -8px color-mix(in srgb, #6a5ae0 75%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-brief[data-brief="collapsed"] .dsh-matrix-studio-brief-mark {
  width: 1.7rem;
  height: 1.7rem;
  border-radius: 8px;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-head {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-intro {
  flex: 1 1 auto;
  min-width: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-head h3,
.dsh-matrix-studio .dsh-matrix-studio-brief-head p {
  margin: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-head h3 {
  font-size: 15px;
  font-weight: 660;
  letter-spacing: -0.01em;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-brief-head .dsh-matrix-studio-hint {
  margin-top: 0.1rem;
  font-size: 12px;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-required {
  flex: none;
  padding: 0.14rem 0.55rem;
  border: 1px solid color-mix(in srgb, var(--ms-iris) 28%, transparent);
  border-radius: 999px;
  color: var(--ms-iris-ink);
  background: color-mix(in srgb, var(--ms-iris) 10%, transparent);
  font-size: 10.5px;
  font-weight: 650;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-summary {
  flex: 1 1 auto;
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  min-width: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-summary-label {
  flex: none;
  font-size: 10.5px;
  font-weight: 680;
  letter-spacing: 0.06em;
  color: var(--ms-iris-ink);
}
.dsh-matrix-studio .dsh-matrix-studio-brief-summary span[data-brief-topic] {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-brief-tags {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 0.3rem;
  flex: none;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-tag {
  padding: 0.12rem 0.5rem;
  border-radius: 999px;
  border: 1px solid var(--ms-card-line);
  background: var(--ms-surface-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-weight: 550;
}
.dsh-matrix-studio .dsh-matrix-studio-brief[data-brief="collapsed"] > button {
  flex: none;
  padding: 0.28rem 0.7rem;
  border-radius: 999px;
  border: 1px solid var(--ms-card-line);
  background: var(--ms-surface-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
}
.dsh-matrix-studio .dsh-matrix-studio-brief[data-brief="collapsed"] > button:hover {
  color: var(--ms-iris-ink);
  border-color: color-mix(in srgb, var(--ms-iris) 40%, transparent);
  background: color-mix(in srgb, var(--ms-iris) 10%, transparent);
}

/* --- Brief fields & pill picks ------------------------------------- */
.dsh-matrix-studio .dsh-matrix-studio-brief .dsh-matrix-studio-field {
  gap: 0.32rem;
}
.dsh-matrix-studio .dsh-matrix-studio-brief .dsh-matrix-studio-field > span {
  font-size: 11.5px;
  font-weight: 620;
  letter-spacing: 0.02em;
  text-transform: none;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio .dsh-matrix-studio-field-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.dsh-matrix-studio .dsh-matrix-studio-char-count {
  font-size: 11px;
  font-weight: 550;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-matrix-studio .dsh-matrix-studio-char-count[data-over="true"] {
  color: var(--ms-rose-2);
  font-weight: 650;
}
.dsh-matrix-studio .dsh-matrix-studio-brief .dsh-matrix-studio-field > input,
.dsh-matrix-studio .dsh-matrix-studio-brief .dsh-matrix-studio-field > textarea {
  padding: 0.5rem 0.72rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 10px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 1.5;
  transition: border-color 140ms ease, box-shadow 140ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-brief .dsh-matrix-studio-field-topic > input {
  height: auto;
  padding: 0.65rem 0.85rem;
  font-size: 15px;
  font-weight: 560;
  border-color: var(--ms-card-line-strong);
}
.dsh-matrix-studio .dsh-matrix-studio-brief .dsh-matrix-studio-field > textarea {
  min-height: 3.6rem;
}
.dsh-matrix-studio .dsh-matrix-studio-brief .dsh-matrix-studio-field > input:hover,
.dsh-matrix-studio .dsh-matrix-studio-brief .dsh-matrix-studio-field > textarea:hover {
  border-color: var(--ms-card-line-strong);
}
.dsh-matrix-studio .dsh-matrix-studio-brief .dsh-matrix-studio-field > input:focus,
.dsh-matrix-studio .dsh-matrix-studio-brief .dsh-matrix-studio-field > textarea:focus {
  outline: none;
  border-color: var(--ms-iris);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ms-iris) 16%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-brief-picks {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem 1rem;
}
.dsh-matrix-studio .dsh-matrix-studio-pill-group {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}
.dsh-matrix-studio .dsh-matrix-studio-pill-pick {
  padding: 0.28rem 0.68rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 999px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-weight: 550;
  line-height: 1.35;
  transition: background-color 130ms ease, border-color 130ms ease, color 130ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-pill-pick:hover {
  color: var(--dsw-alias-label-primary);
  border-color: var(--ms-card-line-strong);
  background: var(--ms-surface-2);
}
.dsh-matrix-studio .dsh-matrix-studio-pill-pick[aria-pressed="true"] {
  color: var(--ms-iris-ink);
  border-color: color-mix(in srgb, var(--ms-iris) 45%, transparent);
  background: color-mix(in srgb, var(--ms-iris) 11%, var(--dsw-alias-bg-base));
  font-weight: 620;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
  gap: 0.75rem;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-note {
  margin: 0;
}

/* --- Materials disclosure ------------------------------------------ */
.dsh-matrix-studio .dsh-matrix-studio-brief-materials {
  padding-top: 0.15rem;
  border-top: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-materials > summary {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.5rem 0 0.25rem;
  border-top: 1px dashed var(--ms-card-line);
  list-style: none;
  cursor: pointer;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-materials > summary::-webkit-details-marker {
  display: none;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-materials > summary::before {
  content: "+";
  display: grid;
  place-items: center;
  width: 1.15rem;
  height: 1.15rem;
  border-radius: 999px;
  color: var(--ms-teal);
  background: color-mix(in srgb, var(--ms-teal) 13%, transparent);
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-materials[open] > summary::before {
  content: "−";
}
.dsh-matrix-studio .dsh-matrix-studio-brief-materials-title {
  font-size: 12px;
  font-weight: 620;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-brief-materials-add {
  margin-left: auto;
  color: var(--ms-teal);
  font-size: 11.5px;
  font-weight: 600;
  opacity: 0.75;
  transition: opacity 140ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-materials > summary:hover .dsh-matrix-studio-brief-materials-add {
  opacity: 1;
}
.dsh-matrix-studio .dsh-matrix-studio-material-row {
  gap: 0.4rem;
  margin-top: 0.3rem;
}
.dsh-matrix-studio .dsh-matrix-studio-material-row input[data-field="material-link"] {
  flex: 1 1 14rem;
  min-width: 0;
  padding: 0.45rem 0.7rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 10px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-size: 12.5px;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 0.75rem;
  padding-top: 0.35rem;
  border-top: 1px solid var(--ms-card-line);
}
.dsh-matrix-studio .dsh-matrix-studio-brief-defaults {
  flex: 1 1 12rem;
  margin: 0;
  font-size: 11.5px;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-actions {
  display: flex;
  gap: 0.45rem;
  align-items: center;
  margin-left: auto;
  padding-top: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-actions > button {
  padding: 0.42rem 0.9rem;
  border-radius: 999px;
  border: 1px solid var(--ms-card-line);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-secondary);
  font-size: 12.5px;
  font-weight: 600;
}
.dsh-matrix-studio .dsh-matrix-studio-brief-actions > button:hover:not(:disabled) {
  color: var(--dsw-alias-label-primary);
  border-color: var(--ms-card-line-strong);
  background: var(--ms-surface-2);
}
.dsh-matrix-studio .dsh-matrix-studio-brief-actions > button.dsh-matrix-studio-primary {
  border-color: transparent;
  color: #fff;
  padding: 0.45rem 1.15rem;
  background: linear-gradient(135deg, var(--ms-iris), var(--ms-iris-2));
  box-shadow: 0 2px 6px rgb(40 24 100 / 16%), 0 10px 20px -12px color-mix(in srgb, #6a5ae0 85%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-brief-actions > button.dsh-matrix-studio-primary:hover:not(:disabled) {
  color: #fff;
  filter: brightness(1.06);
  transform: translateY(-1px);
}
.dsh-matrix-studio .dsh-matrix-studio-brief-actions > button.dsh-matrix-studio-primary:disabled {
  opacity: 0.45;
  transform: none;
  box-shadow: none;
}

/* --- Canvas columns ------------------------------------------------ */
.dsh-matrix-studio .dsh-matrix-studio-canvas {
  grid-template-columns: minmax(19rem, 0.84fr) minmax(0, 1.16fr);
  gap: 0.9rem;
  align-items: start;
}
.dsh-matrix-studio .dsh-matrix-studio-canvas > .dsh-matrix-studio-talk {
  order: 1;
}
.dsh-matrix-studio .dsh-matrix-studio-canvas > .dsh-matrix-studio-canvas-main {
  order: 2;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  min-width: 0;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-canvas {
  grid-template-columns: minmax(0, 1fr);
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-canvas > .dsh-matrix-studio-canvas-main {
  order: 1;
}
.dsh-matrix-studio[data-layout="stack"] .dsh-matrix-studio-canvas > .dsh-matrix-studio-talk {
  order: 2;
  position: static;
  height: auto;
  min-height: 0;
  max-height: none;
}

/* --- Paper sheet --------------------------------------------------- */
.dsh-matrix-studio .dsh-matrix-studio-canvas .dsh-matrix-studio-sheet {
  gap: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--ms-card-line);
  border-radius: 16px;
  background: var(--ms-surface);
  box-shadow: var(--ms-shadow-1);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 0.85rem;
  padding: 0.65rem 1.05rem;
  border-bottom: 1px solid var(--ms-card-line);
  background: var(--ms-surface-2);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-title {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 0.55rem;
  min-width: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-count {
  flex: none;
  padding: 0.12rem 0.5rem;
  border-radius: 999px;
  border: 1px solid var(--ms-card-line);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-weight: 550;
  font-variant-numeric: tabular-nums;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-head .dsh-matrix-studio-work-actions {
  flex: none;
  display: inline-flex;
  gap: 0.15rem;
  padding: 0.14rem;
  border-radius: 999px;
  border: 1px solid var(--ms-card-line);
  background: var(--dsw-alias-bg-base);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-head .dsh-matrix-studio-work-actions button {
  min-height: 1.55rem;
  padding: 0.12rem 0.62rem;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
  font-weight: 580;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-head .dsh-matrix-studio-work-actions button:hover {
  background: var(--ms-surface-2);
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-head .dsh-matrix-studio-work-actions button.dsh-matrix-studio-danger {
  color: var(--ms-rose-2);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-head .dsh-matrix-studio-work-actions button.dsh-matrix-studio-danger:hover {
  background: color-mix(in srgb, var(--ms-rose-2) 12%, transparent);
}

/* --- Sheet view switch --------------------------------------------- */
.dsh-matrix-studio .dsh-matrix-studio-sheet-view {
  display: inline-flex;
  align-items: center;
  gap: 0.14rem;
  padding: 0.16rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 999px;
  background: var(--dsw-alias-bg-base);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-view > button {
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
  min-height: 1.55rem;
  padding: 0.12rem 0.68rem;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-view > button:hover {
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-view > button[aria-selected="true"] {
  color: var(--dsw-alias-label-primary);
  background: var(--ms-surface-2);
  box-shadow: 0 1px 2px rgb(0 0 0 / 8%);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-view > button[data-view="preview"][aria-selected="true"] .dsh-matrix-studio-glyph {
  color: var(--ms-wx);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-body {
  min-width: 0;
}
/* A quiet desk under the page, so the draft reads as a document, not a form. */
.dsh-matrix-studio .dsh-matrix-studio-sheet-body[data-sheet-view="draft"] {
  padding: 0.8rem 0.85rem 1rem;
  background:
    radial-gradient(90% 60% at 50% 0%, color-mix(in srgb, var(--ms-iris) 4%, transparent), transparent 70%),
    var(--ms-surface-2);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-body[data-sheet-view="preview"] {
  overflow-x: auto;
  padding: 0.35rem 0.4rem 0.6rem;
  background: var(--ms-surface-2);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-body[data-sheet-view="preview"] .dsh-matrix-studio-device-wrap {
  padding: 0.55rem 0.8rem 1rem;
  border-top: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-body[data-sheet-view="preview"] .dsh-matrix-studio-device-controls {
  padding-top: 0.25rem;
  border-top: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-body[data-sheet-view="preview"] .dsh-matrix-studio-device {
  margin: 0.4rem auto 0;
}

/* --- Note / Article body ------------------------------------------- */
.dsh-matrix-studio .dsh-matrix-studio-sheet .dsh-matrix-studio-note[data-layout="wx"] {
  max-width: 760px;
  margin: 0 auto;
  padding: 1.6rem 1.5rem 2rem;
  border: 1px solid color-mix(in srgb, var(--ms-card-line) 86%, transparent);
  border-radius: 12px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  box-shadow: 0 1px 2px rgb(16 24 40 / 4%), 0 22px 48px -38px rgb(16 24 40 / 40%);
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"],
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block-wrap {
  gap: 0.18rem;
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block {
  padding: 0.32rem 0.55rem;
  border-radius: 8px;
  border: 1px solid transparent;
  color: var(--dsw-alias-label-primary);
  font-size: 14.5px;
  line-height: 1.85;
  letter-spacing: 0.005em;
  text-align: left;
  white-space: pre-wrap;
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block:hover {
  background: color-mix(in srgb, var(--ms-iris) 6%, transparent);
  border-color: color-mix(in srgb, var(--ms-iris) 18%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block[aria-pressed="true"] {
  background: color-mix(in srgb, var(--ms-iris) 11%, transparent);
  border-color: color-mix(in srgb, var(--ms-iris) 32%, transparent);
  box-shadow: inset 3px 0 0 var(--ms-iris);
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block-wrap[data-kind="title"] .dsh-matrix-studio-block {
  font-size: 1.6rem;
  font-weight: 700;
  line-height: 1.38;
  letter-spacing: -0.018em;
  padding-bottom: 0.6rem;
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block-wrap[data-kind="digest"] .dsh-matrix-studio-block {
  color: var(--dsw-alias-label-secondary);
  font-size: 12.5px;
  line-height: 1.65;
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block-wrap[data-kind="heading"] .dsh-matrix-studio-block {
  margin-top: 1rem;
  padding-top: 0.5rem;
  border-top: 1px solid color-mix(in srgb, var(--ms-card-line) 70%, transparent);
  border-radius: 0;
  font-size: 1.1rem;
  font-weight: 680;
  line-height: 1.55;
  letter-spacing: -0.005em;
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block-wrap[data-kind="quote"] .dsh-matrix-studio-block {
  border-left: 3px solid var(--ms-iris);
  border-radius: 0 8px 8px 0;
  background: color-mix(in srgb, var(--ms-iris) 6%, transparent);
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block-wrap[data-kind="source"] .dsh-matrix-studio-block,
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-block-wrap[data-kind="list"] .dsh-matrix-studio-block {
  color: var(--dsw-alias-label-secondary);
  font-size: 12.5px;
  line-height: 1.7;
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-cover {
  min-height: 4.5rem;
  border: 1px dashed var(--ms-card-line-strong);
  border-radius: 10px;
  background: var(--ms-surface);
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="wx"] .dsh-matrix-studio-cover .dsh-matrix-studio-block {
  justify-content: center;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
}

/* --- Empty sheet state --------------------------------------------- */
.dsh-matrix-studio .dsh-matrix-studio-sheet-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 0.4rem;
  padding: 2.3rem 1.25rem;
  border: 1px dashed var(--ms-card-line);
  border-radius: 12px;
  background: var(--ms-surface);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-empty-mark {
  display: grid;
  place-items: center;
  width: 2.6rem;
  height: 2.6rem;
  margin-bottom: 0.2rem;
  border-radius: 12px;
  color: var(--ms-iris-ink);
  background: color-mix(in srgb, var(--ms-iris) 10%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-empty-title {
  margin: 0;
  font-size: 13.5px;
  font-weight: 620;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet-empty .dsh-matrix-studio-hint {
  max-width: 22rem;
}

/* --- Versions & Evidence ------------------------------------------- */
.dsh-matrix-studio .dsh-matrix-studio-versions {
  margin: 0;
  padding: 0.55rem 1.05rem;
  border-bottom: 1px solid var(--ms-card-line);
  background: var(--ms-surface);
}
.dsh-matrix-studio .dsh-matrix-studio-note[data-layout="xhs"] {
  margin: 0.85rem 1rem 0.4rem;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet .dsh-matrix-studio-evidence-block {
  margin: 0.5rem 1.05rem 0.25rem;
}

/* --- Draft Gate & Progressive Fold --------------------------------- */
.dsh-matrix-studio .dsh-matrix-studio-draft-fold {
  border-top: 1px solid var(--ms-card-line);
  background: var(--ms-surface);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-fold > summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.35rem 0.75rem;
  padding: 0.75rem 1.1rem;
  list-style: none;
  cursor: pointer;
  transition: background-color 140ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-draft-fold > summary::-webkit-details-marker {
  display: none;
}
.dsh-matrix-studio .dsh-matrix-studio-draft-fold > summary:hover {
  background: var(--ms-surface-2);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-fold-title {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 12.5px;
  font-weight: 620;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-fold-title::before {
  content: "+";
  display: grid;
  place-items: center;
  width: 1.15rem;
  height: 1.15rem;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  color: var(--ms-wx-deep);
  background: color-mix(in srgb, var(--ms-wx) 14%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-fold[open] > summary::before {
  display: none;
}
.dsh-matrix-studio .dsh-matrix-studio-draft-fold[open] .dsh-matrix-studio-draft-fold-title::before {
  content: "−";
}
.dsh-matrix-studio .dsh-matrix-studio-sheet .dsh-matrix-studio-draft-gate {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin: 0;
  padding: 1rem 1.15rem 1.1rem;
  border-top: 1px solid var(--ms-card-line);
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--ms-wx) 5%, transparent), transparent 6rem),
    var(--ms-surface);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  padding-bottom: 0.6rem;
  border-bottom: 1px dashed var(--ms-card-line);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-head h3 {
  margin: 0;
  font-size: 13.5px;
  font-weight: 660;
  letter-spacing: -0.005em;
  color: var(--dsw-alias-label-primary);
  text-transform: none;
}
.dsh-matrix-studio .dsh-matrix-studio-draft-head h3::before {
  background: var(--ms-wx);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ms-wx) 16%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-head p {
  margin: 0.15rem 0 0;
}
.dsh-matrix-studio .dsh-matrix-studio-draft-layout {
  display: grid;
  grid-template-columns: minmax(10.5rem, 12.5rem) minmax(0, 1fr);
  gap: 0.85rem;
  align-items: stretch;
  width: 100%;
}
.dsh-matrix-studio .dsh-matrix-studio-cover-drop {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 8.5rem;
  padding: 0.7rem;
  border: 1.5px dashed var(--ms-card-line-strong);
  border-radius: 12px;
  background: var(--dsw-alias-bg-base);
  cursor: pointer;
  overflow: hidden;
  transition: border-color 140ms ease, background-color 140ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-cover-drop:hover {
  border-color: var(--ms-wx);
  background: color-mix(in srgb, var(--ms-wx) 4%, var(--dsw-alias-bg-base));
}
.dsh-matrix-studio .dsh-matrix-studio-cover-drop[data-has-cover="true"] {
  border-style: solid;
  border-color: color-mix(in srgb, var(--ms-wx) 45%, transparent);
  padding: 0.45rem;
}
.dsh-matrix-studio .dsh-matrix-studio-cover-drop input[type="file"] {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}
.dsh-matrix-studio .dsh-matrix-studio-cover-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.28rem;
  pointer-events: none;
}
.dsh-matrix-studio .dsh-matrix-studio-cover-icon {
  display: grid;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  margin-bottom: 0.1rem;
  border-radius: 10px;
  color: var(--ms-wx);
  background: color-mix(in srgb, var(--ms-wx) 11%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-cover-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-cover-preview {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.dsh-matrix-studio .dsh-matrix-studio-cover-thumb {
  width: 100%;
  height: 5.5rem;
  object-fit: cover;
  border-radius: 8px;
  background: var(--ms-surface-2);
}
.dsh-matrix-studio .dsh-matrix-studio-cover-meta {
  display: flex;
  flex-direction: column;
  gap: 0.12rem;
  min-width: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-cover-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 11px;
  font-weight: 620;
  color: var(--ms-wx);
}
.dsh-matrix-studio .dsh-matrix-studio-cover-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio .dsh-matrix-studio-cover-replace {
  font-size: 11px;
  font-weight: 600;
  color: var(--ms-iris-ink);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-fields {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  min-width: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-draft-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.75fr) minmax(0, 1.25fr);
  gap: 0.55rem;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet .dsh-matrix-studio-cover-picker {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  width: 100%;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet .dsh-matrix-studio-cover-picker > span {
  font-size: 11px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio .dsh-matrix-studio-sheet .dsh-matrix-studio-cover-picker > input {
  width: 100%;
  padding: 0.42rem 0.65rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 9px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-size: 12.5px;
  font-weight: 450;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet .dsh-matrix-studio-cover-picker > input:focus {
  outline: none;
  border-color: var(--ms-wx);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ms-wx) 16%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-toggles {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet .dsh-matrix-studio-check {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.3rem 0.65rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 999px;
  background: var(--dsw-alias-bg-base);
  font-size: 12px;
  font-weight: 550;
  color: var(--dsw-alias-label-primary);
  cursor: pointer;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet .dsh-matrix-studio-check[data-locked="true"] {
  opacity: 0.55;
  cursor: not-allowed;
}
.dsh-matrix-studio .dsh-matrix-studio-sheet .dsh-matrix-studio-check input[type="checkbox"] {
  accent-color: var(--ms-wx);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 0.75rem;
  padding-top: 0.35rem;
  border-top: 1px dashed var(--ms-card-line);
}
.dsh-matrix-studio .dsh-matrix-studio-wx-deliver {
  background: linear-gradient(135deg, var(--ms-wx), var(--ms-wx-deep));
  box-shadow: 0 2px 6px rgb(7 193 96 / 20%), 0 10px 20px -12px rgb(7 193 96 / 70%);
}
.dsh-matrix-studio .dsh-matrix-studio-wx-deliver:hover:not(:disabled) {
  background: linear-gradient(135deg, color-mix(in srgb, var(--ms-wx) 88%, #fff), var(--ms-wx));
}
.dsh-matrix-studio .dsh-matrix-studio-draft-closed,
.dsh-matrix-studio .dsh-matrix-studio-draft-receipt {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 0.85rem;
  padding: 0.8rem 1.1rem;
  border-top: 1px solid var(--ms-card-line);
  background: var(--ms-surface-2);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-closed-copy {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
}
.dsh-matrix-studio .dsh-matrix-studio-draft-closed button {
  border: 1px solid var(--ms-card-line);
  border-radius: 999px;
  background: var(--dsw-alias-bg-base);
  font-size: 12px;
  font-weight: 600;
}
.dsh-matrix-studio .dsh-matrix-studio-draft-receipt[data-draft="done"] {
  justify-content: flex-start;
  color: var(--ms-wx);
  background: color-mix(in srgb, var(--ms-wx) 8%, var(--ms-surface));
}
.dsh-matrix-studio .dsh-matrix-studio-draft-receipt[data-draft="done"] p {
  margin: 0;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-draft-receipt[data-draft="unread"],
.dsh-matrix-studio .dsh-matrix-studio-draft-receipt[data-draft="mismatch"] {
  background: color-mix(in srgb, var(--ms-amber-2) 10%, var(--ms-surface));
}
.dsh-matrix-studio .dsh-matrix-studio-draft-receipt p {
  margin: 0;
}

/* --- Assistant column ------------------------------------------------ *
 * A conversation, read top to bottom: quiet chrome, one clear bubble for
 * each side, and tool calls folded into a single pill so the answer is the
 * only thing that grows. Answers render as Markdown (see chat-markdown.tsx),
 * never as raw text with asterisks and JSON braces.
 */
.dsh-matrix-studio .dsh-matrix-studio-talk {
  position: sticky;
  top: 0.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 0.8rem 0.85rem 0.75rem;
  height: calc(100vh - 12.5rem);
  min-height: 24rem;
  max-height: 48rem;
  overflow: hidden;
  border: 1px solid var(--ms-card-line);
  border-radius: 16px;
  background:
    radial-gradient(120% 60% at 100% 0%, color-mix(in srgb, var(--ms-teal) 8%, transparent), transparent 70%),
    var(--ms-surface);
  color: var(--dsw-alias-label-primary);
  box-shadow: var(--ms-shadow-1);
}
.dsh-matrix-studio .dsh-matrix-studio-talk-head {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding-bottom: 0.55rem;
  border-bottom: 1px solid color-mix(in srgb, var(--ms-card-line) 82%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-talk-mark {
  display: grid;
  place-items: center;
  flex: none;
  width: 1.7rem;
  height: 1.7rem;
  border-radius: 9px;
  color: #fff;
  background: linear-gradient(140deg, var(--ms-teal), #32c9b6);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 26%),
    0 6px 14px -8px color-mix(in srgb, #0f9d8b 80%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-talk-intro {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.02rem;
  min-width: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-talk-intro .dsh-matrix-studio-hint {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 10px;
  letter-spacing: 0.01em;
  opacity: 0.65;
}
.dsh-matrix-studio .dsh-matrix-studio-talk-title {
  font-size: 12.5px;
  font-weight: 650;
  letter-spacing: -0.005em;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-talk-state {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
  padding: 0.13rem 0.48rem;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--ms-teal) 26%, transparent);
  background: color-mix(in srgb, var(--ms-teal) 7%, transparent);
  color: color-mix(in srgb, var(--ms-teal) 88%, var(--dsw-alias-label-primary));
  font-size: 10.5px;
  font-weight: 600;
  white-space: nowrap;
}
.dsh-matrix-studio .dsh-matrix-studio-talk-state[data-streaming="true"] {
  border-color: color-mix(in srgb, var(--ms-amber-2) 32%, transparent);
  background: color-mix(in srgb, var(--ms-amber-2) 10%, transparent);
  color: color-mix(in srgb, var(--ms-amber-2) 88%, var(--dsw-alias-label-primary));
}
.dsh-matrix-studio .dsh-matrix-studio-talk[data-talk="live"] .dsh-matrix-studio-transcript {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  min-height: 3rem;
  max-height: none;
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 0.35rem 0.2rem 0.35rem 0.05rem;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in srgb, var(--dsw-alias-label-tertiary) 26%, transparent) transparent;
}
.dsh-matrix-studio .dsh-matrix-studio-transcript::-webkit-scrollbar {
  width: 5px;
}
.dsh-matrix-studio .dsh-matrix-studio-transcript::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-tertiary) 26%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-talk-empty {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.4rem;
  padding: 1rem 0.95rem 0.9rem;
  border: 1px dashed color-mix(in srgb, var(--ms-teal) 24%, var(--ms-card-line));
  border-radius: 14px;
  background: linear-gradient(180deg, color-mix(in srgb, var(--ms-teal) 5%, transparent), transparent 72%);
}
.dsh-matrix-studio .dsh-matrix-studio-talk-empty-mark {
  display: grid;
  place-items: center;
  width: 2.1rem;
  height: 2.1rem;
  margin-bottom: 0.15rem;
  border-radius: 11px;
  background: color-mix(in srgb, var(--ms-teal) 11%, transparent);
  color: var(--ms-teal);
}
.dsh-matrix-studio .dsh-matrix-studio-talk-empty-title {
  margin: 0;
  font-size: 12.5px;
  font-weight: 620;
  line-height: 1.6;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-quick {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: 0.25rem;
}
.dsh-matrix-studio .dsh-matrix-studio-quick-prompt {
  padding: 0.26rem 0.66rem;
  border: 1px solid color-mix(in srgb, var(--ms-teal) 28%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--ms-teal) 6%, var(--dsw-alias-bg-base));
  color: color-mix(in srgb, var(--ms-teal) 88%, var(--dsw-alias-label-primary));
  font-size: 11.5px;
  font-weight: 550;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-quick-prompt:hover {
  background: color-mix(in srgb, var(--ms-teal) 12%, var(--dsw-alias-bg-base));
  border-color: color-mix(in srgb, var(--ms-teal) 46%, transparent);
}

/* Rows: the row is only a lane; the bubble inside it carries the surface. */
.dsh-matrix-studio .dsh-matrix-studio-live-row {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: none;
  line-height: 1.7;
  white-space: normal;
  overflow-wrap: anywhere;
}
.dsh-matrix-studio .dsh-matrix-studio-live-row.dsh-matrix-studio-live-mine {
  align-self: flex-end;
  align-items: flex-end;
  max-width: 90%;
}
.dsh-matrix-studio .dsh-matrix-studio-live-mine .dsh-matrix-studio-live-bubble {
  padding: 0.5rem 0.8rem;
  border-radius: 14px 14px 4px 14px;
  background: linear-gradient(135deg, var(--ms-iris), var(--ms-iris-2));
  color: #fff;
  box-shadow: 0 10px 22px -16px color-mix(in srgb, #6a5ae0 85%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-live-text {
  margin: 0;
  font-size: 13px;
  line-height: 1.7;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.dsh-matrix-studio .dsh-matrix-studio-live-row.dsh-matrix-studio-live-assistant {
  align-self: stretch;
  max-width: 100%;
}
.dsh-matrix-studio .dsh-matrix-studio-live-row.dsh-matrix-studio-live-assistant .dsh-matrix-studio-live-bubble {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
}
.dsh-matrix-studio .dsh-matrix-studio-live-avatar {
  display: grid;
  place-items: center;
  flex: none;
  width: 1.5rem;
  height: 1.5rem;
  margin-top: 0.15rem;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--ms-teal) 26%, transparent);
  background: color-mix(in srgb, var(--ms-teal) 10%, var(--dsw-alias-bg-base));
  color: var(--ms-teal);
}
.dsh-matrix-studio .dsh-matrix-studio-live-answer {
  flex: 1 1 auto;
  min-width: 0;
  padding: 0.42rem 0.7rem 0.5rem;
  border: 1px solid color-mix(in srgb, var(--ms-card-line) 92%, transparent);
  border-radius: 4px 14px 14px 14px;
  background: var(--dsw-alias-bg-base);
  font-size: 13px;
  line-height: 1.72;
  color: var(--dsw-alias-label-primary);
  box-shadow: 0 1px 2px rgb(16 24 40 / 4%);
}
.dsh-matrix-studio .dsh-matrix-studio-live-row[data-stopped="true"] {
  opacity: 1;
  font-style: normal;
}
.dsh-matrix-studio .dsh-matrix-studio-live-adopt {
  display: flex;
  margin-top: 0.5rem;
  padding-top: 0.5rem;
  border-top: 1px dashed color-mix(in srgb, var(--ms-card-line) 85%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-live-adopt .dsh-matrix-studio-adopt {
  margin: 0;
  padding: 0;
  border: 0;
}
.dsh-matrix-studio .dsh-matrix-studio-live-adopt .dsh-matrix-studio-adopt > button {
  padding: 0.22rem 0.7rem;
  border: 1px solid color-mix(in srgb, var(--ms-teal) 30%, var(--ms-card-line));
  border-radius: 999px;
  background: color-mix(in srgb, var(--ms-teal) 7%, var(--dsw-alias-bg-base));
  color: color-mix(in srgb, var(--ms-teal) 88%, var(--dsw-alias-label-primary));
  font-size: 11px;
  font-weight: 550;
  cursor: pointer;
}
.dsh-matrix-studio .dsh-matrix-studio-live-adopt .dsh-matrix-studio-adopt > button:hover:not(:disabled) {
  background: color-mix(in srgb, var(--ms-teal) 13%, var(--dsw-alias-bg-base));
}
.dsh-matrix-studio .dsh-matrix-studio-live-stopped {
  display: inline-block;
  margin-top: 0.4rem;
  font-size: 10.5px;
  font-style: italic;
  color: var(--ms-amber-2);
}
.dsh-matrix-studio .dsh-matrix-studio-live-typing {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 0.25rem 0 0.05rem;
}
.dsh-matrix-studio .dsh-matrix-studio-live-typing i {
  width: 4px;
  height: 4px;
  border-radius: 999px;
  background: var(--ms-teal);
  opacity: 0.4;
  animation: dsh-matrix-studio-typing 1.1s ease-in-out infinite;
}
.dsh-matrix-studio .dsh-matrix-studio-live-typing i:nth-child(2) { animation-delay: 0.14s; }
.dsh-matrix-studio .dsh-matrix-studio-live-typing i:nth-child(3) { animation-delay: 0.28s; }
@keyframes dsh-matrix-studio-typing {
  0%, 100% { opacity: 0.28; transform: translateY(0); }
  45% { opacity: 1; transform: translateY(-2px); }
}

/* Tool calls: one quiet pill, detail on demand. */
.dsh-matrix-studio .dsh-matrix-studio-live-row.dsh-matrix-studio-live-tool {
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
  align-self: stretch;
  padding: 0.22rem 0.5rem 0.22rem 0.4rem;
  border: 1px solid color-mix(in srgb, var(--ms-card-line) 88%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 2.5%, transparent);
  color: var(--dsw-alias-label-tertiary);
  font-size: 10.5px;
  line-height: 1.5;
}
.dsh-matrix-studio .dsh-matrix-studio-live-tool-mark {
  display: grid;
  place-items: center;
  flex: none;
  width: 1.05rem;
  height: 1.05rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ms-teal) 14%, transparent);
  color: var(--ms-teal);
}
.dsh-matrix-studio .dsh-matrix-studio-live-tool-mark[data-failed="true"] {
  background: color-mix(in srgb, #d9534f 14%, transparent);
  color: #c9433f;
}
.dsh-matrix-studio .dsh-matrix-studio-live-tool-name {
  flex: none;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary);
  font-family: var(--dsh-mono-font-family, ui-monospace, monospace);
  font-size: 10px;
  letter-spacing: 0.01em;
}
.dsh-matrix-studio .dsh-matrix-studio-live-tool-summary {
  flex: 1 1 6rem;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-matrix-studio .dsh-matrix-studio-live-tool-more {
  flex: none;
  margin-left: auto;
}
.dsh-matrix-studio .dsh-matrix-studio-live-tool-more summary {
  padding: 0 0.15rem;
  font-size: 10px;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
  list-style: none;
}
.dsh-matrix-studio .dsh-matrix-studio-live-tool-more summary::-webkit-details-marker { display: none; }
.dsh-matrix-studio .dsh-matrix-studio-live-tool-more summary:hover { color: var(--ms-teal); }
.dsh-matrix-studio .dsh-matrix-studio-live-tool-detail {
  flex: 1 0 100%;
  max-height: 11rem;
  margin: 0.15rem 0 0.1rem;
  padding: 0.5rem 0.6rem;
  overflow: auto;
  border-radius: 8px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 4%, transparent);
  font: 10.5px/1.6 var(--dsh-mono-font-family, ui-monospace, monospace);
  color: var(--dsw-alias-label-secondary);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* Markdown inside an answer. */
.dsh-matrix-studio .dsh-matrix-studio-md {
  font-size: 13px;
  line-height: 1.75;
  color: inherit;
}
.dsh-matrix-studio .dsh-matrix-studio-md > :first-child { margin-top: 0; }
.dsh-matrix-studio .dsh-matrix-studio-md > :last-child { margin-bottom: 0; }
.dsh-matrix-studio .dsh-matrix-studio-md p {
  margin: 0 0 0.62em;
  white-space: pre-wrap;
}
.dsh-matrix-studio .dsh-matrix-studio-md h1,
.dsh-matrix-studio .dsh-matrix-studio-md h2,
.dsh-matrix-studio .dsh-matrix-studio-md h3,
.dsh-matrix-studio .dsh-matrix-studio-md h4,
.dsh-matrix-studio .dsh-matrix-studio-md h5,
.dsh-matrix-studio .dsh-matrix-studio-md h6 {
  margin: 1.05em 0 0.42em;
  font-weight: 650;
  line-height: 1.45;
  letter-spacing: -0.008em;
  color: var(--dsw-alias-label-primary);
}
.dsh-matrix-studio .dsh-matrix-studio-md h1 { font-size: 1.32em; }
.dsh-matrix-studio .dsh-matrix-studio-md h2 { font-size: 1.18em; }
.dsh-matrix-studio .dsh-matrix-studio-md h3 { font-size: 1.06em; }
.dsh-matrix-studio .dsh-matrix-studio-md h4,
.dsh-matrix-studio .dsh-matrix-studio-md h5,
.dsh-matrix-studio .dsh-matrix-studio-md h6 { font-size: 1em; color: var(--dsw-alias-label-secondary); }
.dsh-matrix-studio .dsh-matrix-studio-md ul,
.dsh-matrix-studio .dsh-matrix-studio-md ol {
  display: flex;
  flex-direction: column;
  gap: 0.24em;
  margin: 0 0 0.68em;
  padding-left: 1.3em;
}
.dsh-matrix-studio .dsh-matrix-studio-md li { margin: 0; }
.dsh-matrix-studio .dsh-matrix-studio-md li::marker { color: var(--ms-teal); }
.dsh-matrix-studio .dsh-matrix-studio-md strong { font-weight: 650; }
.dsh-matrix-studio .dsh-matrix-studio-md em { font-style: italic; }
.dsh-matrix-studio .dsh-matrix-studio-md a {
  color: var(--dsw-alias-link, #3b6fd4);
  text-decoration: underline;
  text-underline-offset: 2px;
  text-decoration-thickness: 1px;
}
.dsh-matrix-studio .dsh-matrix-studio-md code {
  padding: 0.08em 0.34em;
  border-radius: 5px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
  font: 0.9em/1.5 var(--dsh-mono-font-family, ui-monospace, monospace);
  overflow-wrap: anywhere;
}
.dsh-matrix-studio .dsh-matrix-studio-md-pre {
  margin: 0.55em 0 0.65em;
  padding: 0.6rem 0.7rem;
  overflow: auto;
  border: 1px solid color-mix(in srgb, var(--ms-card-line) 90%, transparent);
  border-radius: 9px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 4%, transparent);
  font: 11px/1.65 var(--dsh-mono-font-family, ui-monospace, monospace);
  color: var(--dsw-alias-label-secondary);
  white-space: pre;
}
.dsh-matrix-studio .dsh-matrix-studio-md-pre code {
  padding: 0;
  background: none;
  font: inherit;
  white-space: inherit;
}
.dsh-matrix-studio .dsh-matrix-studio-md blockquote {
  margin: 0.6em 0;
  padding: 0.45rem 0.7rem;
  border-left: 3px solid color-mix(in srgb, var(--ms-teal) 42%, transparent);
  border-radius: 0 8px 8px 0;
  background: color-mix(in srgb, var(--ms-teal) 5%, transparent);
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio .dsh-matrix-studio-md blockquote p { margin: 0; }
.dsh-matrix-studio .dsh-matrix-studio-md hr {
  margin: 0.9em 0;
  border: 0;
  border-top: 1px solid color-mix(in srgb, var(--ms-card-line) 85%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-md-code {
  margin: 0.55em 0 0.65em;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--ms-card-line) 90%, transparent);
  border-radius: 9px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 4%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-md-code > summary {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.35rem 0.6rem;
  font-size: 10.5px;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
  list-style: none;
}
.dsh-matrix-studio .dsh-matrix-studio-md-code > summary::-webkit-details-marker { display: none; }
.dsh-matrix-studio .dsh-matrix-studio-md-code > summary::before {
  content: '▸';
  font-size: 9px;
  transition: transform 140ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-md-code[open] > summary::before { transform: rotate(90deg); }
.dsh-matrix-studio .dsh-matrix-studio-md-code-lang {
  font-weight: 650;
  letter-spacing: 0.05em;
  color: color-mix(in srgb, var(--ms-teal) 85%, var(--dsw-alias-label-secondary));
}
.dsh-matrix-studio .dsh-matrix-studio-md-code-lines { margin-left: auto; opacity: 0.8; }
.dsh-matrix-studio .dsh-matrix-studio-md-code > .dsh-matrix-studio-md-pre {
  max-height: 14rem;
  margin: 0;
  border: 0;
  border-top: 1px solid color-mix(in srgb, var(--ms-card-line) 85%, transparent);
  border-radius: 0;
}

/* Composer: one frame, the text field borderless inside it. */
.dsh-matrix-studio .dsh-matrix-studio-composer {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin-top: auto;
  padding: 0.6rem 0.7rem 0.55rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 14px;
  background: var(--dsw-alias-bg-base);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 55%), 0 10px 24px -22px rgb(16 24 40 / 45%);
  transition: border-color 150ms ease, box-shadow 150ms ease;
}
.dsh-matrix-studio .dsh-matrix-studio-composer:focus-within {
  border-color: color-mix(in srgb, var(--ms-iris) 52%, var(--ms-card-line));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ms-iris) 10%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-composer-head {
  display: flex;
  align-items: center;
  min-height: 1.15rem;
  gap: 0.4rem;
}
.dsh-matrix-studio .dsh-matrix-studio-composer-head > .dsh-matrix-studio-hint {
  font-size: 10.5px;
  opacity: 0.75;
}
.dsh-matrix-studio .dsh-matrix-studio-talk .dsh-matrix-studio-quote {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  width: 100%;
  padding: 0.28rem 0.3rem 0.28rem 0.6rem;
  border: 1px solid color-mix(in srgb, var(--ms-iris) 20%, transparent);
  border-left: 2px solid var(--ms-iris);
  border-radius: 8px;
  background: color-mix(in srgb, var(--ms-iris) 6%, transparent);
  font-size: 11px;
}
.dsh-matrix-studio .dsh-matrix-studio-quote-text {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-secondary);
}
.dsh-matrix-studio .dsh-matrix-studio-talk .dsh-matrix-studio-quote button {
  flex: none;
  padding: 0.1rem 0.42rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 999px;
  background: var(--ms-surface);
  color: var(--dsw-alias-label-tertiary);
  font-size: 10px;
  cursor: pointer;
}
.dsh-matrix-studio .dsh-matrix-studio-composer .dsh-matrix-studio-ask {
  gap: 0.22rem;
}
.dsh-matrix-studio .dsh-matrix-studio-ask-label {
  font-size: 10px;
  font-weight: 650;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--dsw-alias-label-tertiary);
  opacity: 0.72;
}
.dsh-matrix-studio .dsh-matrix-studio-composer textarea {
  min-height: 3.1rem;
  max-height: 8.5rem;
  padding: 0.1rem 0.05rem 0.2rem;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-size: 12.5px;
  line-height: 1.65;
  resize: vertical;
}
.dsh-matrix-studio .dsh-matrix-studio-composer textarea:hover { border: 0; }
.dsh-matrix-studio .dsh-matrix-studio-composer textarea:focus {
  border: 0;
  box-shadow: none;
  outline: none;
}
.dsh-matrix-studio .dsh-matrix-studio-composer-actions {
  justify-content: space-between;
  align-items: center;
  gap: 0.4rem;
  padding-top: 0.4rem;
  border-top: 1px dashed color-mix(in srgb, var(--ms-card-line) 85%, transparent);
}
.dsh-matrix-studio .dsh-matrix-studio-composer-hint {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 10px;
  opacity: 0.7;
}
.dsh-matrix-studio .dsh-matrix-studio-stop {
  margin-left: auto;
  padding: 0.24rem 0.7rem;
  border: 1px solid color-mix(in srgb, var(--ms-amber-2) 32%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--ms-amber-2) 8%, transparent);
  color: var(--ms-amber-2);
  font-size: 11px;
  font-weight: 550;
  cursor: pointer;
}
.dsh-matrix-studio .dsh-matrix-studio-composer-actions > button.dsh-matrix-studio-primary {
  margin-left: auto;
  gap: 0.3rem;
  min-height: 1.9rem;
  padding: 0.28rem 0.85rem;
  font-size: 11.5px;
  border-radius: 999px;
}
.dsh-matrix-studio .dsh-matrix-studio-stop + .dsh-matrix-studio-primary { margin-left: 0; }

/* --- Responsive adjustments ---------------------------------------- */
@media (max-width: 960px) {
  .dsh-matrix-studio .dsh-matrix-studio-canvas {
    grid-template-columns: minmax(0, 1fr);
  }
  .dsh-matrix-studio .dsh-matrix-studio-canvas > .dsh-matrix-studio-canvas-main {
    order: 1;
  }
  .dsh-matrix-studio .dsh-matrix-studio-canvas > .dsh-matrix-studio-talk {
    order: 2;
    position: static;
    height: auto;
    max-height: none;
  }
  .dsh-matrix-studio .dsh-matrix-studio-brief-grid,
  .dsh-matrix-studio .dsh-matrix-studio-brief-picks,
  .dsh-matrix-studio .dsh-matrix-studio-draft-layout,
  .dsh-matrix-studio .dsh-matrix-studio-draft-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 620px) {
  .dsh-matrix-studio .dsh-matrix-studio-create-head {
    align-items: flex-start;
  }
  .dsh-matrix-studio .dsh-matrix-studio-steps {
    width: 100%;
  }
  .dsh-matrix-studio .dsh-matrix-studio-sheet-head {
    padding: 0.6rem 0.75rem;
  }
  .dsh-matrix-studio .dsh-matrix-studio-sheet .dsh-matrix-studio-note[data-layout="wx"] {
    padding: 1rem 0.9rem 1.2rem;
  }
  .dsh-matrix-studio .dsh-matrix-studio-brief {
    padding: 0.85rem;
  }
}
`;
//# sourceMappingURL=styles-create.js.map