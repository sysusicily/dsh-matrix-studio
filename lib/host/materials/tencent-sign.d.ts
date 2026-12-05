export interface Tc3Input {
    secretId: string;
    secretKey: string;
    service: string;
    host: string;
    action: string;
    timestamp: number;
    payload: string;
}
export interface Tc3Signed {
    authorization: string;
    contentType: string;
    host: string;
    action: string;
    timestamp: string;
    /** Hash of the canonical request, exposed so a test can match the published sample. */
    canonicalHash: string;
}
export declare function signTc3(input: Tc3Input): Tc3Signed;
//# sourceMappingURL=tencent-sign.d.ts.map