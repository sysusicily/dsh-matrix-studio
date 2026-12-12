export const NO_CHAT = {
    focus: () => false,
    append: () => false,
    replace: () => false,
    attach: () => false,
};
const bridges = new Map();
/** One mounted native column per work id. */
export function registerChat(workId, bridge) {
    bridges.set(workId, bridge);
    return () => { if (bridges.get(workId) === bridge)
        bridges.delete(workId); };
}
export function chatFor(workId) {
    return bridges.get(workId) ?? NO_CHAT;
}
//# sourceMappingURL=doc-chat-bridge.js.map