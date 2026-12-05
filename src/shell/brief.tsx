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
  onStart: () => void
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
  const tooLong = charCountOf(topic) > BRIEF_LIMITS.topic
  const canStart = topic.length > 0 && !tooLong && !saving

  if (collapsed) {
    return (
      <div className="matrix-studio-brief" data-brief="collapsed">
        <div className="matrix-studio-brief-summary">
          <Glyph name="create" size={13} />
          <span data-brief-topic="">{brief?.topic ?? t('briefTitle')}</span>
        </div>
        <button type="button" data-action="edit-brief" onClick={onExpand}>{t('briefEdit')}</button>
      </div>
    )
  }

  function submit(event: FormEvent): void {
    event.preventDefault()
    if (!canStart) {
      setLocal(tooLong ? t('briefTopicTooLong', { max: BRIEF_LIMITS.topic }) : t('briefTopicRequired'))
      return
    }
    setLocal(undefined)
    // Only a field the user touched is written. A default shown on the card is
    // prompt-only and never lands on the work.
    const input: BriefInput = {
      topic,
      ...(chosen.requirements && fields.requirements.trim().length > 0 ? { requirements: fields.requirements.trim() } : {}),
      ...(chosen.audience && fields.audience.trim().length > 0 ? { audience: fields.audience.trim() } : {}),
      ...(chosen.tone && fields.tone.trim().length > 0 ? { tone: fields.tone.trim() } : {}),
      ...(chosen.length && fields.length.trim().length > 0 ? { length: fields.length.trim() } : {}),
    }
    onSave(input)
  }

  return (
    <form className="matrix-studio-brief" data-brief="open" onSubmit={submit}>
      <h3>{t('briefTitle')}</h3>
      <p className="matrix-studio-hint">{t('briefLead')}</p>
      <label className="matrix-studio-field">
        <span>{t('briefTopic')}</span>
        <input
          aria-label={t('briefTopic')}
          data-field="topic"
          value={fields.topic}
          maxLength={BRIEF_LIMITS.topic}
          autoFocus
          onChange={event => { setDraft(state => ({ ...state, fields: { ...state.fields, topic: event.target.value } })) }}
        />
      </label>
      <label className="matrix-studio-field">
        <span>{t('briefRequirements')}</span>
        <textarea
          aria-label={t('briefRequirements')}
          data-field="requirements"
          rows={3}
          maxLength={BRIEF_LIMITS.requirements}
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
      <div className="matrix-studio-brief-row">
        <label className="matrix-studio-field">
          <span>{t('briefAudience')}</span>
          <input
            aria-label={t('briefAudience')}
            data-field="audience"
            maxLength={BRIEF_LIMITS.audience}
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
        <label className="matrix-studio-field">
          <span>{t('briefTone')}</span>
          <select
            aria-label={t('briefTone')}
            data-field="tone"
            value={fields.tone}
            onChange={event => {
              // Choosing a value in the list is a decision, so it is saved.
              const value = event.target.value
              setDraft(state => ({ fields: { ...state.fields, tone: value }, chosen: { ...state.chosen, tone: true } }))
            }}
          >
            {TONE_OPTIONS.map(option => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>
        <label className="matrix-studio-field">
          <span>{t('briefLength')}</span>
          <select
            aria-label={t('briefLength')}
            data-field="length"
            value={fields.length}
            onChange={event => {
              const value = event.target.value
              setDraft(state => ({ fields: { ...state.fields, length: value }, chosen: { ...state.chosen, length: true } }))
            }}
          >
            {LENGTH_OPTIONS.map(option => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>
      </div>
      <p className="matrix-studio-hint">{t('briefDefaults')}</p>
      {brief !== undefined ? <p className="matrix-studio-hint">{t('briefOnlyNextTurn')}</p> : null}
      {onAddMaterial !== undefined ? (
        <section className="matrix-studio-brief-materials" data-materials="open">
          <header>
            <strong>{t('materialsTitle')}</strong>
            <span className="matrix-studio-hint" data-material-count="">
              {t('materialsCount', { n: sources?.length ?? 0 })}
            </span>
          </header>
          <p className="matrix-studio-hint">{t('materialsLead')}</p>
          <div className="matrix-studio-actions">
            <input
              aria-label={t('materialLink')}
              data-field="material-link"
              placeholder={t('materialLinkPlaceholder')}
              value={link}
              onChange={event => { setLink(event.target.value) }}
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
            <button type="button" data-action="toggle-paste" onClick={() => { setPastedOpen(open => !open) }}>
              {t('materialPaste')}
            </button>
          </div>
          {pastedOpen ? (
            <div className="matrix-studio-brief-paste">
              <textarea
                aria-label={t('materialPaste')}
                data-field="material-paste"
                rows={4}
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
          {(sources?.length ?? 0) > 0 ? (
            <ul className="matrix-studio-materials" aria-label={t('materialsTitle')}>
              {sources?.map(source => (
                <li key={source.id} data-material={source.id} data-kind={source.kind}>
                  <span className="matrix-studio-material-title">{source.title}</span>
                  <span className="matrix-studio-hint" data-material-size="">{t('materialChars', { n: source.chars })}</span>
                  {source.truncated ? <span className="matrix-studio-chip" data-truncated="true">{t('materialTruncated')}</span> : null}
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
          {addingMaterial === true ? <p className="matrix-studio-hint" data-material="adding">{t('materialAdding')}</p> : null}
          {estimateChars !== undefined && estimateChars > 0 ? (
            <p className="matrix-studio-hint" data-material-estimate="">
              {t('materialEstimate', { n: estimateChars })}
            </p>
          ) : null}
          {materialError !== undefined ? <p role="alert" className="matrix-studio-alert"><span>{materialError}</span></p> : null}
        </section>
      ) : null}
      <div className="matrix-studio-brief-actions">
        <button type="submit" className="matrix-studio-primary" data-action="save-brief" disabled={!canStart}>
          {t('briefSave')}
        </button>
        <button type="button" data-action="start-writing" disabled={!canStart} onClick={onStart}>
          {brief === undefined ? t('briefStart') : t('briefContinue')}
        </button>
      </div>
      {local !== undefined ? <p role="alert" className="matrix-studio-alert"><span>{local}</span></p> : null}
      {error !== undefined ? <p role="alert" className="matrix-studio-alert"><span>{error}</span></p> : null}
    </form>
  )
}
