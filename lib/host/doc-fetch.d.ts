/** Download one HTML page and keep its title. The caller imports `html` as a new work. */
export declare function fetchHtmlDocument(input: string, fetchImpl?: typeof fetch): Promise<{
    html: string;
    title: string;
}>;
//# sourceMappingURL=doc-fetch.d.ts.map