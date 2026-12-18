import { Link } from "react-router-dom";

import {
  Layers,
  Users,
  CodeXml,
  Folder,
  ArrowRight,
  Pencil,
  Trash2,
} from "lucide-react";

const roleStyles = {
  owner: "bg-purple-500/10 text-purple-400",
  admin: "bg-indigo-500/10 text-indigo-400",
  editor: "bg-emerald-500/10 text-emerald-400",
  viewer: "bg-slate-700 text-slate-300",
};

function WorkspaceCard({
  workspace,
  onEdit,
  onDelete,
}) {
  const canEdit = ["owner", "admin"].includes(
    workspace.role
  );

  const canDelete = workspace.role === "owner";

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 hover:border-indigo-500/50 transition-colors">

      <div className="flex items-start justify-between gap-3 mb-5">

        <div className="w-12 h-12 bg-indigo-500/10 rounded-xl flex items-center justify-center">

          <Layers
            size={25}
            className="text-indigo-400"
          />

        </div>

        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
            roleStyles[workspace.role] ||
            roleStyles.viewer
          }`}
        >
          {workspace.role}
        </span>

      </div>

      <h2 className="text-xl font-semibold break-words">
        {workspace.name}
      </h2>

      <p className="text-sm text-slate-400 mt-2 min-h-10 line-clamp-2">
        {workspace.description || "No description provided."}
      </p>

      <p className="text-xs text-slate-500 mt-3">
        Owner: {workspace.owner_name}
      </p>

      <div className="flex flex-wrap gap-4 text-sm text-slate-400 mt-6">

        <span className="flex items-center gap-2">
          <Users size={16} />
          {workspace.member_count}
        </span>

        <span className="flex items-center gap-2">
          <CodeXml size={16} />
          {workspace.snippet_count}
        </span>

        <span className="flex items-center gap-2">
          <Folder size={16} />
          {workspace.collection_count}
        </span>

      </div>

      <div className="border-t border-slate-700 mt-5 pt-5 flex items-center gap-3">

        <Link
          to={`/workspaces/${workspace.id}`}
          className="flex-1 flex items-center gap-2 text-sm font-medium text-indigo-400 hover:text-indigo-300"
        >
          Open Workspace
          <ArrowRight size={17} />
        </Link>

        {canEdit && onEdit && (
          <button
            type="button"
            onClick={() => onEdit(workspace)}
            title="Edit workspace"
            aria-label="Edit workspace"
            className="p-2 rounded-lg text-slate-400 hover:bg-slate-700 hover:text-white"
          >
            <Pencil size={17} />
          </button>
        )}

        {canDelete && onDelete && (
          <button
            type="button"
            onClick={() => onDelete(workspace)}
            title="Delete workspace"
            aria-label="Delete workspace"
            className="p-2 rounded-lg text-red-400 hover:bg-red-500/10"
          >
            <Trash2 size={17} />
          </button>
        )}

      </div>

    </div>
  );
}

export default WorkspaceCard;