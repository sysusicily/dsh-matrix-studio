/**
 * The topic card and the text it puts in front of a model turn.
 * Assembling the brief prompt is a pure function so the same wording is used
 * by the page, the tests, and any later caller.
 */

import { useState, type FormEvent, type ReactNode } from 'react'
import { BRIEF_LIMITS, charCountOf, type Brief, type BriefInput, type SourceRef } from '../shared/work.js'
import type { MaterialExcerpt, MaterialRequest } from '../shared/material.js'
import { Glyph } from './glyphs.js'
import type { StudioKey } from './locales.js'

type Translate = (key: StudioKey, params?: Record<string, unknown>) => string

/** What an empty optional field means to the model. These are never stored. */
export const BRIEF_DEFAULTS = {
  requirements: '信息清楚、语气平实',
  audience: '对该话题有兴趣的普通读者',
  tone: '克制可信',
  length: '1000–1500 字',
} as const

/** Preset choices the card offers. A free value typed elsewhere still works. */
export const TONE_OPTIONS = ['克制可信', '温和亲切', '直接犀利', '轻松有趣'] as const
export const LENGTH_OPTIONS = ['800–1000 字', '1000–1500 字', '1500–2200 字'] as const

export interface BriefPromptOptions {
  /** The user's instruction for this round. Empty for the first turn. */
  instruction?: string
}

/**
 * The first content block of every pipeline turn: the brief, with defaults
 * filled in for blank fields, followed by this round's instruction.
 */
export function briefPrompt(brief: Brief | undefined, options: BriefPromptOptions = {}): string {
  const instruction = (options.instruction ?? '').trim()
  if (brief === undefined) return instruction
  const lines = [
    '【选题】',
    `主题：${brief.topic}`,
    `要求：${brief.requirements ?? BRIEF_DEFAULTS.requirements}`,
    `受众：${brief.audience ?? BRIEF_DEFAULTS.audience}`,
    `语气：${brief.tone ?? BRIEF_DEFAULTS.tone}`,
    `篇幅：${brief.length ?? BRIEF_DEFAULTS.length}`,
  ]
  const head = lines.join('\n')
  return instruction.length === 0 ? head : `${head}\n\n【这一轮】\n${instruction}`
}

/**
 * The complete turn text: brief, then each material, then the instruction.
 *
 * Order is fixed so the model reads the material as reference rather than as an
 * instruction, and so repeated turns reuse the same prefix. A material trimmed
 * to fit the budget is labelled 节选 so the model knows it is incomplete.
 */
export function turnPrompt(input: {
  brief: Brief | undefined
  materials?: readonly MaterialExcerpt[] | undefined
  instruction?: string | undefined
}): string {
  const parts: string[] = []
  const head = briefPrompt(input.brief)
  if (head.length > 0) parts.push(head)
  const materials = input.materials ?? []
  materials.forEach((material, index) => {
    if (material.text.trim().length === 0) {
      // Out of budget: say so instead of sending an empty body.
      parts.push(`【素材 ${index + 1}/${materials.length} · ${material.title}（超出预算，未发送）】`)
      return
    }
    const label = material.partial ? '节选' : '全文'
    parts.push(`【素材 ${index + 1}/${materials.length} · ${material.title}（${label}）】\n${material.text}`)
  })
  const instruction = (input.instruction ?? '').trim()
  if (instruction.length > 0) parts.push(`【这一轮】\n${instruction}`)
  return parts.join('\n\n')
}

export interface BriefCardProps {
  t: Translate
  brief: Brief | undefined
  /** True once the work has body blocks; the card collapses to one line. */
  collapsed: boolean
  saving: boolean
  error?: string | undefined
  onSave: (brief: BriefInput) => void
  /** Save the typed topic card and hand it to the assistant for the first turn. */
  onStart: (brief: BriefInput) => void
  onExpand: () => void
  /** Material references already attached to this work. */
  sources?: readonly SourceRef[] | undefined
  /** Add one material. Absent hides the material controls. */
  onAddMaterial?: ((request: MaterialRequest) => void) | undefined
  onRemoveMaterial?: ((materialId: string) => void) | undefined
  /** Estimated characters this work would send. */
  estimateChars?: number | undefined
  /** Set while a material is being fetched. */
  addingMaterial?: boolean
  materialError?: string | undefined
}

interface Draft {
  topic: string
  requirements: string
  audience: string
  tone: string
  length: string
}

/**
 * The card's own state. `chosen` remembers which optional fields the user
 * actually touched: a value shown as a default but never touched is not saved,
 * so a card where only the topic was typed leaves the file with only `topic`.
 */
interface DraftState {
  fields: Draft
  chosen: { requirements: boolean; audience: boolean; tone: boolean; length: boolean }
}

