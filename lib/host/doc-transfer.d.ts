/** One profile per remote. Handles are short lived, single use and directional:
 * an upload cannot be redeemed as an attachment or for a different work. */
export declare class DocTransfer {
    private readonly entries;
    private issue;
    upload(workId: string, handle: string, chunk: string): string;
    uploadFile(handle: string, chunk: string): string;
    takeFile(handle: string): Uint8Array;
    publish(workId: string, requestId: string, images: {
        refId: string;
        ordinal: number;
        handle: string;
    }[]): {
        handle: `${string}-${string}-${string}-${string}-${string}`;
        refId: string;
        ordinal: number;
    }[];
    take(workId: string, handle: string, requestId?: string): string;
    cancel(workId: string, requestId?: string): void;
}
//# sourceMappingURL=doc-transfer.d.ts.map