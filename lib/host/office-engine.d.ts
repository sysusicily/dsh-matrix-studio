import { type OfficeEngine } from '../shared/office.js';
/** `host` when the file is missing or does not name an engine. */
export declare function readOfficeEngine(profileDir: string): Promise<OfficeEngine>;
export declare function writeOfficeEngine(profileDir: string, engine: OfficeEngine): Promise<void>;
//# sourceMappingURL=office-engine.d.ts.map