function draftOf(brief: Brief | undefined): DraftState {
  return {
    fields: {
      topic: brief?.topic ?? '',
      requirements: brief?.requirements ?? '',
      audience: brief?.audience ?? '',
      tone: brief?.tone ?? BRIEF_DEFAULTS.tone,
      length: brief?.length ?? BRIEF_DEFAULTS.length,
    },
    chosen: {
      requirements: (brief?.requirements ?? '').length > 0,
      audience: (brief?.audience ?? '').length > 0,
      tone: brief?.tone !== undefined,
      length: brief?.length !== undefined,
    },
  }
}

/** The topic card. Only the topic blocks the start button. */
export function BriefCard({
  t, brief, collapsed, saving, error, onSave, onStart, onExpand,
  sources, onAddMaterial, onRemoveMaterial, estimateChars, addingMaterial, materialError,
}: BriefCardProps): ReactNode {
  const [draft, setDraft] = useState<DraftState>(() => draftOf(brief))
  const [boundTopic, setBoundTopic] = useState(brief?.topic ?? '')
  const [local, setLocal] = useState<string | undefined>(undefined)
  const [link, setLink] = useState('')
  const [pastedOpen, setPastedOpen] = useState(false)
  const [pasted, setPasted] = useState('')

  // A different work means a different card. Re-sync rather than carry the
  // previous work's text into this one.
  if ((brief?.topic ?? '') !== boundTopic && local === undefined) {
    setBoundTopic(brief?.topic ?? '')
    setDraft(draftOf(brief))
  }

  const fields = draft.fields
  const chosen = draft.chosen
  const topic = fields.topic.trim()
  const topicCount = charCountOf(fields.topic)
  const tooLong = charCountOf(topic) > BRIEF_LIMITS.topic
  const canStart = topic.length > 0 && !tooLong && !saving
  const sourceCount = sources?.length ?? 0
  const materialsExpanded = sourceCount > 0 || addingMaterial === true || materialError !== undefined || pastedOpen

  if (collapsed) {
    return (
      <div className="dsh-matrix-studio-brief" data-brief="collapsed">
        <span className="dsh-matrix-studio-brief-mark" aria-hidden="true"><Glyph name="sparkles" size={14} /></span>
        <div className="dsh-matrix-studio-brief-summary">
          <span className="dsh-matrix-studio-brief-summary-label">{t('briefTopic')}</span>
          <span data-brief-topic="">{brief?.topic ?? t('briefTitle')}</span>
        </div>
        <span className="dsh-matrix-studio-brief-tags">
          {brief?.tone !== undefined ? <span className="dsh-matrix-studio-brief-tag" data-tone="">{brief.tone}</span> : null}
          {brief?.length !== undefined ? <span className="dsh-matrix-studio-brief-tag">{brief.length}</span> : null}
          {sourceCount > 0 ? <span className="dsh-matrix-studio-brief-tag">{t('materialsTitle')} {t('materialsCount', { n: sourceCount })}</span> : null}
        </span>
        <button type="button" data-action="edit-brief" onClick={onExpand}>
          <Glyph name="config" size={12} />
          {t('briefEdit')}
        </button>
      </div>
    )
  }

  /** The topic is the only field that blocks; everything else is optional. */
  function inputOf(): BriefInput | undefined {
    if (!canStart) {
      setLocal(tooLong ? t('briefTopicTooLong', { max: BRIEF_LIMITS.topic }) : t('briefTopicRequired'))
      return undefined
    }
    setLocal(undefined)
    // Only a field the user touched is written. A default shown on the card is
    // prompt-only and never lands on the work.
    return {
      topic,
      ...(chosen.requirements && fields.requirements.trim().length > 0 ? { requirements: fields.requirements.trim() } : {}),
      ...(chosen.audience && fields.audience.trim().length > 0 ? { audience: fields.audience.trim() } : {}),
      ...(chosen.tone && fields.tone.trim().length > 0 ? { tone: fields.tone.trim() } : {}),
      ...(chosen.length && fields.length.trim().length > 0 ? { length: fields.length.trim() } : {}),
    }
  }

  function submit(event: FormEvent): void {
    event.preventDefault()
    const input = inputOf()
    if (input !== undefined) onSave(input)
  }

  function start(): void {
    const input = inputOf()
    if (input !== undefined) onStart(input)
  }

  function pickTone(value: string): void {
    setDraft(state => ({ fields: { ...state.fields, tone: value }, chosen: { ...state.chosen, tone: true } }))
  }

  function pickLength(value: string): void {
    setDraft(state => ({ fields: { ...state.fields, length: value }, chosen: { ...state.chosen, length: true } }))
  }

  return (
    <form className="dsh-matrix-studio-brief" data-brief="open" onSubmit={submit}>
      <header className="dsh-matrix-studio-brief-head">
        <span className="dsh-matrix-studio-brief-mark" aria-hidden="true"><Glyph name="sparkles" size={16} /></span>
        <div className="dsh-matrix-studio-brief-intro">
          <h3>{t('briefTitle')}</h3>
          <p className="dsh-matrix-studio-hint">{t('briefLead')}</p>
        </div>
        <span className="dsh-matrix-studio-brief-required">{t('briefRequired')}</span>
      </header>
      <label className="dsh-matrix-studio-field dsh-matrix-studio-field-topic">
        <span className="dsh-matrix-studio-field-head">
          <span>{t('briefTopic')}</span>
          <span className="dsh-matrix-studio-char-count" data-over={tooLong ? 'true' : 'false'}>
            {topicCount}/{BRIEF_LIMITS.topic}
          </span>
        </span>
        <input
          aria-label={t('briefTopic')}
          data-field="topic"
          value={fields.topic}
          maxLength={BRIEF_LIMITS.topic}
          placeholder={t('briefTopicHint')}
          autoFocus
          onChange={event => {
            setLocal(undefined)
            setDraft(state => ({ ...state, fields: { ...state.fields, topic: event.target.value } }))
          }}
        />
      </label>
      <div className="dsh-matrix-studio-brief-picks">
        <div className="dsh-matrix-studio-field">
          <span>{t('briefTone')}</span>
          <div className="dsh-matrix-studio-pill-group" role="group" aria-label={t('briefTone')}>
            {TONE_OPTIONS.map(option => (
              <button
                key={option}
                type="button"
                className="dsh-matrix-studio-pill-pick"
                aria-pressed={fields.tone === option}
                data-chosen={chosen.tone && fields.tone === option ? 'true' : 'false'}
                onClick={() => { pickTone(option) }}
              >
                {option}
              </button>
            ))}
          </div>
          <select
            aria-label={t('briefTone')}
            data-field="tone"
            className="dsh-matrix-studio-sr-only"
            tabIndex={-1}
            aria-hidden="true"
            value={fields.tone}
            onChange={event => { pickTone(event.target.value) }}
          >
            {TONE_OPTIONS.map(option => <option key={option} value={option}>{option}</option>)}
          </select>
        </div>
        <div className="dsh-matrix-studio-field">
          <span>{t('briefLength')}</span>
          <div className="dsh-matrix-studio-pill-group" role="group" aria-label={t('briefLength')}>
            {LENGTH_OPTIONS.map(option => (
              <button
                key={option}
                type="button"
                className="dsh-matrix-studio-pill-pick"
                aria-pressed={fields.length === option}
                data-chosen={chosen.length && fields.length === option ? 'true' : 'false'}
                onClick={() => { pickLength(option) }}
              >
                {option}
              </button>
            ))}
          </div>
          <select
            aria-label={t('briefLength')}
            data-field="length"
            className="dsh-matrix-studio-sr-only"
            tabIndex={-1}
            aria-hidden="true"
            value={fields.length}
            onChange={event => { pickLength(event.target.value) }}
          >
            {LENGTH_OPTIONS.map(option => <option key={option} value={option}>{option}</option>)}
          </select>
        </div>
      </div>
      <div className="dsh-matrix-studio-brief-grid">
        <label className="dsh-matrix-studio-field">
          <span>{t('briefRequirements')}</span>
          <textarea
            aria-label={t('briefRequirements')}
            data-field="requirements"
            rows={2}
            maxLength={BRIEF_LIMITS.requirements}
            placeholder={BRIEF_DEFAULTS.requirements}
            value={fields.requirements}
            onChange={event => {
              const value = event.target.value
              setDraft(state => ({
                fields: { ...state.fields, requirements: value },
                chosen: { ...state.chosen, requirements: value.trim().length > 0 },
              }))
            }}
          />
        </label>
        <label className="dsh-matrix-studio-field">
          <span>{t('briefAudience')}</span>
          <input
            aria-label={t('briefAudience')}
            data-field="audience"
            maxLength={BRIEF_LIMITS.audience}
            placeholder={BRIEF_DEFAULTS.audience}
            value={fields.audience}
            onChange={event => {
              const value = event.target.value
              setDraft(state => ({
                fields: { ...state.fields, audience: value },
                chosen: { ...state.chosen, audience: value.trim().length > 0 },
              }))
            }}
          />
        </label>
      </div>
      {brief !== undefined ? <p className="dsh-matrix-studio-hint dsh-matrix-studio-brief-note">{t('briefOnlyNextTurn')}</p> : null}
      {onAddMaterial !== undefined ? (
        <details className="dsh-matrix-studio-brief-materials" data-materials={materialsExpanded ? 'open' : 'closed'} open={materialsExpanded}>
          <summary>
            <span className="dsh-matrix-studio-brief-materials-title">{t('materialsTitle')}</span>
            <span className="dsh-matrix-studio-hint" data-material-count="">
              {t('materialsCount', { n: sourceCount })}
            </span>
            <span className="dsh-matrix-studio-brief-materials-add">{t('materialsAdd')}</span>
          </summary>
          {sourceCount === 0 ? (
            <p className="dsh-matrix-studio-hint">{t('materialsEmpty')}</p>
          ) : null}
          <div className="dsh-matrix-studio-actions dsh-matrix-studio-material-row">
            <input
              aria-label={t('materialLink')}
              data-field="material-link"
              placeholder={t('materialLinkPlaceholder')}
              value={link}
              onChange={event => { setLink(event.target.value) }}
              onKeyDown={event => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  if (link.trim().length > 0 && addingMaterial !== true) {
                    onAddMaterial({ kind: 'cloud-doc', url: link.trim() })
                    setLink('')
                  }
                }
              }}
            />
            <button
              type="button"
              data-action="add-link"
              disabled={link.trim().length === 0 || addingMaterial === true}
              onClick={() => {
                onAddMaterial({ kind: 'cloud-doc', url: link.trim() })
                setLink('')
              }}
            >
              {t('materialAddLink')}
            </button>
            <button
              type="button"
              data-action="toggle-paste"
              aria-expanded={pastedOpen}
              onClick={() => { setPastedOpen(open => !open) }}
            >
              {t('materialPaste')}
            </button>
          </div>
          {pastedOpen ? (
            <div className="dsh-matrix-studio-brief-paste">
              <textarea
                aria-label={t('materialPaste')}
                data-field="material-paste"
                rows={3}
                value={pasted}
                onChange={event => { setPasted(event.target.value) }}
              />
              <button
                type="button"
                data-action="add-paste"
                disabled={pasted.trim().length === 0 || addingMaterial === true}
                onClick={() => {
                  onAddMaterial({ kind: 'pasted', text: pasted })
                  setPasted('')
                  setPastedOpen(false)
                }}
              >
                {t('materialAddPaste')}
              </button>
            </div>
          ) : null}
          {sourceCount > 0 ? (
            <ul className="dsh-matrix-studio-materials" aria-label={t('materialsTitle')}>
              {sources?.map(source => (
                <li key={source.id} data-material={source.id} data-kind={source.kind}>
                  <span className="dsh-matrix-studio-material-title">{source.title}</span>
                  <span className="dsh-matrix-studio-hint" data-material-size="">{t('materialChars', { n: source.chars })}</span>
                  {source.truncated ? <span className="dsh-matrix-studio-chip" data-truncated="true">{t('materialTruncated')}</span> : null}
                  {onRemoveMaterial !== undefined ? (
                    <button
                      type="button"
                      data-action="remove-material"
                      data-material-id={source.id}
                      aria-label={`${t('materialRemove')} ${source.title}`}
                      onClick={() => { onRemoveMaterial(source.id) }}
                    >
                      ×
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}
          {addingMaterial === true ? <p className="dsh-matrix-studio-hint" data-material="adding">{t('materialAdding')}</p> : null}
          {estimateChars !== undefined && estimateChars > 0 ? (
            <p className="dsh-matrix-studio-hint" data-material-estimate="">
              {t('materialEstimate', { n: estimateChars })}
            </p>
          ) : null}
          {materialError !== undefined ? <p role="alert" className="dsh-matrix-studio-alert"><span>{materialError}</span></p> : null}
        </details>
      ) : null}
      <div className="dsh-matrix-studio-brief-foot">
        <span className="dsh-matrix-studio-hint dsh-matrix-studio-brief-defaults">{t('briefStartHint')}</span>
        <div className="dsh-matrix-studio-brief-actions">
          <button type="submit" data-action="save-brief" disabled={!canStart}>
            {t('briefSave')}
          </button>
          <button
            type="button"
            className="dsh-matrix-studio-primary"
            data-action="start-writing"
            disabled={!canStart}
            title={t('briefStartHint')}
            onClick={start}
          >
            {brief === undefined ? t('briefStart') : t('briefContinue')}
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
      {local !== undefined ? <p role="alert" className="dsh-matrix-studio-alert"><span>{local}</span></p> : null}
      {error !== undefined ? <p role="alert" className="dsh-matrix-studio-alert"><span>{error}</span></p> : null}
    </form>
  )
}
