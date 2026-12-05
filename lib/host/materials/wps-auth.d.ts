import type { WpsAuthView } from '../../shared/office.js';
type AuthAction = 'bind' | 'login';
interface AuthChild {
    stdout: NodeJS.EventEmitter;
    stderr: NodeJS.EventEmitter;
    kill: () => void;
    on(event: 'close', listener: (code: number | null) => void): void;
    on(event: 'error', listener: (error: Error) => void): void;
}
export declare class WpsAuthSession {
    private child;
    private view;
    private timer;
    current(): WpsAuthView;
    /** Replace any login already in progress. The previous process is stopped. */
    start(action: AuthAction, spawnChild?: (args: string[]) => AuthChild): WpsAuthView;
    stop(): void;
    private clearTimer;
}
export {};
//# sourceMappingURL=wps-auth.d.ts.map