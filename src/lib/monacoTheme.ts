import type { Monaco } from "@monaco-editor/react";

// Colour theme for the Java editor, in the app's blue, black and white palette.
export function defineLabTheme(monaco: Monaco) {
  monaco.editor.defineTheme("lab-colors", {
    base: "vs",
    inherit: true,
    rules: [
      { token: "keyword", foreground: "B91C1C", fontStyle: "bold" },
      { token: "string", foreground: "15803D" },
      { token: "comment", foreground: "78716C", fontStyle: "italic" },
      { token: "number", foreground: "C2410C" },
      { token: "type", foreground: "6D28D9" },
      { token: "identifier", foreground: "1E201F" },
      { token: "delimiter", foreground: "1D4ED8" },
    ],
    colors: {
      "editor.lineHighlightBackground": "#DCFCE7",
      "editorLineNumber.foreground": "#15803D",
      "editorLineNumber.activeForeground": "#000000",
    },
  });
}
