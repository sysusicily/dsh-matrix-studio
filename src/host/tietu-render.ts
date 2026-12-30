/**
 * Host-side PNG renderer & asset store for WeChat Tietu (image-post) cards.
 * Uses `sharp` to render 1080×1440 (3:4) SVG card templates into crisp PNGs
 * and manages imported local JPG/PNG images under `works/<workId>/assets/`.
 */

import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { basename, isAbsolute, join } from 'node:path'
import { loadSharp } from './doc-assets.js'
import { renderTietuCardSvg, TIETU_LIMITS } from '../shared/tietu.js'
import {
  computeCoverCrops,
  renderArticleCoverSvg,
  WX_COVER_HEIGHT,
  WX_COVER_SQUARE_SIZE,
  WX_COVER_WIDE_HEIGHT,
  WX_COVER_WIDE_WIDTH,
  WX_COVER_WIDTH,
  type RenderArticleCoverInput,
} from '../shared/wx-cover.js'
import { assertWorkId, type TietuCard, type TietuSkinId, type Work } from '../shared/work.js'

export interface WxAssetBytes {
  filename: string
  mime: 'image/png' | 'image/jpeg'
  bytes: Uint8Array
  sha256: string
}

export function sha256Hex(bytes: Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex')
}

export function wxAssetsDir(worksDir: string, workId: string): string {
  return join(worksDir, assertWorkId(workId), 'assets')
}

function safeAssetName(name: string): string {
  const clean = basename(name).replace(/[^\w.-]+/g, '_')
  return clean.length > 0 ? clean.slice(0, 80) : 'asset.png'
}

function resolveAssetPath(worksDir: string, workId: string, assetPath: string): string {
  if (isAbsolute(assetPath)) return assetPath
  return join(wxAssetsDir(worksDir, workId), safeAssetName(assetPath))
}

function mimeFromName(name: string): 'image/png' | 'image/jpeg' | undefined {
  const ext = /\.([A-Za-z0-9]+)$/.exec(name.trim())?.[1]?.toLowerCase()
  if (ext === 'png') return 'image/png'
  if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg'
  return undefined
}

/** Render one template TietuCard to a 1080×1440 PNG file and return its filename & sha256. */
export async function renderTemplateCardPng(
  worksDir: string,
  workId: string,
  card: TietuCard,
  skinId: TietuSkinId,
  index: number,
  total: number,
): Promise<{ assetPath: string; sha256: string; bytes: Uint8Array }> {
  const svg = renderTietuCardSvg(card, skinId, index, total)
  const sharp = await loadSharp()
  const pngBuffer = await sharp(Buffer.from(svg, 'utf8')).png({ compressionLevel: 9 }).toBuffer()
  const bytes = new Uint8Array(pngBuffer)
  const sha256 = sha256Hex(bytes)
  const dir = wxAssetsDir(worksDir, workId)
  await mkdir(dir, { recursive: true })
  const filename = safeAssetName(`card-${card.id}.png`)
  await writeFile(join(dir, filename), bytes)
  return { assetPath: filename, sha256, bytes }
}

/** Render all (or selected) template cards in a Tietu work and return updated cards. */
export async function renderWorkTietuCards(
  worksDir: string,
  work: Work,
  cardIds?: readonly string[],
): Promise<TietuCard[]> {
  const spec = work.tietu
  if (spec === undefined) return []
  const targetSet = cardIds && cardIds.length > 0 ? new Set(cardIds) : undefined
  const total = spec.cards.length
  const nextCards: TietuCard[] = []
  for (let i = 0; i < total; i++) {
    const card = spec.cards[i]!
    const shouldRender = card.source === 'template' && (targetSet === undefined || targetSet.has(card.id) || !card.assetPath)
    if (!shouldRender) {
      nextCards.push(card)
      continue
    }
    const rendered = await renderTemplateCardPng(worksDir, work.id, card, spec.skinId, i, total)
    nextCards.push({
      ...card,
      assetPath: rendered.assetPath,
      wxMediaHash: rendered.sha256,
    })
  }
  return nextCards
}

/** Import a local JPG/PNG image (≤10MB) into the work's assets folder. */
export async function importTietuLocalImage(
  worksDir: string,
  workId: string,
  filename: string,
  mime: string,
  bytes: Uint8Array,
): Promise<{ assetPath: string; sha256: string; mime: 'image/png' | 'image/jpeg' }> {
  if (mime !== 'image/png' && mime !== 'image/jpeg') {
    throw new Error('unsupported-image-mime')
  }
  if (bytes.length === 0 || bytes.length > TIETU_LIMITS.imageMaxBytes) {
    throw new Error('image-size-invalid')
  }
  const sha256 = sha256Hex(bytes)
  const ext = mime === 'image/png' ? 'png' : 'jpg'
  const base = safeAssetName(filename).replace(/\.[^.]+$/, '')
  const assetPath = safeAssetName(`upload-${base}-${sha256.slice(0, 8)}.${ext}`)
  const dir = wxAssetsDir(worksDir, workId)
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, assetPath), bytes)
  return { assetPath, sha256, mime }
}

