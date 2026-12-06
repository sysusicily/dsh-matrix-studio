/**
 * The creation workspace.
 *
 * The layout skeleton lives above; this layer gives the writing page its own
 * voice: a channel-coloured identity band, a four-step progress trail, a topic
 * card that reads as a card rather than a form dump, a warm paper sheet for the
 * draft, and an assistant column with real conversation bubbles.
 *
 * Every tint is mixed from the host tokens, so light and dark both hold up.
 */
export const createWorkspaceCss = `
/* --- Palette ------------------------------------------------------- */
.matrix-studio {
  --ms-iris: #6f5bff;
  --ms-iris-2: #9d8cff;
  --ms-iris-ink: #4a37d6;
  --ms-teal: #0dab9a;
  --ms-amber-2: #ec9c2f;
  --ms-rose-2: #e0526b;
  --ms-wx: #22b573;
  --ms-xhs: #ff3557;
  --ms-card: color-mix(in srgb, var(--dsw-alias-label-primary) 4%, var(--dsw-alias-bg-base));
  --ms-card-2: color-mix(in srgb, var(--dsw-alias-label-primary) 7.5%, var(--dsw-alias-bg-base));
  --ms-card-line: color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent);
  --ms-wash-iris: color-mix(in srgb, #6f5bff 13%, var(--dsw-alias-bg-base));
  --ms-wash-teal: color-mix(in srgb, #0dab9a 12%, var(--dsw-alias-bg-base));
  --ms-wash-amber: color-mix(in srgb, #ec9c2f 13%, var(--dsw-alias-bg-base));
  --ms-paper: #fdfaf2;
  --ms-paper-2: #fffefb;
  --ms-ink: #27221a;
  --ms-ink-2: #5a5144;
  --ms-ink-3: #8d8374;
  --ms-paper-line: #e9dfcc;
  background:
    radial-gradient(85% 55% at 6% -10%, color-mix(in srgb, #6f5bff 18%, transparent), transparent 62%),
    radial-gradient(65% 45% at 101% -8%, color-mix(in srgb, #0dab9a 13%, transparent), transparent 60%),
    var(--dsw-alias-bg-base);
}
.matrix-studio .matrix-studio-desk {
  background:
    radial-gradient(80% 50% at 0% -4%, color-mix(in srgb, #6f5bff 10%, transparent), transparent 58%),
    radial-gradient(65% 42% at 100% -2%, color-mix(in srgb, #0dab9a 8%, transparent), transparent 54%),
    linear-gradient(180deg, var(--ms-card), var(--dsw-alias-bg-base) 13rem);
}
.matrix-studio .matrix-studio-page.matrix-studio-create {
  gap: 0.8rem;
  padding-top: 0.55rem;
}
.matrix-studio .matrix-studio-page.matrix-studio-create[data-channel="wx"] { --ms-channel: var(--ms-wx); }
.matrix-studio .matrix-studio-page.matrix-studio-create[data-channel="xhs"] { --ms-channel: var(--ms-xhs); }

/* --- Identity band: channel, status, progress ---------------------- */
.matrix-studio .matrix-studio-create-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.7rem 1rem;
  padding: 0.7rem 0.85rem;
  border-radius: 16px;
  border: 1px solid var(--ms-card-line);
  background:
    linear-gradient(120deg, color-mix(in srgb, var(--ms-channel, #6f5bff) 16%, transparent), transparent 58%),
    linear-gradient(300deg, color-mix(in srgb, #6f5bff 9%, transparent), transparent 55%),
    var(--ms-card);
  box-shadow: var(--ms-shadow-1);
}
.matrix-studio .matrix-studio-create-id {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 0;
}
.matrix-studio .matrix-studio-channel-badge {
  display: grid;
  place-items: center;
  flex: none;
  width: 2.2rem;
  height: 2.2rem;
  border-radius: 12px;
  color: #fff;
  background: linear-gradient(140deg, var(--ms-channel, #6f5bff), color-mix(in srgb, var(--ms-channel, #6f5bff) 58%, #000));
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 28%),
    0 8px 18px -10px color-mix(in srgb, var(--ms-channel, #6f5bff) 85%, transparent);
}
.matrix-studio .matrix-studio-create-who {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.18rem;
  min-width: 0;
}
.matrix-studio .matrix-studio-create-kicker {
  font-size: 11.5px;
  font-weight: 620;
  letter-spacing: 0.02em;
  color: var(--dsw-alias-label-secondary);
}
.matrix-studio .matrix-studio-create-account {
  color: var(--dsw-alias-label-primary);
  font-weight: 600;
}
.matrix-studio .matrix-studio-steps {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.3rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.matrix-studio .matrix-studio-step {
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  padding: 0.22rem 0.6rem 0.22rem 0.28rem;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 550;
  color: var(--dsw-alias-label-tertiary);
  background: transparent;
  transition: background-color 140ms ease, color 140ms ease;
}
.matrix-studio .matrix-studio-step + .matrix-studio-step::before {
  content: "";
  width: 0.9rem;
  height: 1px;
  margin-left: -0.45rem;
  margin-right: 0.1rem;
  background: var(--ms-card-line);
}
.matrix-studio .matrix-studio-step-dot {
  display: grid;
  place-items: center;
  flex: none;
  width: 1.3rem;
  height: 1.3rem;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-tertiary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
}
.matrix-studio .matrix-studio-step[data-state="done"] { color: var(--ms-teal); }
.matrix-studio .matrix-studio-step[data-state="done"] .matrix-studio-step-dot {
  color: #fff;
  background: var(--ms-teal);
}
.matrix-studio .matrix-studio-step[data-state="now"] {
  color: var(--ms-iris);
  background: color-mix(in srgb, #6f5bff 13%, transparent);
}
.matrix-studio .matrix-studio-step[data-state="now"] .matrix-studio-step-dot {
  color: #fff;
  background: linear-gradient(140deg, var(--ms-iris), var(--ms-iris-2));
  box-shadow: 0 0 0 3px color-mix(in srgb, #6f5bff 20%, transparent);
}

/* --- Topic card ---------------------------------------------------- */
.matrix-studio .matrix-studio-brief {
  gap: 0.65rem;
  padding: 0.9rem 1rem 0.95rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 16px;
  background:
    linear-gradient(180deg, color-mix(in srgb, #6f5bff 9%, transparent), transparent 9rem),
    var(--ms-card);
  box-shadow: var(--ms-shadow-1);
}
.matrix-studio .matrix-studio-brief[data-brief="collapsed"] {
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  gap: 0.6rem;
  padding: 0.5rem 0.6rem 0.5rem 0.7rem;
  background: var(--ms-card);
}
.matrix-studio .matrix-studio-brief-mark {
  display: grid;
  place-items: center;
  flex: none;
  width: 2.1rem;
  height: 2.1rem;
  border-radius: 12px;
  color: #fff;
  background: linear-gradient(140deg, var(--ms-iris), var(--ms-iris-2));
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 30%),
    0 8px 18px -10px color-mix(in srgb, #6f5bff 90%, transparent);
}
.matrix-studio .matrix-studio-brief[data-brief="collapsed"] .matrix-studio-brief-mark {
  width: 1.8rem;
  height: 1.8rem;
  border-radius: 10px;
}
.matrix-studio .matrix-studio-brief-head {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
}
.matrix-studio .matrix-studio-brief-intro {
  flex: 1 1 auto;
  min-width: 0;
}
.matrix-studio .matrix-studio-brief-head h3,
.matrix-studio .matrix-studio-brief-head p {
  margin: 0;
}
.matrix-studio .matrix-studio-brief-head h3 {
  font-size: 15px;
  font-weight: 660;
  letter-spacing: -0.01em;
  color: var(--dsw-alias-label-primary);
}
.matrix-studio .matrix-studio-brief-head .matrix-studio-hint {
  margin-top: 0.12rem;
  font-size: 11.5px;
}
.matrix-studio .matrix-studio-brief-required {
  flex: none;
  padding: 0.14rem 0.5rem;
  border: 1px solid color-mix(in srgb, #e0526b 32%, transparent);
  border-radius: 999px;
  color: var(--ms-rose-2);
  background: color-mix(in srgb, #e0526b 12%, transparent);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
}
.matrix-studio .matrix-studio-brief-summary {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.05rem;
  min-width: 0;
}
.matrix-studio .matrix-studio-brief-summary-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ms-iris);
}
.matrix-studio .matrix-studio-brief-summary span[data-brief-topic] {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
}
.matrix-studio .matrix-studio-brief-tags {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 0.3rem;
  flex: none;
}
.matrix-studio .matrix-studio-brief-tag {
  padding: 0.12rem 0.5rem;
  border-radius: 999px;
  border: 1px solid var(--ms-card-line);
  background: var(--ms-card-2);
  color: var(--dsw-alias-label-tertiary);
  font-size: 10.5px;
  font-weight: 550;
}
.matrix-studio .matrix-studio-brief[data-brief="collapsed"] > button {
  flex: none;
  padding: 0.28rem 0.7rem;
  border-radius: 999px;
  border: 1px solid var(--ms-card-line);
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
}
.matrix-studio .matrix-studio-brief[data-brief="collapsed"] > button:hover {
  color: var(--ms-iris);
  border-color: color-mix(in srgb, #6f5bff 40%, transparent);
  background: color-mix(in srgb, #6f5bff 10%, transparent);
}
.matrix-studio .matrix-studio-brief .matrix-studio-field {
  gap: 0.28rem;
}
.matrix-studio .matrix-studio-brief .matrix-studio-field > span {
  font-size: 11px;
  font-weight: 620;
  letter-spacing: 0.05em;
  color: var(--dsw-alias-label-secondary);
}
.matrix-studio .matrix-studio-brief .matrix-studio-field > input,
.matrix-studio .matrix-studio-brief .matrix-studio-field > textarea,
.matrix-studio .matrix-studio-brief .matrix-studio-field > select {
  padding: 0.48rem 0.65rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 10px;
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 68%, var(--ms-card));
  color: var(--dsw-alias-label-primary);
  font-size: 12.5px;
  line-height: 1.5;
  transition: border-color 140ms ease, box-shadow 140ms ease, background-color 140ms ease;
}
.matrix-studio .matrix-studio-brief .matrix-studio-field > input::placeholder {
  color: var(--dsw-alias-label-tertiary);
  opacity: 0.75;
}
.matrix-studio .matrix-studio-brief .matrix-studio-field > input:hover,
.matrix-studio .matrix-studio-brief .matrix-studio-field > textarea:hover,
.matrix-studio .matrix-studio-brief .matrix-studio-field > select:hover {
  border-color: color-mix(in srgb, var(--dsw-alias-label-primary) 22%, transparent);
}
.matrix-studio .matrix-studio-brief .matrix-studio-field > input:focus,
.matrix-studio .matrix-studio-brief .matrix-studio-field > textarea:focus,
.matrix-studio .matrix-studio-brief .matrix-studio-field > select:focus {
  outline: none;
  border-color: color-mix(in srgb, #6f5bff 58%, transparent);
  box-shadow: 0 0 0 3px color-mix(in srgb, #6f5bff 16%, transparent);
}
.matrix-studio .matrix-studio-brief .matrix-studio-field-topic > input {
  padding: 0.6rem 0.75rem;
  font-size: 15px;
  font-weight: 550;
}
.matrix-studio .matrix-studio-brief-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  gap: 0.65rem;
}
.matrix-studio .matrix-studio-brief-picks {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.65rem;
  max-width: 30rem;
}
.matrix-studio .matrix-studio-brief .matrix-studio-field > select {
  appearance: none;
  -webkit-appearance: none;
  padding-right: 1.7rem;
  background-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%238f8f96' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.65rem center;
  background-size: 10px 6px;
  cursor: pointer;
}
.matrix-studio .matrix-studio-brief-note {
  margin: 0;
}
.matrix-studio .matrix-studio-brief-materials {
  padding-top: 0.1rem;
}
.matrix-studio .matrix-studio-brief-materials > summary {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.45rem 0;
  border-top: 1px dashed var(--ms-card-line);
  list-style: none;
  cursor: pointer;
}
.matrix-studio .matrix-studio-brief-materials > summary::-webkit-details-marker {
  display: none;
}
.matrix-studio .matrix-studio-brief-materials > summary::before {
  content: "+";
  display: grid;
  place-items: center;
  width: 1.1rem;
  height: 1.1rem;
  border-radius: 999px;
  color: var(--ms-teal);
  background: color-mix(in srgb, #0dab9a 14%, transparent);
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
}
.matrix-studio .matrix-studio-brief-materials[open] > summary::before {
  content: "−";
}
.matrix-studio .matrix-studio-brief-materials-title {
  font-size: 12px;
  font-weight: 650;
  color: var(--dsw-alias-label-primary);
}
.matrix-studio .matrix-studio-brief-materials-add {
  margin-left: auto;
  color: var(--ms-teal);
  font-size: 11.5px;
  font-weight: 600;
  opacity: 0;
  transition: opacity 140ms ease;
}
.matrix-studio .matrix-studio-brief-materials > summary:hover .matrix-studio-brief-materials-add {
  opacity: 1;
}
.matrix-studio .matrix-studio-material-row {
  gap: 0.4rem;
}
.matrix-studio .matrix-studio-material-row input[data-field="material-link"] {
  flex: 1 1 14rem;
  min-width: 0;
  padding: 0.45rem 0.65rem;
  border: 1px solid var(--ms-card-line);
  border-radius: 10px;
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 68%, var(--ms-card));
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
}
.matrix-studio .matrix-studio-brief-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem 0.75rem;
  padding-top: 0.15rem;
}
.matrix-studio .matrix-studio-brief-defaults {
  flex: 1 1 15rem;
  margin: 0;
  font-size: 10.5px;
}
.matrix-studio .matrix-studio-brief-actions {
  display: flex;
  gap: 0.4rem;
  align-items: center;
  margin-left: auto;
}
.matrix-studio .matrix-studio-brief-actions > button {
  padding: 0.42rem 0.88rem;
  border-radius: 999px;
  border: 1px solid var(--ms-card-line);
  background: var(--ms-card-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-weight: 600;
}
.matrix-studio .matrix-studio-brief-actions > button:hover:not(:disabled) {
  color: var(--dsw-alias-label-primary);
  border-color: var(--ms-line-strong);
  background: var(--ms-card);
}
.matrix-studio .matrix-studio-brief-actions > button.matrix-studio-primary {
  border-color: transparent;
  color: #fff;
  padding: 0.45rem 1.05rem;
  background: linear-gradient(135deg, var(--ms-iris), var(--ms-iris-2));
  box-shadow: 0 1px 2px rgb(30 18 80 / 22%), 0 10px 20px -14px color-mix(in srgb, #6f5bff 90%, transparent);
}
.matrix-studio .matrix-studio-brief-actions > button.matrix-studio-primary:hover:not(:disabled) {
  color: #fff;
  background: linear-gradient(135deg, color-mix(in srgb, #6f5bff 88%, #fff), var(--ms-iris));
  transform: translateY(-1px);
}
.matrix-studio .matrix-studio-brief-actions > button.matrix-studio-primary:disabled {
  opacity: 0.45;
  transform: none;
  box-shadow: none;
}
.matrix-studio .matrix-studio-brief-foot-hint {
  flex-basis: 100%;
  margin: 0;
  text-align: right;
  font-size: 10.5px;
  opacity: 0.85;
}

/* --- Canvas columns ------------------------------------------------ */
.matrix-studio .matrix-studio-canvas {
  grid-template-columns: minmax(0, 1.32fr) minmax(17.5rem, 0.68fr);
  gap: 0.9rem;
  align-items: start;
}
.matrix-studio .matrix-studio-canvas-main {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  min-width: 0;
}
.matrix-studio .matrix-studio-canvas .matrix-studio-sheet {
  gap: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--ms-card-line);
  border-radius: 18px;
  background: var(--ms-card);
  box-shadow: 0 1px 2px rgb(0 0 0 / 12%), 0 22px 44px -38px rgb(0 0 0 / 70%);
}
.matrix-studio .matrix-studio-sheet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  padding: 0.6rem 1.15rem 0.55rem;
  border-bottom: 1px solid var(--ms-paper-line);
  background: linear-gradient(180deg, var(--ms-paper-2), var(--ms-paper));
}
.matrix-studio .matrix-studio-sheet-title {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  min-width: 0;
}
.matrix-studio .matrix-studio-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ms-iris-ink);
}
.matrix-studio .matrix-studio-sheet-head .matrix-studio-eyebrow {
  gap: 0.35rem;
  color: var(--ms-iris-ink);
}
.matrix-studio .matrix-studio-sheet-count {
  flex: none;
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  border: 1px solid #e6dcc9;
  background: #f6f0e2;
  color: var(--ms-ink-3);
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
}
.matrix-studio .matrix-studio-sheet-head .matrix-studio-work-actions {
  flex: none;
  display: inline-flex;
  gap: 0.1rem;
  padding: 0.12rem;
  border-radius: 999px;
  border: 1px solid #e6dcc9;
  background: #f6f0e2;
}
.matrix-studio .matrix-studio-sheet-head .matrix-studio-work-actions button {
  min-height: 1.55rem;
  padding: 0.1rem 0.6rem;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--ms-ink-2);
  font-size: 11px;
  font-weight: 600;
}
.matrix-studio .matrix-studio-sheet-head .matrix-studio-work-actions button:hover {
  background: #fffdf8;
  color: var(--ms-ink);
}
.matrix-studio .matrix-studio-sheet-head .matrix-studio-work-actions button.matrix-studio-danger {
  color: #b23a48;
}
.matrix-studio .matrix-studio-sheet-head .matrix-studio-work-actions button.matrix-studio-danger:hover {
  background: #fbeaec;
  color: #8d2532;
}

/* --- The paper sheet ----------------------------------------------- */
.matrix-studio .matrix-studio-sheet .matrix-studio-note[data-layout="wx"] {
  margin: 0 0 0.7rem;
  padding: 1.15rem 1.5rem 1.45rem;
  border: 0;
  border-bottom: 1px solid var(--ms-paper-line);
  border-radius: 0;
  background: linear-gradient(180deg, var(--ms-paper-2), var(--ms-paper));
  box-shadow: none;
  color: var(--ms-ink);
}
.matrix-studio .matrix-studio-note[data-layout="wx"],
.matrix-studio .matrix-studio-note[data-layout="wx"] .matrix-studio-block-wrap {
  gap: 0.15rem;
}
.matrix-studio .matrix-studio-note[data-layout="wx"] .matrix-studio-block {
  padding: 0.42rem 0.55rem;
  border-radius: 8px;
  border: 1px solid transparent;
  color: var(--ms-ink);
  font-size: 14.5px;
  line-height: 1.85;
  letter-spacing: 0.01em;
}
.matrix-studio .matrix-studio-note[data-layout="wx"] .matrix-studio-block:hover {
  background: rgb(111 91 255 / 7%);
  border-color: rgb(111 91 255 / 16%);
}
.matrix-studio .matrix-studio-note[data-layout="wx"] .matrix-studio-block[aria-pressed="true"] {
  background: rgb(111 91 255 / 13%);
  border-color: rgb(111 91 255 / 30%);
  box-shadow: inset 3px 0 0 var(--ms-iris);
}
.matrix-studio .matrix-studio-note[data-layout="wx"] .matrix-studio-block-wrap[data-kind="title"] .matrix-studio-block {
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.42;
  letter-spacing: -0.015em;
  padding-bottom: 0.5rem;
}
.matrix-studio .matrix-studio-note[data-layout="wx"] .matrix-studio-block-wrap[data-kind="digest"] .matrix-studio-block {
  color: var(--ms-ink-2);
  font-size: 12.5px;
  line-height: 1.7;
}
.matrix-studio .matrix-studio-note[data-layout="wx"] .matrix-studio-block-wrap[data-kind="heading"] .matrix-studio-block {
  margin-top: 0.75rem;
  font-size: 1.06rem;
  font-weight: 700;
  line-height: 1.6;
}
.matrix-studio .matrix-studio-note[data-layout="wx"] .matrix-studio-block-wrap[data-kind="quote"] .matrix-studio-block {
  border-left: 3px solid var(--ms-iris);
  border-radius: 0 8px 8px 0;
  background: rgb(111 91 255 / 6%);
  color: var(--ms-ink-2);
}
.matrix-studio .matrix-studio-note[data-layout="wx"] .matrix-studio-block-wrap[data-kind="source"] .matrix-studio-block,
.matrix-studio .matrix-studio-note[data-layout="wx"] .matrix-studio-block-wrap[data-kind="list"] .matrix-studio-block {
  color: var(--ms-ink-3);
  font-size: 11.5px;
  line-height: 1.7;
}
.matrix-studio .matrix-studio-note[data-layout="wx"] .matrix-studio-cover {
  border: 1px dashed var(--ms-paper-line);
  border-radius: 10px;
  background:
    repeating-linear-gradient(135deg, rgb(111 91 255 / 4%) 0 8px, transparent 8px 16px);
}
.matrix-studio .matrix-studio-note[data-layout="wx"] .matrix-studio-cover .matrix-studio-block {
  justify-content: center;
  color: var(--ms-ink-3);
  font-size: 11.5px;
}
.matrix-studio .matrix-studio-note[data-layout="wx"] .matrix-studio-hint {
  color: var(--ms-ink-3);
  font-size: 11.5px;
}
.matrix-studio .matrix-studio-note[data-layout="wx"] .matrix-studio-suggest {
  border: 1px solid #ddd3ff;
  border-radius: 12px;
  background: #f3efff;
  box-shadow: inset 3px 0 0 var(--ms-iris);
  color: var(--ms-ink);
}
.matrix-studio .matrix-studio-note[data-layout="wx"] .matrix-studio-suggest .matrix-studio-hint {
  color: var(--ms-ink-2);
}
.matrix-studio .matrix-studio-note[data-layout="wx"] .matrix-studio-suggest button {
  border: 1px solid #ddd3ff;
  border-radius: 999px;
  background: #fff;
  color: var(--ms-iris-ink);
  font-weight: 600;
}
.matrix-studio .matrix-studio-note[data-layout="wx"] .matrix-studio-suggest button:hover {
  background: #ece6ff;
}
.matrix-studio .matrix-studio-note[data-layout="wx"] .matrix-studio-suggest[data-state="stale"] {
  border-color: #f0d4a6;
  background: #fdf4e4;
  box-shadow: inset 3px 0 0 var(--ms-amber-2);
}
.matrix-studio .matrix-studio-note[data-layout="wx"] .matrix-studio-suggest[data-state="stale"] button {
  border-color: #ecd3a5;
  color: #925c00;
}
.matrix-studio .matrix-studio-note[data-layout="xhs"] {
  margin: 0.8rem 1rem 0.3rem;
}
.matrix-studio .matrix-studio-versions {
  margin: 0.7rem 1rem 0;
}

/* --- Phone preview, folded away ------------------------------------ */
.matrix-studio .matrix-studio-preview-panel {
  margin: 0.65rem 1rem 0.35rem;
  border: 1px solid var(--ms-paper-line);
  border-radius: 12px;
  background: #fbf7ed;
}
.matrix-studio .matrix-studio-preview-panel .matrix-studio-hint {
  color: var(--ms-ink-3);
}
.matrix-studio .matrix-studio-preview-panel > summary {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.55rem 0.75rem;
  list-style: none;
  cursor: pointer;
  border-radius: 12px;
  transition: background-color 140ms ease;
}
.matrix-studio .matrix-studio-preview-panel > summary::-webkit-details-marker {
  display: none;
}
.matrix-studio .matrix-studio-preview-panel > summary:hover {
  background: #f4ecdc;
}
.matrix-studio .matrix-studio-preview-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 12px;
  font-weight: 620;
  color: var(--ms-ink);
}
.matrix-studio .matrix-studio-preview-toggle .matrix-studio-glyph {
  color: var(--ms-teal);
}
.matrix-studio .matrix-studio-preview-chevron {
  display: inline-flex;
  margin-left: auto;
  color: var(--ms-ink-3);
  transition: transform 140ms ease;
}
.matrix-studio .matrix-studio-preview-panel[open] .matrix-studio-preview-chevron {
  transform: rotate(180deg);
}
.matrix-studio .matrix-studio-preview-panel .matrix-studio-device-wrap {
  padding: 0.1rem 0.8rem 0.9rem;
  border-top: 1px dashed #e2d7c2;
}
.matrix-studio .matrix-studio-device-controls {
  padding-top: 0.65rem;
  border-top: 0;
}
.matrix-studio .matrix-studio-device {
  margin: 0.4rem auto 0;
}

/* --- Evidence and delivery ---------------------------------------- */
.matrix-studio .matrix-studio-sheet .matrix-studio-evidence-block {
  margin: 0.35rem 1rem 0;
}
.matrix-studio .matrix-studio-sheet .matrix-studio-evidence li {
  border: 1px solid var(--ms-card-line);
  background: var(--ms-card-2);
}
.matrix-studio .matrix-studio-sheet .matrix-studio-draft-gate {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin: 0.65rem 1rem 1rem;
  padding: 0.9rem 1rem 1rem;
  border: 1px solid #efdab6;
  border-radius: 14px;
  background:
    linear-gradient(150deg, #fff7e8, #fffdf9 62%),
    var(--ms-paper-2);
  color: var(--ms-ink);
}
.matrix-studio .matrix-studio-sheet .matrix-studio-draft-gate > header {
  padding-bottom: 0.5rem;
  border-bottom: 1px dashed #eadcbf;
}
.matrix-studio .matrix-studio-sheet .matrix-studio-draft-gate > header h3 {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin: 0;
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: #a2660a;
}
.matrix-studio .matrix-studio-sheet .matrix-studio-draft-gate > header p,
.matrix-studio .matrix-studio-sheet .matrix-studio-draft-gate .matrix-studio-hint {
  margin: 0.15rem 0 0;
  color: #7c7160;
}
.matrix-studio .matrix-studio-sheet .matrix-studio-draft-gate > button.matrix-studio-primary {
  align-self: stretch;
  justify-content: center;
  min-height: 2.2rem;
  margin-top: 0.15rem;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--ms-iris), var(--ms-iris-2));
  box-shadow: 0 10px 20px -14px rgb(74 55 214 / 80%);
  font-size: 12.5px;
  font-weight: 620;
}
.matrix-studio .matrix-studio-sheet .matrix-studio-draft-gate > button.matrix-studio-primary:hover {
  filter: brightness(1.06);
}
.matrix-studio .matrix-studio-sheet .matrix-studio-cover-picker {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.matrix-studio .matrix-studio-sheet .matrix-studio-cover-picker > span {
  font-size: 11px;
  font-weight: 620;
  letter-spacing: 0.04em;
  color: #7a6f5c;
}
.matrix-studio .matrix-studio-sheet .matrix-studio-cover-picker > input {
  padding: 0.42rem 0.6rem;
  border: 1px solid #e6dcc9;
  border-radius: 9px;
  background: #fff;
  color: var(--ms-ink);
  font-size: 12px;
}
.matrix-studio .matrix-studio-sheet .matrix-studio-cover-picker > input::placeholder {
  color: #a89d8b;
}
.matrix-studio .matrix-studio-sheet .matrix-studio-cover-picker > input:focus {
  border-color: var(--ms-iris);
  outline: 2px solid rgb(111 91 255 / 16%);
  outline-offset: 1px;
}
.matrix-studio .matrix-studio-sheet .matrix-studio-check {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 12px;
  color: #6b6252;
}
.matrix-studio .matrix-studio-sheet .matrix-studio-check input[type="checkbox"] {
  accent-color: var(--ms-iris);
}

/* --- Assistant column: a light chat beside the paper --------------- */
.matrix-studio .matrix-studio-talk {
  position: sticky;
  top: 0.4rem;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  padding: 0.9rem 0.95rem 1rem;
  height: calc(100vh - 14rem);
  min-height: 23rem;
  max-height: 46rem;
  overflow: hidden;
  border: 1px solid #e8dfce;
  border-radius: 18px;
  background: linear-gradient(180deg, #fffefb, #fbf6ec);
  color: var(--ms-ink);
  box-shadow: 0 22px 44px -40px rgb(44 32 12 / 60%);
}
.matrix-studio .matrix-studio-talk-head {
  align-items: center;
  padding-bottom: 0.6rem;
  border-bottom: 1px solid #ece3d2;
}
.matrix-studio .matrix-studio-talk .matrix-studio-hint {
  color: var(--ms-ink-3);
}
.matrix-studio .matrix-studio-talk-mark {
  display: grid;
  place-items: center;
  flex: none;
  width: 1.95rem;
  height: 1.95rem;
  border-radius: 11px;
  color: #fff;
  background: linear-gradient(140deg, var(--ms-teal), #58d6c8);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 28%),
    0 8px 16px -10px color-mix(in srgb, #0dab9a 85%, transparent);
}
.matrix-studio .matrix-studio-talk-intro {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.05rem;
  min-width: 0;
}
.matrix-studio .matrix-studio-talk-intro .matrix-studio-hint {
  font-size: 10px;
}
.matrix-studio .matrix-studio-talk-title {
  font-size: 13px;
  font-weight: 680;
  letter-spacing: -0.005em;
  color: var(--ms-ink);
}
.matrix-studio .matrix-studio-talk-state {
  flex: none;
  padding: 0.16rem 0.5rem;
  border-radius: 999px;
  border: 1px solid #bfe7df;
  background: #e9faf6;
  color: #0a7d71;
  font-size: 10.5px;
  font-weight: 600;
}
.matrix-studio .matrix-studio-talk-state[data-streaming="true"] {
  border-color: #f0d4a6;
  background: #fdf4e4;
  color: #925c00;
}
.matrix-studio .matrix-studio-talk[data-talk="live"] .matrix-studio-transcript {
  gap: 0.55rem;
  min-height: 3rem;
  max-height: none;
  flex: 1 1 auto;
  overflow-y: auto;
  padding-right: 0.15rem;
}
.matrix-studio .matrix-studio-talk-empty {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.55rem;
  padding: 1rem 0.95rem 1rem;
  border: 1px dashed #bfe7df;
  border-radius: 14px;
  background: linear-gradient(150deg, #effbf8, #f9fefd 70%);
}
.matrix-studio .matrix-studio-talk-empty-title {
  margin: 0;
  font-size: 12.5px;
  font-weight: 620;
  line-height: 1.6;
  color: #2f534d;
}
.matrix-studio .matrix-studio-quick {
  display: flex;
  flex-wrap: wrap;
  gap: 0.32rem;
  margin-top: 0.1rem;
}
.matrix-studio .matrix-studio-quick-prompt {
  padding: 0.3rem 0.68rem;
  border: 1px solid #b9e3da;
  border-radius: 999px;
  background: #fff;
  color: #0a7d71;
  font-size: 11.5px;
  font-weight: 600;
  box-shadow: 0 2px 5px -3px rgb(13 171 154 / 45%);
}
.matrix-studio .matrix-studio-quick-prompt:hover {
  background: #e3f7f3;
  border-color: #8ed7ca;
}
.matrix-studio .matrix-studio-live-row.matrix-studio-live-mine {
  border-radius: 13px;
  background: linear-gradient(135deg, var(--ms-iris), var(--ms-iris-2));
  color: #fff;
  box-shadow: 0 12px 24px -18px color-mix(in srgb, #6f5bff 90%, transparent);
}
.matrix-studio .matrix-studio-live-row.matrix-studio-live-assistant {
  border: 1px solid #e8dfcd;
  border-radius: 13px;
  background: #fffdf8;
  color: var(--ms-ink);
  font-size: 12.5px;
  line-height: 1.7;
}
.matrix-studio .matrix-studio-live-row.matrix-studio-live-tool {
  color: var(--ms-ink-3);
  border-left-color: #bfe7df;
}
.matrix-studio .matrix-studio-talk .matrix-studio-adopt {
  border-top-color: #ece3d2;
}
.matrix-studio .matrix-studio-composer {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  margin-top: auto;
  padding: 0.6rem;
  border: 1px solid #e8dfcd;
  border-radius: 14px;
  background: #fffdf8;
  box-shadow: inset 0 1px 0 #fff, 0 10px 24px -26px rgb(44 32 12 / 50%);
}
.matrix-studio .matrix-studio-composer .matrix-studio-ask {
  gap: 0.25rem;
}
.matrix-studio .matrix-studio-composer .matrix-studio-ask > span {
  font-size: 10px;
  letter-spacing: 0.06em;
  color: #8a7f6a;
  opacity: 1;
}
.matrix-studio .matrix-studio-composer textarea {
  min-height: 3.6rem;
  padding: 0.5rem 0.65rem;
  border: 1px solid #e6dcc9;
  border-radius: 10px;
  background: #fff;
  color: var(--ms-ink);
  font-size: 12.5px;
  line-height: 1.6;
}
.matrix-studio .matrix-studio-composer textarea::placeholder {
  color: #a89d8b;
}
.matrix-studio .matrix-studio-composer textarea:focus {
  border-color: var(--ms-iris);
  outline: 2px solid rgb(111 91 255 / 15%);
  outline-offset: 1px;
}
.matrix-studio .matrix-studio-talk .matrix-studio-alert {
  border-color: #f3c9d0;
  background: #fdeef0;
  color: #8d2532;
}
.matrix-studio .matrix-studio-talk .matrix-studio-material-confirm {
  border-color: #e6dcc9;
  background: #fff8ec;
  color: #6b6252;
}
.matrix-studio .matrix-studio-composer-actions {
  justify-content: flex-end;
  align-items: center;
}
.matrix-studio .matrix-studio-composer-actions > button.matrix-studio-primary {
  gap: 0.3rem;
  min-height: 2rem;
  padding: 0.3rem 0.95rem;
  font-size: 12px;
  border-radius: 999px;
}
.matrix-studio .matrix-studio-talk .matrix-studio-quote {
  border: 1px solid #bfe7df;
  border-radius: 10px;
  background: #eefaf7;
  color: #2f534d;
  font-size: 11.5px;
}
.matrix-studio .matrix-studio-talk .matrix-studio-quote button {
  background: #fff;
  border: 1px solid #bfe7df;
  color: #0a7d71;
}

/* --- Narrow windows ------------------------------------------------ */
@media (max-width: 960px) {
  .matrix-studio .matrix-studio-canvas {
    grid-template-columns: minmax(0, 1fr);
  }
  .matrix-studio .matrix-studio-talk {
    position: static;
    height: auto;
    max-height: none;
  }
  .matrix-studio .matrix-studio-brief-grid,
  .matrix-studio .matrix-studio-brief-picks {
    grid-template-columns: minmax(0, 1fr);
    max-width: none;
  }
  .matrix-studio .matrix-studio-brief-foot-hint {
    text-align: left;
  }
}
@media (max-width: 620px) {
  .matrix-studio .matrix-studio-create-head {
    align-items: flex-start;
  }
  .matrix-studio .matrix-studio-steps {
    width: 100%;
  }
  .matrix-studio .matrix-studio-sheet-head {
    padding: 0.75rem 0.8rem 0.65rem;
  }
  .matrix-studio .matrix-studio-sheet .matrix-studio-note[data-layout="wx"] {
    margin: 0.7rem 0.65rem 0.4rem;
    padding: 1rem 0.9rem 1.2rem;
  }
  .matrix-studio .matrix-studio-brief {
    padding: 0.8rem 0.8rem 0.9rem;
  }
}
`;
//# sourceMappingURL=styles-create.js.map