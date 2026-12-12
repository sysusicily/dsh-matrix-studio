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

function stub(id: Exclude<DocFormat, 'html'>, disabledReasonKey: string): DocFormatAdapter {
  async function unavailable(): Promise<never> { throw new Error('FORMAT_UNAVAILABLE') }
  return { id, available: false, disabledReasonKey, create: unavailable, load: unavailable, save: unavailable }
}

const html = { id: 'html', available: true, disabledReasonKey: '' } as const
const disabled = {
  docx: stub('docx', 'wordFormatSoon'),
  pptx: stub('pptx', 'pptFormatSoon'),
  'wps-ap': stub('wps-ap', 'wpsApFormatSoon'),
  'feishu-doc': stub('feishu-doc', 'feishuFormatSoon'),
  'tencent-doc': stub('tencent-doc', 'tencentFormatSoon'),
}

export const docFormats: FormatInfo[] = [html, ...Object.values(disabled)]
  .map(({ id, available, disabledReasonKey }) => ({ id, available, disabledReasonKey }))

export function docAdapters(store: Omit<DocFormatAdapter, keyof FormatInfo>): Record<DocFormat, DocFormatAdapter> {
  return {
    html: {
      ...html,
      create: (work, title) => store.create(work, title),
      load: id => store.load(id),
      save: (doc, revision, opId) => store.save(doc, revision, opId),
      export: store.export?.bind(store),
    },
    ...disabled,
  }
}
