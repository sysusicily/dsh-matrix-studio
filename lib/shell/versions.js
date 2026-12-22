import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * The version strip above the body.
 *
 * Adopting an answer and restoring an old version both append a number, so the
 * strip reads as an undo history. Reading an old version is read-only until the
 * user restores it, which keeps "looking at v2" and "current is v2" apart.
 */
import { useState } from 'react';
/** Newest first, capped visually; older entries stay reachable by scrolling. */
export function VersionStrip({ t, versions, current, loading, error, reading, comparing, onRead, onRestore, onCompare, }) {
    if (loading && versions.length === 0) {
        return _jsx("p", { className: "dsh-matrix-studio-hint", "data-versions": "loading", children: t('loading') });
    }
    if (error !== undefined) {
        return _jsx("p", { role: "alert", className: "dsh-matrix-studio-alert", "data-versions": "error", children: _jsx("span", { children: error }) });
    }
    if (versions.length === 0)
        return null;
    const isReadingOld = reading !== undefined && reading !== current;
    return (_jsxs("div", { className: "dsh-matrix-studio-versions", "data-versions": "list", children: [_jsx("div", { className: "dsh-matrix-studio-version-track", role: "tablist", "aria-label": t('versions'), children: versions.map(item => {
                    const active = item.n === current;
                    return (_jsx("button", { type: "button", role: "tab", className: "dsh-matrix-studio-version", "data-version": item.n, "data-current": active ? 'true' : 'false', "aria-selected": active, onClick: () => { onRead(item.n); }, children: active ? t('versionCurrent', { n: item.n }) : t('versionPast', { n: item.n }) }, item.n));
                }) }), isReadingOld ? (_jsxs("div", { className: "dsh-matrix-studio-version-banner", "data-versions": "reading", children: [_jsx("span", { children: t('versionReading', { n: reading }) }), _jsxs("span", { className: "dsh-matrix-studio-version-actions", children: [_jsx("button", { type: "button", className: "dsh-matrix-studio-primary", "data-action": "restore-version", onClick: () => { onRestore(reading); }, children: t('versionRestore') }), _jsx("button", { type: "button", "data-action": "compare-version", onClick: () => { onCompare(comparing === reading ? undefined : reading); }, children: comparing === reading ? t('versionCompareOff') : t('versionCompare') })] })] })) : null] }));
}
export function VersionDiff({ t, rows }) {
    return (_jsx("ul", { className: "dsh-matrix-studio-version-diff", "data-versions": "diff", "aria-label": t('versionCompare'), children: rows.map((row, index) => (_jsxs("li", { "data-diff": row.kind, children: [_jsx("span", { className: "dsh-matrix-studio-diff-mark", "aria-hidden": "true", children: row.kind === 'added' ? '+' : row.kind === 'removed' ? '−' : '·' }), _jsx("span", { children: row.text })] }, `${row.kind}-${index}`))) }));
}
/** The adopt control under one assistant answer. */
export function AdoptButton({ t, nextVersion, fromVersion, disabled, onAdopt, }) {
    const [confirming, setConfirming] = useState(false);
    const from = fromVersion === undefined ? '—' : `v${fromVersion}`;
    return (_jsx("div", { className: "dsh-matrix-studio-adopt", "data-adopt": "ready", children: confirming ? (_jsxs(_Fragment, { children: [_jsx("p", { className: "dsh-matrix-studio-hint", children: t('adoptHint', { from, to: `v${nextVersion}` }) }), _jsxs("span", { className: "dsh-matrix-studio-actions", children: [_jsx("button", { type: "button", className: "dsh-matrix-studio-primary", "data-action": "confirm-adopt", onClick: () => { setConfirming(false); onAdopt(); }, children: t('adoptVersion', { n: nextVersion }) }), _jsx("button", { type: "button", "data-action": "cancel-adopt", onClick: () => { setConfirming(false); }, children: t('cancelEdit') })] })] })) : (_jsx("button", { type: "button", "data-action": "adopt", disabled: disabled, onClick: () => { setConfirming(true); }, children: t('adoptVersion', { n: nextVersion }) })) }));
}
//# sourceMappingURL=versions.js.map