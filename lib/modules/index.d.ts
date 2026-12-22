/** Level-1 modules. Catalog visibility is a separate table in the shell. */
import type { ChannelId, Domain, DomainId } from '../shared/domain.js';
export declare const domainModules: readonly [{
    readonly id: 'media';
    readonly enabled: true;
    readonly stages: readonly [];
    readonly channels: readonly ["wx", "xhs"];
}, {
    readonly id: 'commerce';
    readonly enabled: false;
    readonly stages: readonly ["stageCommercePool", "stageCommerceScreen", "stageCommerceComments", "stageCommerceDecision", "stageCommerceListing", "stageCommerceImages"];
    readonly channels: readonly [];
}, {
    readonly id: 'office';
    readonly enabled: true;
    readonly stages: readonly [];
    readonly channels: readonly ["doc"];
}, {
    readonly id: 'stock';
    readonly enabled: false;
    readonly stages: readonly [];
    readonly channels: readonly [];
}];
/** Registry order. The shell chooses which of these entries the catalog draws. */
export declare const domains: readonly Domain[];
export declare function domainById(id: DomainId): Domain;
/** A work can be created only on a channel of an enabled domain. */
export declare function channelCreatable(channel: ChannelId): boolean;
//# sourceMappingURL=index.d.ts.map