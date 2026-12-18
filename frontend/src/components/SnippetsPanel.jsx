import { useEffect, useState } from "react";

import {
  CodeXml,
  Plus,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import SnippetCard from "./SnippetCard";
import SnippetModal from "./SnippetModal";
import SnippetViewModal from "./SnippetViewModal";

import snippetService from "../services/snippetService";

import { parseApiError } from "../utils/errorHandler";

function SnippetsPanel({
  workspace,
  onSnippetCountChange,
}) {
  const [snippets, setSnippets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingSnippet, setEditingSnippet] = useState(null);
  const [viewingSnippet, setViewingSnippet] = useState(null);

  const [deleting, setDeleting] = useState(false);

  const canCreate = [
    "owner",
    "admin",
    "editor",
  ].includes(workspace.role);

  useEffect(() => {
    let cancelled = false;

    snippetService.getAll(workspace.id)
      .then((data) => {
        if (!cancelled) {
          setSnippets(data);
          setError("");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("Unable to load snippets.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [workspace.id]);

  const handleCreate = () => {
    setEditingSnippet(null);
    setShowModal(true);
  };

  const handleEdit = (snippet) => {
    setViewingSnippet(null);
    setEditingSnippet(snippet);
    setShowModal(true);
  };

  const handleSave = async (data) => {
    if (editingSnippet) {
      const updated = await snippetService.update(
        workspace.id,
        editingSnippet.id,
        data
      );

      setSnippets((prev) => [
        updated,
        ...prev.filter((item) => item.id !== updated.id),
      ]);

      toast.success("Snippet updated!");
    } else {
      const created = await snippetService.create(
        workspace.id,
        data
      );

      setSnippets((prev) => [
        created,
        ...prev,
      ]);

      onSnippetCountChange?.(snippets.length + 1);

      toast.success("Snippet created!");
    }
  };

  const handleDelete = async (snippet) => {
    if (deleting) return;

    if (!window.confirm(
      `Delete "${snippet.title}" and all its versions?`
    )) {
      return;
    }

    setDeleting(true);

    try {
      await snippetService.remove(
        workspace.id,
        snippet.id
      );

      setSnippets((prev) =>
        prev.filter((item) => item.id !== snippet.id)
      );

      onSnippetCountChange?.(snippets.length - 1);

      toast.success("Snippet deleted.");
    } catch (error) {
      toast.error(
        parseApiError(error).generalError ||
        "Unable to delete snippet."
      );
    } finally {
      setDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">

        <LoaderCircle
          size={32}
          className="animate-spin text-indigo-400"
        />

      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-3 text-red-400 py-8">

        <AlertCircle />

        {error}

      </div>
    );
  }

  return (
    <div>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">

        <div>

          <h2 className="flex items-center gap-2 text-xl font-semibold">

            <CodeXml className="text-indigo-400" />

            Code Snippets ({snippets.length})

          </h2>

          <p className="text-sm text-slate-400 mt-2">
            Store and reuse your team's code.
          </p>

        </div>

        {canCreate && (
          <button
            onClick={handleCreate}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5 rounded-lg text-sm font-semibold"
          >

            <Plus size={18} />

            New Snippet

          </button>
        )}

      </div>

      {snippets.length === 0 ? (
        <div className="border border-dashed border-slate-600 rounded-xl text-center py-16 px-5">

          <CodeXml
            size={48}
            className="mx-auto text-indigo-400 mb-4"
          />

          <h3 className="text-lg font-semibold">
            No snippets yet
          </h3>

          <p className="text-sm text-slate-400 mt-2">
            {canCreate
              ? "Create your first reusable code snippet."
              : "Your team has not added any snippets yet."}
          </p>

          {canCreate && (
            <button
              onClick={handleCreate}
              className="mt-5 bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 rounded-lg text-sm font-semibold"
            >
              Create First Snippet
            </button>
          )}

        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {snippets.map((snippet) => (
            <SnippetCard
              key={snippet.id}
              snippet={snippet}
              role={workspace.role}
              onView={setViewingSnippet}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}

        </div>
      )}

      {showModal && (
        <SnippetModal
          snippet={editingSnippet}
          onClose={() => setShowModal(false)}
          onSave={handleSave}
        />
      )}

      {viewingSnippet && (
        <SnippetViewModal
          snippet={viewingSnippet}
          role={workspace.role}
          onClose={() => setViewingSnippet(null)}
          onEdit={handleEdit}
        />
      )}

    </div>
  );
}

export default SnippetsPanel;