import { StudioRemote } from './remote.js';
export const name = 'dsh-matrix-studio';
export const inject = [];
/**
 * Mount the work remote. A missing profile still lets the plugin activate;
 * the shell then shows its empty state.
 */
export function apply(ctx, config) {
    return new StudioRemote(ctx, config);
}
export default class StudioPlugin {
    static inject = inject;
    remote;
    constructor(ctx, config) {
        this.remote = apply(ctx, config);
    }
}
//# sourceMappingURL=index.js.map