/**
 * Host loader and persistent toggle store for the bundled WeChat Official Account
 * writing skill (`skills/wechat-mp-writer/`).
 *
 * Enabled by default (`enabled: true`), and users may disable/re-enable it at any time.
 */
import { type WxBuiltinSkillState } from '../shared/wx-skill.js';
import type { WxContentType } from '../shared/work.js';
/** Resolve the bundled `skills/wechat-mp-writer` directory for both src/ and lib/ builds. */
export declare function bundledWxSkillDir(): string;
interface CachedSkillFiles {
    dir: string;
    version: string;
    skillMd: string;
    articlePlaybook: string;
    tietuPlaybook: string;
    deAiGuide: string;
}
export declare function loadBundledWxSkillFiles(): Promise<CachedSkillFiles>;
/** Read current built-in WeChat skill state. Defaults to `enabled: true`. */
export declare function getWxSkillState(profileDir: string | undefined): Promise<WxBuiltinSkillState>;
/** Persist whether the built-in WeChat writing skill is enabled. */
export declare function setWxSkillEnabled(profileDir: string | undefined, enabled: boolean): Promise<WxBuiltinSkillState>;
/**
 * Build the bundled `wechat-mp-writer` (`公众号文章与贴图写作`) prompt block
 * tailored to either `article` or `tietu` mode, including `<SKILL_DIR>` and
 * proactive invocation rules so the agent automatically executes the skill
 * whenever the studio toggle is enabled.
 */
export declare function buildBuiltinWxSkillPrompt(mode: WxContentType): Promise<string>;
export {};
//# sourceMappingURL=wx-skill.d.ts.map