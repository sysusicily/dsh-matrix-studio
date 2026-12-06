/**
 * Seats this plugin registers: a left-sidebar row and the centre panel it opens.
 * The host owns the runtime slots. These rows exist so this package can type
 * its registrations without pulling the host type graph.
 */
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface LocaleNamespaceMap {
        /** Studio shell copy. */
        'dsh-matrix-studio': keyof typeof import('./locales.js').zh;
    }
    interface SlotMap {
        /**
         * Icon for one row in the left sidebar's panel list.
         * The row id is the main panel it opens.
         */
        'sidebar.panellist': {
            kind: 'list';
            scope: 'root';
            owner: {
                size: number;
                active: boolean;
            };
        };
        /**
         * Centre column selected by a left-sidebar panel row. Keys other than the
         * reserved conversation key are not bound to a chat session.
         */
        'main': {
            kind: 'keyed';
            scope: 'root';
        };
    }
}
export {};
//# sourceMappingURL=slots.d.ts.map