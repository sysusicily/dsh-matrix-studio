export interface PreparedHtml {
    /** Visible document title, clipped to a work title. Empty when the page has none. */
    title: string;
    /** Body markup, with head `<style>` blocks kept in front. */
    html: string;
}
/** Whether an HTML source includes executable `<script>` tags. */
export declare function hasInteractiveScript(raw: string): boolean;
/** Read a title and a storable fragment out of a local file or a fetched page. */
export declare function prepareImportedHtml(raw: string): PreparedHtml;
//# sourceMappingURL=doc-import.d.ts.map