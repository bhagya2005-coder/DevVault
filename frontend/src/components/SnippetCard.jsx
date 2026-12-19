import {
  CodeXml,
  Copy,
  Eye,
  Pencil,
  Trash2,
  Folder,
  Tag,
  History,
  User,
} from "lucide-react";

import toast from "react-hot-toast";
import { getLanguage } from "../constants/languages";

function SnippetCard({
  snippet,
  role,
  onView,
  onEdit,
  onDelete,
  onHistory,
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

  const preview = (snippet.code || "")
    .split("\n")
    .slice(0, 6)
    .join("\n")
    .slice(0, 500);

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
    <div className="min-w-0 bg-slate-900 border border-slate-700 rounded-xl p-5 hover:border-indigo-500/50 transition-colors">
      <div className="flex items-start gap-3">
        <div className="bg-indigo-500/10 p-3 rounded-lg shrink-0">
          <CodeXml
            size={23}
            className="text-indigo-400"
          />
        </div>

        <div className="min-w-0 flex-1">
          <button
            onClick={() => onView(snippet)}
            className="text-left text-lg font-semibold hover:text-indigo-400 break-words"
          >
            {snippet.title}
          </button>

          <div className="flex flex-wrap items-center gap-3 mt-2">
            <span
              className="flex items-center gap-1.5 text-xs"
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

            <span className="flex items-center gap-1 text-xs text-slate-500">
              <User size={13} />

              {snippet.author_name || "Unknown author"}
            </span>
          </div>
        </div>
      </div>

      <p className="text-sm text-slate-400 mt-4 line-clamp-2 min-h-10 break-words">
        {snippet.description || "No description."}
      </p>

      {snippet.collection_name && (
        <div className="flex items-center gap-2 text-xs text-indigo-300 mt-3">
          <Folder size={15} />

          {snippet.collection_name}
        </div>
      )}

      {snippet.tag_details?.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {snippet.tag_details.map((tag) => (
            <span
              key={tag.id}
              className="flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-full px-2.5 py-1 text-xs text-slate-300"
            >
              <Tag size={12} />

              {tag.name}
            </span>
          ))}
        </div>
      )}

      <pre className="bg-slate-950 border border-slate-700 rounded-lg p-4 mt-4 text-xs text-slate-300 overflow-x-auto h-36">
        <code>{preview}</code>
      </pre>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-700 mt-4 pt-4">
        <button
          title="View version history"
          onClick={() => onHistory(snippet)}
          className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300"
        >
          <History size={16} />

          Version {snippet.version_number || 1}
        </button>

        <div className="flex items-center gap-3">
          <button
            title="Version history"
            onClick={() => onHistory(snippet)}
            className="text-slate-400 hover:text-indigo-400"
          >
            <History size={18} />
          </button>

          <button
            title="View snippet"
            onClick={() => onView(snippet)}
            className="text-slate-400 hover:text-indigo-400"
          >
            <Eye size={18} />
          </button>

          <button
            title="Copy code"
            onClick={handleCopy}
            className="text-slate-400 hover:text-white"
          >
            <Copy size={17} />
          </button>

          {canEdit && (
            <button
              title="Edit snippet"
              onClick={() => onEdit(snippet)}
              className="text-slate-400 hover:text-indigo-400"
            >
              <Pencil size={17} />
            </button>
          )}

          {canDelete && (
            <button
              title="Delete snippet"
              onClick={() => onDelete(snippet)}
              className="text-red-400 hover:text-red-300"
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