/** Read image dimensions via `sharp` and compute WeChat `pic_crop_235_1` & `pic_crop_1_1`. */
export async function computeCoverCropsFromBytes(
  bytes: Uint8Array,
): Promise<{ ratio235: string; ratio11: string }> {
  try {
    const sharp = await loadSharp()
    const meta = await sharp(Buffer.from(bytes)).metadata()
    const crops = computeCoverCrops(meta.width ?? WX_COVER_WIDTH, meta.height ?? WX_COVER_HEIGHT)
    return { ratio235: crops.picCrop235_1, ratio11: crops.picCrop1_1 }
  } catch {
    const crops = computeCoverCrops(WX_COVER_WIDTH, WX_COVER_HEIGHT)
    return { ratio235: crops.picCrop235_1, ratio11: crops.picCrop1_1 }
  }
}

export interface GeneratedCoverAsset {
  assetPath: string
  filename: string
  mime: 'image/png'
  sha256: string
  bytes: Uint8Array
  dataUrl: string
  ratio235: string
  ratio11: string
}

/**
 * Generate a stacked `900×1283` dual-aspect PNG article cover image:
 *   Top `900×383` (2.35:1) + Bottom `900×900` (1:1)
 * matching the `wechat-mp-writer` skill specification (`compose_cover.py`).
 */
export async function generateArticleCoverPng(
  worksDir: string,
  workId: string,
  input: RenderArticleCoverInput,
): Promise<GeneratedCoverAsset> {
  const svg = renderArticleCoverSvg(input)
  const sharp = await loadSharp()
  const pngBuffer = await sharp(Buffer.from(svg, 'utf8')).png({ compressionLevel: 9 }).toBuffer()
  const bytes = new Uint8Array(pngBuffer)
  const sha256 = sha256Hex(bytes)
  const assetPath = safeAssetName(`cover-gen-${sha256.slice(0, 10)}.png`)
  const dir = wxAssetsDir(worksDir, workId)
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, assetPath), bytes)
  const crops = computeCoverCrops(WX_COVER_WIDTH, WX_COVER_HEIGHT)
  return {
    assetPath,
    filename: assetPath,
    mime: 'image/png',
    sha256,
    bytes,
    dataUrl: `data:image/png;base64,${Buffer.from(bytes).toString('base64')}`,
    ratio235: crops.picCrop235_1,
    ratio11: crops.picCrop1_1,
  }
}

/**
 * Stitch two local image files (a 2.35:1 landscape image and a 1:1 square image)
 * into a single `900×1283` stacked PNG cover (`上 900×383 + 下 900×900`),
 * matching `skills/wechat-mp-writer/scripts/compose_cover.py --wide ... --square ...`.
 */
export async function stitchDualCoverPng(
  worksDir: string,
  workId: string,
  wideImagePath: string,
  squareImagePath: string,
): Promise<GeneratedCoverAsset> {
  const sharp = await loadSharp()
  const [wideBuf, squareBuf] = await Promise.all([
    sharp(wideImagePath)
      .resize(WX_COVER_WIDE_WIDTH, WX_COVER_WIDE_HEIGHT, { fit: 'cover', position: 'centre' })
      .png()
      .toBuffer(),
    sharp(squareImagePath)
      .resize(WX_COVER_SQUARE_SIZE, WX_COVER_SQUARE_SIZE, { fit: 'cover', position: 'centre' })
      .png()
      .toBuffer(),
  ])
  const compositeBuf = await sharp({
    create: {
      width: WX_COVER_WIDTH,
      height: WX_COVER_HEIGHT,
      channels: 3,
      background: { r: 255, g: 255, b: 255 },
    },
  })
    .composite([
      { input: wideBuf, top: 0, left: 0 },
      { input: squareBuf, top: WX_COVER_WIDE_HEIGHT, left: 0 },
    ])
    .png({ compressionLevel: 9 })
    .toBuffer()

  const bytes = new Uint8Array(compositeBuf)
  const sha256 = sha256Hex(bytes)
  const assetPath = safeAssetName(`cover-ai-${sha256.slice(0, 10)}.png`)
  const dir = wxAssetsDir(worksDir, workId)
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, assetPath), bytes)
  const crops = computeCoverCrops(WX_COVER_WIDTH, WX_COVER_HEIGHT)
  return {
    assetPath,
    filename: assetPath,
    mime: 'image/png',
    sha256,
    bytes,
    dataUrl: `data:image/png;base64,${Buffer.from(bytes).toString('base64')}`,
    ratio235: crops.picCrop235_1,
    ratio11: crops.picCrop1_1,
  }
}

