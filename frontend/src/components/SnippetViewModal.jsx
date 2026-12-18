import { lazy, Suspense } from "react";

import {
  X,
  Copy,
  Pencil,
  CodeXml,
  User,
  Calendar,
  History,
  LoaderCircle,
  Folder,
  Tag,
} from "lucide-react";

import toast from "react-hot-toast";
import { getLanguage } from "../constants/languages";

const CodeEditor = lazy(() => import("./CodeEditor"));

function SnippetViewModal({
  snippet,
  role,
  onClose,
  onEdit,
}) {
  const language = getLanguage(snippet.language);

  const canEdit = ["owner", "admin", "editor"].includes(role);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet.code);
      toast.success("Code copied to clipboard!");
    } catch {
      toast.error("Unable to copy code.");
    }
  };

  const formatDate = (date) =>
    date ? new Date(date).toLocaleString() : "Unknown";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="snippet-view-title"
        className="w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-700 px-6 py-5">
          <div className="flex items-start gap-3 min-w-0">
            <div className="bg-indigo-500/10 p-3 rounded-xl shrink-0">
              <CodeXml
                size={25}
                className="text-indigo-400"
              />
            </div>

            <div className="min-w-0">
              <h2
                id="snippet-view-title"
                className="text-2xl font-bold break-words"
              >
                {snippet.title}
              </h2>

              <div className="flex flex-wrap items-center gap-3 mt-3">
                <span
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 text-sm"
                  style={{ color: language.color }}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{
                      backgroundColor: language.color,
                    }}
                  />

                  {language.label}
                </span>

                <span className="flex items-center gap-1.5 bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full text-xs">
                  <History size={14} />
                  Version {snippet.version_number || 1}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X size={23} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {snippet.description && (
            <div>
              <h3 className="text-sm font-semibold text-slate-300 mb-2">
                Description
              </h3>

              <p className="text-sm text-slate-400 leading-relaxed whitespace-pre-wrap break-words">
                {snippet.description}
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-5 text-sm text-slate-400">
            <div className="flex items-center gap-2">
              <User size={17} />
              {snippet.author_name || "Unknown author"}
            </div>

            <div className="flex items-center gap-2">
              <Calendar size={17} />
              Created: {formatDate(snippet.created_at)}
            </div>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <Folder
                size={18}
                className="text-indigo-400"
              />

              <span className="text-slate-400">
                Collection:
              </span>

              <span>
                {snippet.collection_name || "Unassigned"}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-sm">
              <Tag
                size={18}
                className="text-indigo-400"
              />

              <span className="text-slate-400">Tags:</span>

              {snippet.tag_details?.length > 0 ? (
                snippet.tag_details.map((tag) => (
                  <span
                    key={tag.id}
                    className="bg-indigo-500/10 text-indigo-300 rounded-full px-3 py-1 text-xs"
                  >
                    {tag.name}
                  </span>
                ))
              ) : (
                <span className="text-slate-500">
                  No tags
                </span>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-3 mb-3">
              <h3 className="text-sm font-semibold text-slate-300">
                Source Code
              </h3>

              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-2 bg-slate-800 border border-slate-700 hover:bg-slate-700 rounded-lg px-3 py-2 text-sm"
              >
                <Copy size={16} />
                Copy Code
              </button>
            </div>

            <Suspense
              fallback={
                <div className="flex h-[420px] items-center justify-center gap-3 bg-slate-800 border border-slate-700 rounded-xl text-slate-400">
                  <LoaderCircle
                    size={22}
                    className="animate-spin"
                  />
                  Loading code editor...
                </div>
              }
            >
              <CodeEditor
                value={snippet.code}
                language={snippet.language}
                readOnly={true}
                height="420px"
              />
            </Suspense>
          </div>

          <div className="text-xs text-slate-500">
            Last updated: {formatDate(snippet.updated_at)}
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-700 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 border border-slate-700 rounded-lg hover:bg-slate-800"
            >
              Close
            </button>

            {canEdit && (
              <button
                type="button"
                onClick={() => onEdit(snippet)}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg px-5 py-3 font-semibold text-white"
              >
                <Pencil size={18} />
                Edit Snippet
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SnippetViewModal;