import { useEffect, useState } from "react";

import {
  CodeXml,
  Plus,
  LoaderCircle,
  AlertCircle,
  Search,
  Filter,
  X,
  RefreshCw,
} from "lucide-react";

import toast from "react-hot-toast";

import SnippetCard from "./SnippetCard";
import SnippetModal from "./SnippetModal";
import SnippetViewModal from "./SnippetViewModal";
import VersionHistoryModal from "./VersionHistoryModal";

import snippetService from "../services/snippetService";
import organizationService from "../services/organizationService";

import { languages } from "../constants/languages";
import { parseApiError } from "../utils/errorHandler";

function SnippetsPanel({
  workspace,
  initialCollection = "",
  onSnippetCountChange,
}) {
  const [snippets, setSnippets] = useState([]);
  const [collections, setCollections] = useState([]);
  const [tags, setTags] = useState([]);

  const [totalCount, setTotalCount] = useState(
    workspace.snippet_count || 0
  );

  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState("");

  const [collection, setCollection] = useState(
    String(initialCollection || "")
  );

  const [tag, setTag] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);

  const [error, setError] = useState("");
  const [organizationError, setOrganizationError] =
    useState("");

  const [reloadKey, setReloadKey] = useState(0);

  const [showModal, setShowModal] = useState(false);
  const [editingSnippet, setEditingSnippet] = useState(null);
  const [viewingSnippet, setViewingSnippet] = useState(null);
  const [historySnippet, setHistorySnippet] = useState(null);

  const [deleting, setDeleting] = useState(false);

  const canCreate = [
    "owner",
    "admin",
    "editor",
  ].includes(workspace.role);

  const hasFilters = Boolean(
    search.trim() ||
    language ||
    collection ||
    tag
  );

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      organizationService.getCollections(workspace.id),
      organizationService.getTags(workspace.id),
      snippetService.getAll(workspace.id),
    ])
      .then(([collectionData, tagData, snippetData]) => {
        if (!cancelled) {
          setCollections(collectionData);
          setTags(tagData);
          setTotalCount(snippetData.length);
          setOrganizationError("");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setOrganizationError(
            "Unable to load workspace data."
          );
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
  }, [workspace.id, reloadKey]);

  useEffect(() => {
    let cancelled = false;

    const timeoutId = setTimeout(async () => {
      if (cancelled) return;

      setIsSearching(true);

      try {
        const data = await snippetService.getAll(
          workspace.id,
          {
            search: search.trim(),
            language,
            collection,
            tag,
          }
        );

        if (!cancelled) {
          setSnippets(data);
          setError("");
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load snippets.");
        }
      } finally {
        if (!cancelled) {
          setIsSearching(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [
    workspace.id,
    search,
    language,
    collection,
    tag,
    reloadKey,
  ]);

  const handleRetry = () => {
    setError("");
    setOrganizationError("");
    setIsLoading(true);

    setReloadKey((prev) => prev + 1);
  };

  const refreshSnippets = () => {
    setIsSearching(true);
    setReloadKey((prev) => prev + 1);
  };

  const clearFilters = () => {
    setSearch("");
    setLanguage("");
    setCollection("");
    setTag("");
  };

  const handleCreate = () => {
    setEditingSnippet(null);
    setShowModal(true);
  };

  const handleEdit = (snippet) => {
    setViewingSnippet(null);
    setHistorySnippet(null);
    setEditingSnippet(snippet);
    setShowModal(true);
  };

  const handleHistory = (snippet) => {
    setViewingSnippet(null);
    setHistorySnippet(snippet);
  };

  const handleRestored = (updatedSnippet) => {
    setSnippets((prev) =>
      prev.map((item) =>
        item.id === updatedSnippet.id
          ? updatedSnippet
          : item
      )
    );

    refreshSnippets();
  };

  const handleSave = async (data) => {
    if (editingSnippet) {
      await snippetService.update(
        workspace.id,
        editingSnippet.id,
        data
      );

      toast.success("Snippet updated!");
    } else {
      await snippetService.create(
        workspace.id,
        data
      );

      setTotalCount((prev) => prev + 1);

      onSnippetCountChange?.(totalCount + 1);

      toast.success("Snippet created!");
    }

    refreshSnippets();
  };

  const handleDelete = async (snippet) => {
    if (deleting) return;

    if (
      !window.confirm(
        `Delete "${snippet.title}" and all its versions?`
      )
    ) {
      return;
    }

    setDeleting(true);

    try {
      await snippetService.remove(
        workspace.id,
        snippet.id
      );

      setSnippets((prev) =>
        prev.filter(
          (item) => item.id !== snippet.id
        )
      );

      setTotalCount(
        (prev) => Math.max(0, prev - 1)
      );

      onSnippetCountChange?.(
        Math.max(0, totalCount - 1)
      );

      toast.success("Snippet deleted.");

      refreshSnippets();
    } catch (error) {
      toast.error(
        parseApiError(error).generalError ||
          "Unable to delete snippet."
      );
    } finally {
      setDeleting(false);
    }
  };

  const selectClass =
    "w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-500";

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

  if ((error || organizationError) && !historySnippet) {
    return (
      <div className="text-center py-10">
        <AlertCircle
          size={36}
          className="mx-auto text-red-400 mb-3"
        />

        <p className="text-red-400">
          {error || organizationError}
        </p>

        <button
          onClick={handleRetry}
          className="inline-flex items-center gap-2 mt-4 text-indigo-400"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <CodeXml className="text-indigo-400" />

            Code Snippets ({totalCount})
          </h2>

          <p className="text-sm text-slate-400 mt-2">
            Store, organize and reuse your team's code.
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

      <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-4 mb-6">
        <div className="relative">
          <Search
            size={19}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />

          <input
            type="search"
            aria-label="Search snippets"
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            placeholder="Search titles, descriptions, code or tags..."
            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 mt-4 mb-3 text-sm text-slate-400">
          <Filter size={16} />
          Filters
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select
            aria-label="Filter by language"
            value={language}
            onChange={(e) =>
              setLanguage(e.target.value)
            }
            className={selectClass}
          >
            <option value="">
              All Languages
            </option>

            {languages.map((item) => (
              <option
                key={item.value}
                value={item.value}
              >
                {item.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by collection"
            value={collection}
            onChange={(e) =>
              setCollection(e.target.value)
            }
            className={selectClass}
          >
            <option value="">
              All Collections
            </option>

            <option value="unassigned">
              Unassigned
            </option>

            {collections.map((item) => (
              <option
                key={item.id}
                value={item.id}
              >
                {item.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by tag"
            value={tag}
            onChange={(e) =>
              setTag(e.target.value)
            }
            className={selectClass}
          >
            <option value="">All Tags</option>

            {tags.map((item) => (
              <option
                key={item.id}
                value={item.id}
              >
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between gap-3 mt-4">
          <span className="text-xs text-slate-400">
            {isSearching
              ? "Searching..."
              : `Showing ${snippets.length} of ${totalCount} snippets`}
          </span>

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300"
            >
              <X size={15} />
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {isSearching ? (
        <div className="flex justify-center py-16">
          <LoaderCircle
            size={28}
            className="animate-spin text-indigo-400"
          />
        </div>
      ) : snippets.length === 0 ? (
        <div className="border border-dashed border-slate-600 rounded-xl text-center py-16 px-5">
          <CodeXml
            size={48}
            className="mx-auto text-indigo-400 mb-4"
          />

          <h3 className="text-lg font-semibold">
            {hasFilters
              ? "No matching snippets"
              : "No snippets yet"}
          </h3>

          <p className="text-sm text-slate-400 mt-2">
            {hasFilters
              ? "Try a different search or clear your filters."
              : "Start building your team's code library."}
          </p>

          {hasFilters ? (
            <button
              onClick={clearFilters}
              className="mt-5 text-indigo-400"
            >
              Clear Filters
            </button>
          ) : (
            canCreate && (
              <button
                onClick={handleCreate}
                className="mt-5 bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 rounded-lg text-sm font-semibold"
              >
                Create First Snippet
              </button>
            )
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
              onHistory={handleHistory}
            />
          ))}
        </div>
      )}

      {showModal && (
        <SnippetModal
          snippet={editingSnippet}
          collections={collections}
          tags={tags}
          defaultCollection={
            collection === "unassigned"
              ? ""
              : collection
          }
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

      {historySnippet && (
        <VersionHistoryModal
          workspaceId={workspace.id}
          snippet={historySnippet}
          role={workspace.role}
          onClose={() => setHistorySnippet(null)}
          onRestored={handleRestored}
        />
      )}
    </div>
  );
}

export default SnippetsPanel;