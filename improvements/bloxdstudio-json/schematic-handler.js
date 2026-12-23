// core/schematic-handler.js
export class SchematicHandler {
    // This is an experimental Base64-encoded JSON format, NOT a verified native schematic.
    static encode(worldData) {
        const jsonString = JSON.stringify(worldData);
        if (jsonString === undefined) throw new TypeError("Data must be JSON serializable");
        // ASCII-only JSON makes btoa safe for Unicode while remaining readable by the original decoder.
        const ascii = jsonString.replace(/[\u007f-\uffff]/g, char =>
            "\\u" + char.charCodeAt(0).toString(16).padStart(4, "0"));
        return btoa(ascii);
    }

    // Decodes this project’s Base64 JSON (not a verified native .bloxdschem file)
    static decode(schemString) {
        try {
            const decoded = atob(schemString);
            return JSON.parse(decoded);
        } catch (e) {
            console.error("Invalid Base64 JSON data", e);
            return null;
        }
    }
}
