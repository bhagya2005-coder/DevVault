import {
  CodeXml,
  Copy,
  Pencil,
  Trash2,
  Eye,
  History,
} from "lucide-react";

import toast from "react-hot-toast";

import { getLanguage } from "../constants/languages";

function SnippetCard({
  snippet,
  role,
  onView,
  onEdit,
  onDelete,
}) {
  const language = getLanguage(snippet.language);

  const canEdit = [
    "owner",
    "admin",
    "editor",
  ].includes(role);

  const canDelete = [
    "owner",
    "admin",
  ].includes(role);

  const preview = snippet.code
    .split("\n")
    .slice(0, 6)
    .join("\n")
    .slice(0, 500);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(snippet.code);

      toast.success("Code copied!");
    } catch {
      toast.error("Unable to copy code.");
    }
  };

  return (
    <div className="min-w-0 bg-slate-900 border border-slate-700 hover:border-indigo-500/50 rounded-xl p-5 transition-colors">

      <div className="flex items-start gap-3">

        <div className="bg-indigo-500/10 p-2.5 rounded-lg shrink-0">

          <CodeXml
            size={22}
            className="text-indigo-400"
          />

        </div>

        <div className="flex-1 min-w-0">

          <button
            onClick={() => onView(snippet)}
            className="text-left font-semibold break-words hover:text-indigo-400"
          >
            {snippet.title}
          </button>

          <p className="text-xs text-slate-400 mt-1">
            By {snippet.author_name || "Unknown user"}
          </p>

        </div>

        <span
          style={{
            color: language.color,
            backgroundColor: `${language.color}15`,
          }}
          className="text-xs font-medium rounded-full px-2.5 py-1"
        >
          {language.label}
        </span>

      </div>

      <p className="text-sm text-slate-400 mt-4 line-clamp-2 min-h-10">
        {snippet.description || "No description."}
      </p>

      <pre className="bg-slate-950 border border-slate-800 rounded-lg p-3 mt-3 text-xs text-slate-300 overflow-hidden h-32">
        <code>{preview}</code>
      </pre>

      <div className="flex flex-wrap items-center justify-between gap-3 mt-4">

        <span className="flex items-center gap-1.5 text-xs text-slate-400">

          <History size={14} />

          Version {snippet.version_number}

        </span>

        <div className="flex items-center gap-1">

          <button
            onClick={() => onView(snippet)}
            title="View snippet"
            aria-label="View snippet"
            className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-slate-800 rounded-lg"
          >
            <Eye size={17} />
          </button>

          <button
            onClick={copyCode}
            title="Copy code"
            aria-label="Copy code"
            className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-slate-800 rounded-lg"
          >
            <Copy size={17} />
          </button>

          {canEdit && (
            <button
              onClick={() => onEdit(snippet)}
              title="Edit snippet"
              aria-label="Edit snippet"
              className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-slate-800 rounded-lg"
            >
              <Pencil size={17} />
            </button>
          )}

          {canDelete && (
            <button
              onClick={() => onDelete(snippet)}
              title="Delete snippet"
              aria-label="Delete snippet"
              className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg"
            >
              <Trash2 size={17} />
            </button>
          )}

        </div>

      </div>

    </div>
  );
}

export default SnippetCard;