import { useEffect, useState } from "react";

import {
  Plus,
  Layers,
  Search,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import toast from "react-hot-toast";

import WorkspaceCard from "../components/WorkspaceCard";
import WorkspaceModal from "../components/WorkspaceModal";
import LoadingScreen from "../components/LoadingScreen";

import workspaceService from "../services/workspaceService";

function Workspaces() {
  const [workspaces, setWorkspaces] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingWorkspace, setEditingWorkspace] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadWorkspaces = async () => {
      try {
        const data = await workspaceService.getAll();

        if (!cancelled) {
          setWorkspaces(
            Array.isArray(data)
              ? data
              : data.results || []
          );
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load workspaces.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadWorkspaces();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setIsLoading(true);
    setError("");
    setReloadKey((prev) => prev + 1);
  };

  const openCreateModal = () => {
    setEditingWorkspace(null);
    setShowModal(true);
  };

  const openEditModal = (workspace) => {
    setEditingWorkspace(workspace);
    setShowModal(true);
  };

  const handleSave = async (data) => {
    if (editingWorkspace) {
      const updated = await workspaceService.update(
        editingWorkspace.id,
        data
      );

      setWorkspaces((prev) =>
        prev.map((item) =>
          item.id === updated.id ? updated : item
        )
      );

      toast.success("Workspace updated!");
    } else {
      const created = await workspaceService.create(data);

      setWorkspaces((prev) => [
        created,
        ...prev,
      ]);

      toast.success("Workspace created!");
    }
  };

  const handleDelete = async (workspace) => {
    const confirmed = window.confirm(
      `Delete "${workspace.name}"?\n\nAll its snippets, collections and related data will also be deleted. This cannot be undone.`
    );

    if (!confirmed) return;

    try {
      await workspaceService.remove(workspace.id);

      setWorkspaces((prev) =>
        prev.filter(
          (item) => item.id !== workspace.id
        )
      );

      toast.success("Workspace deleted.");
    } catch {
      toast.error("Unable to delete workspace.");
    }
  };

  const filteredWorkspaces = workspaces.filter(
    (workspace) =>
      `${workspace.name} ${workspace.description || ""}`
        .toLowerCase()
        .includes(search.trim().toLowerCase())
  );

  if (isLoading) {
    return (
      <LoadingScreen message="Loading workspaces..." />
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">
            My Workspaces
          </h1>

          <p className="text-slate-400 mt-2">
            Organize your projects and collaborate
            with your team.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-5 py-3 rounded-lg font-semibold text-white"
        >
          <Plus size={20} />
          New Workspace
        </button>
      </div>

      {error ? (
        <div className="bg-slate-800 border border-red-500/30 rounded-xl p-8 text-center">
          <AlertCircle
            size={36}
            className="mx-auto text-red-400 mb-3"
          />

          <p className="text-slate-300">
            {error}
          </p>

          <button
            onClick={handleRetry}
            className="inline-flex items-center gap-2 mt-4 text-indigo-400"
          >
            <RefreshCw size={17} />
            Try Again
          </button>
        </div>
      ) : (
        <>
          <div className="relative max-w-md mb-7">
            <Search
              size={19}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search workspaces..."
              className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          {filteredWorkspaces.length === 0 ? (
            <div className="bg-slate-800 border border-dashed border-slate-600 rounded-xl py-20 px-5 text-center">
              <Layers
                size={52}
                className="mx-auto text-indigo-400 mb-5"
              />

              <h2 className="text-xl font-semibold">
                {search.trim()
                  ? "No matching workspaces"
                  : "Create your first workspace"}
              </h2>

              <p className="text-slate-400 mt-2 mb-6">
                {search.trim()
                  ? "Try a different search."
                  : "Start organizing your developer knowledge."}
              </p>

              {!search.trim() && (
                <button
                  onClick={openCreateModal}
                  className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-5 py-3 rounded-lg font-semibold text-white"
                >
                  <Plus size={19} />
                  Create Workspace
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredWorkspaces.map((workspace) => (
                <WorkspaceCard
                  key={workspace.id}
                  workspace={workspace}
                  onEdit={openEditModal}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </>
      )}

      {showModal && (
        <WorkspaceModal
          workspace={editingWorkspace}
          onClose={() => setShowModal(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

export default Workspaces;