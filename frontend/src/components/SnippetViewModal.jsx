import {
  lazy,
  Suspense,
  useState,
} from "react";

import {
  X,
  CodeXml,
  Copy,
  Pencil,
  User,
  Calendar,
  Folder,
  Tag,
  History,
  LoaderCircle,
  Share2,
} from "lucide-react";

import toast from "react-hot-toast";

import { getLanguage } from "../constants/languages";

import CommentsPanel from "./CommentsPanel";
import ShareSnippetModal from "./ShareSnippetModal";
import BookmarkButton from "./BookmarkButton";

const CodeEditor = lazy(
  () => import("./CodeEditor")
);

function SnippetViewModal({
  snippet,
  role,
  onClose,
  onEdit,
  onBookmarkChange,
}) {
  const [showShareModal, setShowShareModal] =
    useState(false);

  const language = getLanguage(snippet.language);

  const canEdit =
    typeof onEdit === "function" &&
    ["owner", "admin", "editor"].includes(role);

  const canShare = [
    "owner",
    "admin",
  ].includes(role);

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleString()
      : "Unknown";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        snippet.code
      );

      toast.success("Code copied!");
    } catch {
      toast.error("Unable to copy code.");
    }
  };

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="snippet-view-title"
          onClick={(event) =>
            event.stopPropagation()
          }
          className="w-full max-w-5xl max-h-[94vh] overflow-y-auto bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl"
        >
          <div className="flex items-start justify-between gap-4 p-6 border-b border-slate-700">
            <div className="flex items-start gap-3 min-w-0">
              <div className="bg-indigo-500/10 rounded-xl p-3 shrink-0">
                <CodeXml
                  size={25}
                  className="text-indigo-400"
                />
              </div>

              <div className="min-w-0">
                <h2
                  id="snippet-view-title"
                  className="text-xl font-bold break-words"
                >
                  {snippet.title}
                </h2>

                <div className="flex flex-wrap items-center gap-3 mt-2">
                  <span
                    className="text-sm"
                    style={{
                      color: language.color,
                    }}
                  >
                    {language.label}
                  </span>

                  <span className="flex items-center gap-1.5 text-xs text-slate-400">
                    <History size={14} />

                    Version{" "}
                    {snippet.version_number || 1}
                  </span>
                </div>
              </div>
            </div>

            <button
              aria-label="Close snippet"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
            >
              <X size={23} />
            </button>
          </div>

          <div className="p-6">
            <div className="mb-5">
              <h3 className="font-semibold mb-2">
                Description
              </h3>

              <p className="text-sm text-slate-400 whitespace-pre-wrap break-words">
                {snippet.description ||
                  "No description provided."}
              </p>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-slate-400 mb-5">
              <span className="flex items-center gap-2">
                <User size={15} />

                {snippet.author_name ||
                  "Unknown author"}
              </span>

              <span className="flex items-center gap-2">
                <Calendar size={15} />

                {formatDate(snippet.created_at)}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
                <div className="flex items-center gap-2 text-sm text-slate-400 mb-2">
                  <Folder size={16} />

                  Collection
                </div>

                <p className="text-sm text-indigo-300">
                  {snippet.collection_name ||
                    "Unassigned"}
                </p>
              </div>

              <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
                <div className="flex items-center gap-2 text-sm text-slate-400 mb-2">
                  <Tag size={16} />

                  Tags
                </div>

                <div className="flex flex-wrap gap-2">
                  {snippet.tag_details?.length > 0 ? (
                    snippet.tag_details.map((tag) => (
                      <span
                        key={tag.id}
                        className="bg-slate-700 rounded-full px-2.5 py-1 text-xs"
                      >
                        {tag.name}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-slate-500">
                      No tags
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
              <h3 className="font-semibold">
                Source Code
              </h3>

              <div className="flex flex-wrap gap-2">
                <BookmarkButton
                  key={snippet.id}
                  workspaceId={snippet.workspace}
                  snippetId={snippet.id}
                  onChange={onBookmarkChange}
                />

                {canShare && (
                  <button
                    onClick={() =>
                      setShowShareModal(true)
                    }
                    className="flex items-center gap-2 bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/20 text-indigo-400 rounded-lg px-3 py-2 text-sm"
                  >
                    <Share2 size={16} />

                    Share
                  </button>
                )}

                <button
                  onClick={handleCopy}
                  className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                >
                  <Copy size={16} />

                  Copy Code
                </button>
              </div>
            </div>

            <Suspense
              fallback={
                <div className="flex items-center justify-center gap-3 h-[420px] bg-slate-800 rounded-xl text-slate-400">
                  <LoaderCircle
                    size={23}
                    className="animate-spin"
                  />

                  Loading editor...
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

            <p className="text-xs text-slate-500 mt-3">
              Last updated:{" "}
              {formatDate(snippet.updated_at)}
            </p>

            <CommentsPanel
              key={snippet.id}
              workspaceId={snippet.workspace}
              snippetId={snippet.id}
              role={role}
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-700 p-5">
            <button
              onClick={onClose}
              className="border border-slate-700 hover:bg-slate-800 rounded-lg px-5 py-2.5 text-sm"
            >
              Close
            </button>

            {canEdit && (
              <button
                onClick={() => onEdit(snippet)}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg px-5 py-2.5 text-sm font-semibold"
              >
                <Pencil size={17} />

                Edit Snippet
              </button>
            )}
          </div>
        </div>
      </div>

      {showShareModal && (
        <ShareSnippetModal
          snippet={snippet}
          onClose={() =>
            setShowShareModal(false)
          }
        />
      )}
    </>
  );
}

export default SnippetViewModal;