/**
 * Import a finished local cover image file (e.g. a `900×1283` dual-composite PNG
 * created by `compose_cover.py` or an AI image generator) into the work's assets folder.
 */
export async function importCoverFileAsset(
  worksDir: string,
  workId: string,
  filePath: string,
): Promise<GeneratedCoverAsset> {
  const sharp = await loadSharp()
  const pngBuffer = await sharp(filePath).png({ compressionLevel: 9 }).toBuffer()
  const bytes = new Uint8Array(pngBuffer)
  const sha256 = sha256Hex(bytes)
  const assetPath = safeAssetName(`cover-ai-${sha256.slice(0, 10)}.png`)
  const dir = wxAssetsDir(worksDir, workId)
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, assetPath), bytes)
  const crops = await computeCoverCropsFromBytes(bytes)
  return {
    assetPath,
    filename: assetPath,
    mime: 'image/png',
    sha256,
    bytes,
    dataUrl: `data:image/png;base64,${Buffer.from(bytes).toString('base64')}`,
    ratio235: crops.ratio235,
    ratio11: crops.ratio11,
  }
}

/** Save a cover image into the work's assets folder for reuse across preview and draft pushes. */
export async function saveWxCoverAsset(
  worksDir: string,
  workId: string,
  filename: string,
  mime: 'image/png' | 'image/jpeg',
  bytes: Uint8Array,
): Promise<{ assetPath: string; sha256: string; ratio235: string; ratio11: string }> {
  if (bytes.length === 0 || bytes.length > 2_000_000) {
    throw new Error('cover-size-invalid')
  }
  const sha256 = sha256Hex(bytes)
  const ext = mime === 'image/png' ? 'png' : 'jpg'
  const assetPath = safeAssetName(`cover-${sha256.slice(0, 10)}.${ext}`)
  const dir = wxAssetsDir(worksDir, workId)
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, assetPath), bytes)
  const crops = await computeCoverCropsFromBytes(bytes)
  return { assetPath, sha256, ratio235: crops.ratio235, ratio11: crops.ratio11 }
}

/** Read raw bytes + metadata for one asset path belonging to a work. */
export async function readWxAssetBytes(
  worksDir: string,
  workId: string,
  assetPath: string,
): Promise<WxAssetBytes | undefined> {
  const full = resolveAssetPath(worksDir, workId, assetPath)
  const mime = mimeFromName(full)
  if (mime === undefined) return undefined
  try {
    const bytes = new Uint8Array(await readFile(full))
    if (bytes.length === 0) return undefined
    return {
      filename: safeAssetName(full),
      mime,
      bytes,
      sha256: sha256Hex(bytes),
    }
  } catch {
    return undefined
  }
}

/** Read a work asset as a `data:<mime>;base64,...` URI for shell display. */
export async function readWxAssetDataUrl(
  worksDir: string,
  workId: string,
  assetPath: string,
): Promise<string | undefined> {
  const asset = await readWxAssetBytes(worksDir, workId, assetPath)
  if (asset === undefined) return undefined
  return `data:${asset.mime};base64,${Buffer.from(asset.bytes).toString('base64')}`
}

/**
 * Resolve every card in a Tietu work into uploadable PNG/JPG bytes, rendering
 * any template cards whose PNG asset is missing or stale.
 */
export async function resolveTietuUploadImages(
  worksDir: string,
  work: Work,
): Promise<Array<{ cardId: string; asset: WxAssetBytes }>> {
  const spec = work.tietu
  if (spec === undefined) return []
  const total = spec.cards.length
  const out: Array<{ cardId: string; asset: WxAssetBytes }> = []
  for (let i = 0; i < total; i++) {
    const card = spec.cards[i]!
    if (card.source === 'template') {
      const rendered = await renderTemplateCardPng(worksDir, work.id, card, spec.skinId, i, total)
      out.push({
        cardId: card.id,
        asset: {
          filename: rendered.assetPath,
          mime: 'image/png',
          bytes: rendered.bytes,
          sha256: rendered.sha256,
        },
      })
      continue
    }
    if (!card.assetPath) continue
    const loaded = await readWxAssetBytes(worksDir, work.id, card.assetPath)
    if (loaded !== undefined) {
      out.push({ cardId: card.id, asset: loaded })
    }
  }
  return out
}
