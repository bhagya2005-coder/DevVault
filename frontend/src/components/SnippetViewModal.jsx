import {
  X,
  Copy,
  CodeXml,
  History,
  Pencil,
} from "lucide-react";

import toast from "react-hot-toast";

import CodeEditor from "./CodeEditor";

import { getLanguage } from "../constants/languages";

function SnippetViewModal({
  snippet,
  role,
  onClose,
  onEdit,
}) {
  const language = getLanguage(snippet.language);

  const canEdit = [
    "owner",
    "admin",
    "editor",
  ].includes(role);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(snippet.code);

      toast.success("Code copied!");
    } catch {
      toast.error("Unable to copy code.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="snippet-view-title"
        className="w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-slate-800 border border-slate-700 rounded-xl p-6"
      >

        <div className="flex items-start justify-between gap-4">

          <div className="flex items-start gap-3 min-w-0">

            <CodeXml
              size={28}
              className="text-indigo-400 shrink-0"
            />

            <div className="min-w-0">

              <h2
                id="snippet-view-title"
                className="text-2xl font-bold break-words"
              >
                {snippet.title}
              </h2>

              <p className="text-sm text-slate-400 mt-2">
                By {snippet.author_name || "Unknown user"}
              </p>

            </div>

          </div>

          <button
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={24} />
          </button>

        </div>

        <p className="text-slate-300 text-sm whitespace-pre-wrap break-words my-5">
          {snippet.description || "No description."}
        </p>

        <div className="flex flex-wrap items-center gap-3 mb-4">

          <span
            style={{ color: language.color }}
            className="text-sm font-medium"
          >
            {language.label}
          </span>

          <span className="flex items-center gap-2 text-sm text-slate-400">

            <History size={16} />

            Version {snippet.version_number}

          </span>

          <div className="flex-1" />

          {canEdit && (
            <button
              onClick={() => onEdit(snippet)}
              className="flex items-center gap-2 border border-slate-600 rounded-lg px-3 py-2 text-sm hover:bg-slate-700"
            >
              <Pencil size={16} />
              Edit
            </button>
          )}

          <button
            onClick={copyCode}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg px-3 py-2 text-sm"
          >
            <Copy size={16} />
            Copy Code
          </button>

        </div>

        <CodeEditor
          value={snippet.code}
          language={snippet.language}
          readOnly
          height="420px"
        />

        <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-400 mt-4">

          <span>
            Created: {new Date(snippet.created_at)
              .toLocaleDateString("en-IN")}
          </span>

          <span>
            Updated: {new Date(snippet.updated_at)
              .toLocaleDateString("en-IN")}
          </span>

        </div>

      </div>

    </div>
  );
}

export default SnippetViewModal;