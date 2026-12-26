import type { CommitResult, DocDocument, DocFormat } from '../../../../shared/doc.js'
import type { Work } from '../../../../shared/work.js'

interface FormatInfo {
  id: DocFormat
  available: boolean
  disabledReasonKey: string
}

/** The host supplies profile-bound storage. Never capture a store in the global registry. */
export interface DocFormatAdapter extends FormatInfo {
  create(work: Work, title: string): Promise<DocDocument>
  load(workId: string): Promise<DocDocument>
  save(doc: DocDocument, baseDocRevision: number, opId: string): Promise<CommitResult>
  export?(doc: DocDocument): Promise<{ filename: string; html: string }>
}

const html = { id: 'html', available: true, disabledReasonKey: '' } as const
const markdown = { id: 'markdown', available: true, disabledReasonKey: '' } as const
const docx = { id: 'docx', available: true, disabledReasonKey: '' } as const
const pptx = { id: 'pptx', available: true, disabledReasonKey: '' } as const

export const docFormats: FormatInfo[] = [html, markdown, docx, pptx]
  .map(({ id, available, disabledReasonKey }) => ({ id, available, disabledReasonKey }))

export function docAdapters(store: Omit<DocFormatAdapter, keyof FormatInfo>): Record<DocFormat, DocFormatAdapter> {
  const bind = (meta: FormatInfo): DocFormatAdapter => ({
    ...meta,
    create: (work, title) => store.create(work, title),
    load: id => store.load(id),
    save: (doc, revision, opId) => store.save(doc, revision, opId),
    export: store.export?.bind(store),
  })
  return {
    html: bind(html),
    markdown: bind(markdown),
    docx: bind(docx),
    pptx: bind(pptx),
  }
}
