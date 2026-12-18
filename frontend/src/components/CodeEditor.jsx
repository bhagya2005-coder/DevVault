
import Editor, { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor";

import EditorWorker from "monaco-editor/editor/editor.worker.js?worker";
import JsonWorker from "monaco-editor/language/json/json.worker.js?worker";
import CssWorker from "monaco-editor/language/css/css.worker.js?worker";
import HtmlWorker from "monaco-editor/language/html/html.worker.js?worker";
import TsWorker from "monaco-editor/language/typescript/ts.worker.js?worker";

// Configure Monaco web workers
self.MonacoEnvironment = {
  getWorker(_, label) {
    switch (label) {
      case "json":
        return new JsonWorker();

      case "css":
      case "scss":
      case "less":
        return new CssWorker();

      case "html":
      case "handlebars":
      case "razor":
        return new HtmlWorker();

      case "typescript":
      case "javascript":
        return new TsWorker();

      default:
        return new EditorWorker();
    }
  },
};

// Use locally installed Monaco instead of CDN
loader.config({ monaco });

export default function CodeEditor({
  value,
  language = "python",
  onChange,
  readOnly = false,
  height = "350px",
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-700">
      <Editor
        height={height}
        language={language}
        value={value ?? ""}
        theme="vs-dark"
        onChange={(newValue) => {
          if (!readOnly) {
            onChange?.(newValue ?? "");
          }
        }}
        loading={
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            Loading code editor...
          </div>
        }
        options={{
          readOnly,
          automaticLayout: true,
          minimap: {
            enabled: false,
          },
          fontSize: 14,
          lineNumbers: "on",
          scrollBeyondLastLine: false,
          wordWrap: "on",
          tabSize: 4,
          insertSpaces: true,
          padding: {
            top: 12,
            bottom: 12,
          },
          folding: true,
          bracketPairColorization: {
            enabled: true,
          },
        }}
      />
    </div>
  );
}
