/**
 * Last 公众号 configuration the page can show.
 * AppID and AppSecret stay in the profile secret file. This record keeps the
 * masks and draft defaults, so a refresh, a restart, or a return to the page
 * can paint them before the host answers. A probe failure is not kept.
 * A record that cannot be read is ignored.
 */
import type { AdapterOutcome } from '../shared/adapter.js';
export declare const WX_CONFIG_KEY = "dsh-matrix-studio:wx-config";
/** Masks and draft defaults survive a refresh. Probe errors do not. */
export declare function durableWxConfig(outcome: AdapterOutcome): AdapterOutcome;
export declare function readWxConfigView(): AdapterOutcome | undefined;
/** Skip an unavailable host. A private window can refuse the write; the open page still shows the result. */
export declare function writeWxConfigView(outcome: AdapterOutcome): void;
//# sourceMappingURL=wx-config-state.d.ts.map