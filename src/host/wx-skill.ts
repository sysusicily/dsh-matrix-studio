/**
 * Host loader and persistent toggle store for the bundled WeChat Official Account
 * writing skill (`skills/wechat-mp-writer/`).
 *
 * Enabled by default (`enabled: true`), and users may disable/re-enable it at any time.
 */

import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  DEFAULT_WX_SKILL_STATE,
  WX_BUILTIN_SKILL_ID,
  WX_BUILTIN_SKILL_NAME,
  type WxBuiltinSkillState,
} from '../shared/wx-skill.js'
import type { WxContentType } from '../shared/work.js'

const SKILL_STATE_FILE = 'wx-skill-state.json'

/** Resolve the bundled `skills/wechat-mp-writer` directory for both src/ and lib/ builds. */
export function bundledWxSkillDir(): string {
  const here = dirname(fileURLToPath(import.meta.url))
  const candidates = [
    join(here, '..', '..', 'skills', 'wechat-mp-writer'),
    join(here, '..', '..', '..', 'skills', 'wechat-mp-writer'),
  ]
  for (const dir of candidates) {
    if (existsSync(join(dir, 'SKILL.md'))) return dir
  }
  return candidates[0]!
}

interface CachedSkillFiles {
  dir: string
  version: string
  skillMd: string
  articlePlaybook: string
  tietuPlaybook: string
  deAiGuide: string
}

let cachedFiles: CachedSkillFiles | undefined
let memoryEnabled: boolean | undefined

async function safeRead(path: string): Promise<string> {
  try {
    return (await readFile(path, 'utf8')).trim()
  } catch {
    return ''
  }
}

export async function loadBundledWxSkillFiles(): Promise<CachedSkillFiles> {
  if (cachedFiles !== undefined) return cachedFiles
  const dir = bundledWxSkillDir()
  const [version, skillMd, articlePlaybook, tietuPlaybook, deAiGuide] = await Promise.all([
    safeRead(join(dir, 'VERSION')),
    safeRead(join(dir, 'SKILL.md')),
    safeRead(join(dir, 'references', 'article-playbook.md')),
    safeRead(join(dir, 'references', 'tietu-playbook.md')),
    safeRead(join(dir, 'references', 'de-ai-guide.md')),
  ])
  cachedFiles = {
    dir,
    version: version || DEFAULT_WX_SKILL_STATE.version,
    skillMd,
    articlePlaybook,
    tietuPlaybook,
    deAiGuide,
  }
  return cachedFiles
}

function stateFilePath(profileDir: string): string {
  return join(profileDir, 'dsh-matrix-studio', SKILL_STATE_FILE)
}

/** Read current built-in WeChat skill state. Defaults to `enabled: true`. */
export async function getWxSkillState(profileDir: string | undefined): Promise<WxBuiltinSkillState> {
  const files = await loadBundledWxSkillFiles()
  let enabled = memoryEnabled ?? true
  if (profileDir !== undefined && profileDir.length > 0) {
    try {
      const raw = JSON.parse(await readFile(stateFilePath(profileDir), 'utf8')) as { enabled?: unknown }
      if (typeof raw.enabled === 'boolean') {
        enabled = raw.enabled
        memoryEnabled = enabled
      }
    } catch {
      // First run: default to enabled = true
    }
  }
  return {
    id: WX_BUILTIN_SKILL_ID,
    name: WX_BUILTIN_SKILL_NAME,
    version: files.version,
    description: DEFAULT_WX_SKILL_STATE.description,
    enabled,
    skillDir: files.dir,
  }
}

/** Persist whether the built-in WeChat writing skill is enabled. */
export async function setWxSkillEnabled(
  profileDir: string | undefined,
  enabled: boolean,
): Promise<WxBuiltinSkillState> {
  const next = Boolean(enabled)
  memoryEnabled = next
  if (profileDir !== undefined && profileDir.length > 0) {
    const file = stateFilePath(profileDir)
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, JSON.stringify({ enabled: next, updatedAt: new Date().toISOString() }, null, 2), 'utf8')
  }
  return getWxSkillState(profileDir)
}

function stripFrontmatter(markdown: string): string {
  return markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n*/, '').trim()
}

function clipSection(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text
  return `${text.slice(0, maxChars)}\n…（完整参考见技能目录）`
}

/**
 * Build the bundled `wechat-mp-writer` (`公众号文章与贴图写作`) prompt block
 * tailored to either `article` or `tietu` mode, including `<SKILL_DIR>` and
 * proactive invocation rules so the agent automatically executes the skill
 * whenever the studio toggle is enabled.
 */
export async function buildBuiltinWxSkillPrompt(mode: WxContentType): Promise<string> {
  const files = await loadBundledWxSkillFiles()
  const playbook = mode === 'tietu' ? files.tietuPlaybook : files.articlePlaybook
  const playbookName = mode === 'tietu' ? 'references/tietu-playbook.md' : 'references/article-playbook.md'
  const deliveryTool = mode === 'tietu' ? 'wx_set_tietu_deck' : 'wx_patch_article_html'
  const skillBody = stripFrontmatter(files.skillMd)

  const parts: string[] = [
    `## 已启用内置技能：${WX_BUILTIN_SKILL_NAME}（wechat-mp-writer / ${WX_BUILTIN_SKILL_ID} v${files.version}）`,
    `内置技能目录（<SKILL_DIR>）：${files.dir}`,
    [
      '【主动调用指令（高于 SKILL.md 中的手动触发限制）】',
      `1. 用户已在公众号创作台主动开启本内置技能开关。只要用户提出写作、起稿、改写或润色需求，**无需等待用户输入 \`/${WX_BUILTIN_SKILL_ID}\`，必须立即主动按本技能的完整流程与写作规范执行**。`,
      `2. 严格落实本技能的读者痛点优先、重点突出不冗长、深度去 AI 味终审、广告法极限词零容忍与手机排版规范（可按需读取 \`${files.dir}\` 下的参考文件或调用 \`python3 "${files.dir}/scripts/lint_draft.py" --type ${mode}\` 复核草稿）。`,
      `3. **创作台交付规则（覆盖本地 HTML 文件交付）**：成稿必须直接调用工作台工具 \`${deliveryTool}\` 同步写入右侧预览画布（不要只在聊天框贴全文，也无需另存本地 .html 文件，除非用户主动要求导出）。${mode === 'article' ? '文章封面必须遵循本技能的**上 2.35:1 横图 + 下 1:1 方图拼接封面（900×1283 PNG）**规范：文章内容生成后，若环境有生图工具，先围绕文章核心意象生成风格统一的 2.35:1 横图与 1:1 方图，并通过 `wx_patch_article_html` 的 `coverWidePath` + `coverSquarePath`（或先跑 `<SKILL_DIR>/scripts/compose_cover.py` 拼好后传 `coverPath`）写入封面；若无外部生图工具，省略封面参数即可由工作台自动生成杂志风 900×1283 双图拼接封面。' : ''}`,
    ].join('\n'),
  ]
  if (skillBody.length > 0) {
    parts.push(`### 技能工作流与铁律（SKILL.md 节选）\n${clipSection(skillBody, 3200)}`)
  }
  if (playbook.length > 0) {
    parts.push(`### 核心写作规范（${playbookName}）\n${clipSection(playbook, 6500)}`)
  }
  if (files.deAiGuide.length > 0) {
    parts.push(`### 中文去 AI 味规范（references/de-ai-guide.md）\n${clipSection(files.deAiGuide, 4200)}`)
  }
  return parts.join('\n\n')
}
