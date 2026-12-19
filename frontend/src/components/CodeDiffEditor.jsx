import { DiffEditor } from "@monaco-editor/react";

import "./CodeEditor";

function CodeDiffEditor({
  original,
  modified,
  originalLanguage = "python",
  modifiedLanguage = "python",
  height = "420px",
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-700">
      <DiffEditor
        height={height}
        original={original ?? ""}
        modified={modified ?? ""}
        originalLanguage={originalLanguage}
        modifiedLanguage={modifiedLanguage}
        theme="vs-dark"
        loading={
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            Loading comparison editor...
          </div>
        }
        options={{
          readOnly: true,
          originalEditable: false,
          automaticLayout: true,
          renderSideBySide: true,
          minimap: {
            enabled: false,
          },
          fontSize: 13,
          scrollBeyondLastLine: false,
          wordWrap: "on",
          renderIndicators: true,
          ignoreTrimWhitespace: false,
        }}
      />
    </div>
  );
}

export default CodeDiffEditor;