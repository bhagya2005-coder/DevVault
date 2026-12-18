import Editor from "@monaco-editor/react";

function CodeEditor({
  value,
  language = "python",
  onChange,
  readOnly = false,
  height = "350px",
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-700">

      <Editor
        height={height}
        language={language}
        theme="vs-dark"
        value={value}
        onChange={(newValue) => {
          if (!readOnly) {
            onChange?.(newValue ?? "");
          }
        }}
        loading={
          <div className="text-slate-400 text-sm">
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

export default CodeEditor;