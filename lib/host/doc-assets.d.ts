import type { DocAsset } from '../shared/doc.js';
export declare class DocAssets {
    private readonly dir;
    constructor(documentDir: string);
    private path;
    private bytes;
    private put;
    import(dataUrl: string): Promise<DocAsset>;
    read(assetId: string): Promise<DocAsset>;
    url(assetId: string, thumbnail?: boolean): Promise<string>;
    copyTo(assetId: string, target: DocAssets): Promise<void>;
}
//# sourceMappingURL=doc-assets.d.ts.map