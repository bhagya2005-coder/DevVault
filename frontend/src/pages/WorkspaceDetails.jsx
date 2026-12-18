import { useEffect, useState } from "react";

import {
  Link,
  useParams,
  useNavigate,
} from "react-router-dom";

import {
  ArrowLeft,
  Layers,
  Users,
  CodeXml,
  Folder,
  Pencil,
  Trash2,
  Activity,
  AlertCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import LoadingScreen from "../components/LoadingScreen";
import WorkspaceModal from "../components/WorkspaceModal";
import MembersPanel from "../components/MembersPanel";
import SnippetsPanel from "../components/SnippetsPanel";
import CollectionsPanel from "../components/CollectionsPanel";

import workspaceService from "../services/workspaceService";

function WorkspaceContent({ id }) {
  const navigate = useNavigate();

  const [workspace, setWorkspace] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);

  const [activeTab, setActiveTab] = useState("snippets");
  const [selectedCollection, setSelectedCollection] =
    useState("");

  useEffect(() => {
    let cancelled = false;

    const loadWorkspace = async () => {
      try {
        const data = await workspaceService.getById(id);

        if (!cancelled) {
          setWorkspace(data);
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error.response?.status === 404
              ? "Workspace not found or access denied."
              : "Unable to load workspace."
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadWorkspace();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleUpdate = async (data) => {
    const updated = await workspaceService.update(id, data);

    setWorkspace(updated);

    toast.success("Workspace updated!");
  };

  const handleDelete = async () => {
    if (
      !window.confirm(
        `Permanently delete "${workspace.name}" and all its related data?`
      )
    ) {
      return;
    }

    try {
      await workspaceService.remove(id);

      toast.success("Workspace deleted.");

      navigate("/workspaces", {
        replace: true,
      });
    } catch {
      toast.error("Unable to delete workspace.");
    }
  };

  const handleMemberCountChange = (count) => {
    setWorkspace((prev) => ({
      ...prev,
      member_count: count,
    }));
  };

  const handleSnippetCountChange = (count) => {
    setWorkspace((prev) => ({
      ...prev,
      snippet_count: count,
    }));
  };

  const handleCollectionCountChange = (count) => {
    setWorkspace((prev) => ({
      ...prev,
      collection_count: count,
    }));
  };

  const handleOpenCollection = (collectionId) => {
    setSelectedCollection(String(collectionId));
    setActiveTab("snippets");
  };

  const handleTabChange = (tabId) => {
    if (tabId === "snippets") {
      setSelectedCollection("");
    }

    setActiveTab(tabId);
  };

  if (isLoading) {
    return (
      <LoadingScreen message="Loading workspace..." />
    );
  }

  if (error || !workspace) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center">
        <AlertCircle
          size={48}
          className="mx-auto text-red-400 mb-4"
        />

        <h1 className="text-2xl font-bold">
          {error || "Workspace not found"}
        </h1>

        <Link
          to="/workspaces"
          className="inline-block mt-6 text-indigo-400"
        >
          Back to Workspaces
        </Link>
      </div>
    );
  }

  const canEdit = ["owner", "admin"].includes(
    workspace.role
  );

  const tabs = [
    {
      id: "snippets",
      label: "Snippets",
      icon: CodeXml,
      count: workspace.snippet_count,
    },
    {
      id: "collections",
      label: "Collections",
      icon: Folder,
      count: workspace.collection_count,
    },
    {
      id: "members",
      label: "Members",
      icon: Users,
      count: workspace.member_count,
    },
    {
      id: "activity",
      label: "Activity",
      icon: Activity,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <Link
        to="/workspaces"
        className="inline-flex items-center gap-2 text-slate-400 hover:text-indigo-400 text-sm mb-6"
      >
        <ArrowLeft size={18} />
        Back to Workspaces
      </Link>

      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 mb-7">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="flex items-start gap-4 min-w-0">
            <div className="w-14 h-14 shrink-0 bg-indigo-500/10 rounded-xl flex items-center justify-center">
              <Layers
                size={29}
                className="text-indigo-400"
              />
            </div>

            <div className="min-w-0">
              <h1 className="text-3xl font-bold break-words">
                {workspace.name}
              </h1>

              <p className="text-slate-400 mt-2 whitespace-pre-wrap break-words">
                {workspace.description || "No description."}
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-4 text-sm">
                <span className="text-slate-400">
                  Owner: {workspace.owner_name}
                </span>

                <span className="capitalize bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full">
                  {workspace.role}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            {canEdit && (
              <button
                onClick={() => setShowModal(true)}
                className="flex items-center gap-2 border border-slate-600 hover:bg-slate-700 px-4 py-2 rounded-lg text-sm"
              >
                <Pencil size={17} />
                Edit
              </button>
            )}

            {workspace.role === "owner" && (
              <button
                onClick={handleDelete}
                className="flex items-center gap-2 border border-red-500/30 text-red-400 hover:bg-red-500/10 px-4 py-2 rounded-lg text-sm"
              >
                <Trash2 size={17} />
                Delete
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-700 pb-3 mb-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:bg-slate-800"
              }`}
            >
              <Icon size={18} />

              {tab.label}

              {tab.count !== undefined && (
                <span className="text-xs opacity-80">
                  ({tab.count})
                </span>
              )}
            </button>
          );
        })}
      </div>

      <section className="bg-slate-800 border border-slate-700 rounded-xl p-6">
        {activeTab === "snippets" ? (
          <SnippetsPanel
            key={`${workspace.id}:${selectedCollection}`}
            workspace={workspace}
            initialCollection={selectedCollection}
            onSnippetCountChange={handleSnippetCountChange}
          />
        ) : activeTab === "collections" ? (
          <CollectionsPanel
            key={workspace.id}
            workspace={workspace}
            onCollectionCountChange={
              handleCollectionCountChange
            }
            onOpenCollection={handleOpenCollection}
          />
        ) : activeTab === "members" ? (
          <MembersPanel
            key={workspace.id}
            workspace={workspace}
            onMemberCountChange={handleMemberCountChange}
          />
        ) : (
          <>
            <h2 className="text-xl font-semibold mb-5">
              Activity
            </h2>

            <div className="border border-dashed border-slate-600 rounded-xl py-16 px-5 text-center">
              <Activity
                size={48}
                className="mx-auto text-indigo-400 mb-4"
              />

              <h3 className="text-lg font-semibold">
                Activity History
              </h3>

              <p className="text-sm text-slate-400 mt-3">
                Activity history coming soon.
              </p>
            </div>
          </>
        )}
      </section>

      {showModal && (
        <WorkspaceModal
          workspace={workspace}
          onClose={() => setShowModal(false)}
          onSave={handleUpdate}
        />
      )}
    </div>
  );
}

function WorkspaceDetails() {
  const { id } = useParams();

  return <WorkspaceContent key={id} id={id} />;
}

export default WorkspaceDetails;