import { useEffect, useState } from "react";

import {
  Folder,
  Tag,
  Plus,
  Pencil,
  Trash2,
  CodeXml,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import OrganizationModal from "./OrganizationModal";
import organizationService from "../services/organizationService";
import { parseApiError } from "../utils/errorHandler";

function CollectionsPanel({
  workspace,
  onCollectionCountChange,
  onOpenCollection,
}) {
  const [collections, setCollections] = useState([]);
  const [tags, setTags] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const canEdit = ["owner", "admin", "editor"].includes(
    workspace.role
  );

  const canDelete = ["owner", "admin"].includes(
    workspace.role
  );

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      organizationService.getCollections(workspace.id),
      organizationService.getTags(workspace.id),
    ])
      .then(([collectionData, tagData]) => {
        if (!cancelled) {
          setCollections(collectionData);
          setTags(tagData);
          setError("");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("Unable to load collections and tags.");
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

  const handleSave = async (data) => {
    const { type, item } = modal;

    if (type === "collection") {
      const result = item
        ? await organizationService.updateCollection(
            workspace.id,
            item.id,
            data
          )
        : await organizationService.createCollection(
            workspace.id,
            data
          );

      setCollections((prev) =>
        [
          ...prev.filter((entry) => entry.id !== result.id),
          result,
        ].sort((a, b) => a.name.localeCompare(b.name))
      );

      if (!item) {
        onCollectionCountChange?.(collections.length + 1);
      }
    } else {
      const result = item
        ? await organizationService.updateTag(
            workspace.id,
            item.id,
            data
          )
        : await organizationService.createTag(
            workspace.id,
            data
          );

      setTags((prev) =>
        [
          ...prev.filter((entry) => entry.id !== result.id),
          result,
        ].sort((a, b) => a.name.localeCompare(b.name))
      );
    }

    toast.success(
      `${type === "collection" ? "Collection" : "Tag"} ${
        item ? "updated" : "created"
      }!`
    );
  };

  const handleDelete = async (type, item) => {
    if (deleting) return;

    const message =
      type === "collection"
        ? `Delete "${item.name}"? Its snippets will remain in the workspace.`
        : `Delete tag "${item.name}"? It will be removed from associated snippets.`;

    if (!window.confirm(message)) return;

    setDeleting(true);

    try {
      if (type === "collection") {
        await organizationService.deleteCollection(
          workspace.id,
          item.id
        );

        setCollections((prev) =>
          prev.filter((entry) => entry.id !== item.id)
        );

        onCollectionCountChange?.(collections.length - 1);
      } else {
        await organizationService.deleteTag(
          workspace.id,
          item.id
        );

        setTags((prev) =>
          prev.filter((entry) => entry.id !== item.id)
        );
      }

      toast.success("Deleted successfully.");
    } catch (error) {
      toast.error(
        parseApiError(error).generalError ||
          "Unable to delete item."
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
    <div className="space-y-10">
      <section>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              <Folder className="text-indigo-400" />
              Collections ({collections.length})
            </h2>

            <p className="text-sm text-slate-400 mt-2">
              Organize related code snippets into folders.
            </p>
          </div>

          {canEdit && (
            <button
              onClick={() =>
                setModal({
                  type: "collection",
                  item: null,
                })
              }
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5 rounded-lg text-sm font-semibold"
            >
              <Plus size={18} />
              New Collection
            </button>
          )}
        </div>

        {collections.length === 0 ? (
          <div className="border border-dashed border-slate-600 rounded-xl py-12 text-center">
            <Folder
              size={42}
              className="mx-auto text-indigo-400 mb-3"
            />

            <h3 className="font-semibold">
              No collections yet
            </h3>

            <p className="text-sm text-slate-400 mt-2">
              Collections help organize your team's code.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {collections.map((collection) => (
              <div
                key={collection.id}
                className="bg-slate-900 border border-slate-700 rounded-xl p-5 hover:border-indigo-500/50"
              >
                <Folder
                  size={32}
                  className="text-indigo-400 mb-4"
                />

                <h3 className="font-semibold break-words">
                  {collection.name}
                </h3>

                <p className="text-sm text-slate-400 mt-2 min-h-10 break-words">
                  {collection.description ||
                    "No description."}
                </p>

                <div className="flex items-center gap-2 text-sm text-slate-400 mt-4">
                  <CodeXml size={16} />
                  {collection.snippet_count} snippets
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t border-slate-700 mt-4 pt-4">
                  <button
                    onClick={() =>
                      onOpenCollection?.(collection.id)
                    }
                    className="text-sm text-indigo-400 hover:text-indigo-300"
                  >
                    Open Collection
                  </button>

                  <div className="flex-1" />

                  {canEdit && (
                    <button
                      title="Edit collection"
                      onClick={() =>
                        setModal({
                          type: "collection",
                          item: collection,
                        })
                      }
                      className="text-slate-400 hover:text-white"
                    >
                      <Pencil size={17} />
                    </button>
                  )}

                  {canDelete && (
                    <button
                      title="Delete collection"
                      disabled={deleting}
                      onClick={() =>
                        handleDelete("collection", collection)
                      }
                      className="text-red-400 hover:text-red-300 disabled:opacity-50"
                    >
                      <Trash2 size={17} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="border-t border-slate-700 pt-7">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              <Tag className="text-indigo-400" />
              Tags ({tags.length})
            </h2>

            <p className="text-sm text-slate-400 mt-2">
              Categorize snippets using reusable labels.
            </p>
          </div>

          {canEdit && (
            <button
              onClick={() =>
                setModal({
                  type: "tag",
                  item: null,
                })
              }
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5 rounded-lg text-sm font-semibold"
            >
              <Plus size={18} />
              New Tag
            </button>
          )}
        </div>

        {tags.length === 0 ? (
          <div className="border border-dashed border-slate-600 rounded-xl py-10 text-center text-slate-400">
            <Tag
              size={36}
              className="mx-auto text-indigo-400 mb-3"
            />
            No tags created yet.
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            {tags.map((tag) => (
              <div
                key={tag.id}
                className="flex items-center gap-3 bg-slate-900 border border-slate-700 rounded-xl px-4 py-3"
              >
                <Tag
                  size={16}
                  className="text-indigo-400"
                />

                <span className="text-sm font-medium">
                  {tag.name}
                </span>

                <span className="text-xs text-slate-500">
                  ({tag.snippet_count})
                </span>

                {canEdit && (
                  <button
                    title="Edit tag"
                    onClick={() =>
                      setModal({
                        type: "tag",
                        item: tag,
                      })
                    }
                    className="text-slate-400 hover:text-white"
                  >
                    <Pencil size={15} />
                  </button>
                )}

                {canDelete && (
                  <button
                    title="Delete tag"
                    disabled={deleting}
                    onClick={() =>
                      handleDelete("tag", tag)
                    }
                    className="text-red-400 hover:text-red-300 disabled:opacity-50"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {modal && (
        <OrganizationModal
          type={modal.type}
          item={modal.item}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

export default CollectionsPanel;