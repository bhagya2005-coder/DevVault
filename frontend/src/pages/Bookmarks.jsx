import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
  Bookmark,
  CodeXml,
  Layers,
  Copy,
  Eye,
  Trash2,
  LoaderCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

import toast from "react-hot-toast";

import bookmarkService from "../services/bookmarkService";

import SnippetViewModal from "../components/SnippetViewModal";

import { getLanguage } from "../constants/languages";

function Bookmarks() {
  const [page, setPage] = useState(1);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [result, setResult] =
    useState(null);

  const [viewingBookmark, setViewingBookmark] =
    useState(null);

  const [removingId, setRemovingId] =
    useState(null);

  const pageSize = 12;

  const requestKey = `${page}:${refreshKey}`;

  useEffect(() => {
    const controller = new AbortController();

    async function loadBookmarks() {
      try {
        const data = await bookmarkService.getAll(
          {
            page,
            page_size: pageSize,
          },
          controller.signal
        );

        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            data,
            error: "",
          });
        }
      } catch {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            data: null,
            error: "Unable to load bookmarks.",
          });
        }
      }
    }

    void loadBookmarks();

    return () => {
      controller.abort();
    };
  }, [page, requestKey]);

  const isLoading =
    !result || result.key !== requestKey;

  const data = isLoading
    ? null
    : result.data;

  const bookmarks = data?.results || [];

  const error = isLoading
    ? ""
    : result.error;

  const totalPages = Math.max(
    1,
    Math.ceil((data?.count || 0) / pageSize)
  );

  const refreshBookmarks = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const handleRemoved = () => {
    if (bookmarks.length === 1 && page > 1) {
      setPage((previous) => previous - 1);
    }

    refreshBookmarks();
  };

  const handleRemove = async (bookmark) => {
    setRemovingId(bookmark.id);

    try {
      await bookmarkService.remove(
        bookmark.snippet.workspace,
        bookmark.snippet.id
      );

      toast.success("Bookmark removed.");

      handleRemoved();
    } catch {
      toast.error("Unable to remove bookmark.");
    } finally {
      setRemovingId(null);
    }
  };

  const handleCopy = async (code) => {
    try {
      await navigator.clipboard.writeText(code);

      toast.success("Code copied!");
    } catch {
      toast.error("Unable to copy code.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className="bg-purple-500/10 p-4 rounded-xl">
            <Bookmark
              size={30}
              className="text-purple-400"
            />
          </div>

          <div>
            <h1 className="text-3xl font-bold">
              My Bookmarks
            </h1>

            <p className="text-slate-400 mt-2">
              Quick access to your saved code snippets.
            </p>
          </div>
        </div>

        <button
          onClick={refreshBookmarks}
          disabled={isLoading}
          className="flex items-center gap-2 border border-slate-700 hover:bg-slate-800 rounded-lg px-4 py-2 text-sm disabled:opacity-50"
        >
          <RefreshCw size={17} />

          Refresh
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center gap-3 py-20 text-slate-400">
          <LoaderCircle
            size={26}
            className="animate-spin text-indigo-400"
          />

          Loading bookmarks...
        </div>
      ) : error ? (
        <div className="text-center py-16 bg-slate-800 border border-slate-700 rounded-xl">
          <AlertCircle
            size={42}
            className="mx-auto text-red-400 mb-4"
          />

          <h2 className="text-lg font-semibold">
            {error}
          </h2>

          <button
            onClick={refreshBookmarks}
            className="mt-4 text-indigo-400"
          >
            Try Again
          </button>
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="bg-slate-800 border border-dashed border-slate-600 rounded-2xl text-center py-20 px-6">
          <Bookmark
            size={56}
            className="mx-auto text-purple-400 mb-5"
          />

          <h2 className="text-2xl font-semibold">
            No bookmarks yet
          </h2>

          <p className="text-slate-400 mt-3">
            Open a code snippet and click Bookmark
            to save it here.
          </p>

          <Link
            to="/workspaces"
            className="inline-block mt-6 bg-indigo-600 hover:bg-indigo-700 rounded-lg px-5 py-3"
          >
            Explore Workspaces
          </Link>
        </div>
      ) : (
        <>
          <p className="text-sm text-slate-400 mb-5">
            {data.count} saved snippets
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {bookmarks.map((bookmark) => {
              const snippet = bookmark.snippet;

              const language = getLanguage(
                snippet.language
              );

              return (
                <article
                  key={bookmark.id}
                  className="bg-slate-800 border border-slate-700 hover:border-indigo-500/40 rounded-xl p-5 flex flex-col"
                >
                  <div className="flex items-start gap-3">
                    <div className="bg-indigo-500/10 p-3 rounded-lg shrink-0">
                      <CodeXml
                        size={23}
                        className="text-indigo-400"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h2 className="font-semibold text-lg break-words">
                        {snippet.title}
                      </h2>

                      <span
                        className="text-sm"
                        style={{
                          color: language.color,
                        }}
                      >
                        {language.label}
                      </span>
                    </div>

                    <Bookmark
                      size={21}
                      fill="currentColor"
                      className="text-purple-400 shrink-0"
                    />
                  </div>

                  <p className="text-sm text-slate-400 mt-4 line-clamp-2 break-words">
                    {snippet.description ||
                      "No description provided."}
                  </p>

                  <Link
                    to={`/workspaces/${snippet.workspace}`}
                    className="flex items-center gap-2 text-sm text-indigo-400 hover:underline mt-4 break-words"
                  >
                    <Layers size={16} />

                    {bookmark.workspace_name}
                  </Link>

                  <div className="flex flex-wrap gap-2 mt-4">
                    {snippet.tag_details?.map((tag) => (
                      <span
                        key={tag.id}
                        className="bg-slate-700 rounded-full text-xs px-2.5 py-1"
                      >
                        {tag.name}
                      </span>
                    ))}
                  </div>

                  <pre className="bg-slate-950 border border-slate-700 rounded-lg p-3 text-xs text-slate-300 overflow-hidden h-32 mt-4">
                    <code>
                      {snippet.code.slice(0, 350)}
                    </code>
                  </pre>

                  <div className="text-xs text-slate-500 mt-3">
                    Saved{" "}
                    {new Date(
                      bookmark.created_at
                    ).toLocaleDateString()}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-slate-700 pt-4 mt-5">
                    <button
                      onClick={() =>
                        setViewingBookmark(bookmark)
                      }
                      className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg px-3 py-2 text-sm"
                    >
                      <Eye size={16} />

                      View
                    </button>

                    <button
                      onClick={() =>
                        handleCopy(snippet.code)
                      }
                      aria-label="Copy snippet code"
                      className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white"
                    >
                      <Copy size={18} />
                    </button>

                    <button
                      onClick={() =>
                        handleRemove(bookmark)
                      }
                      disabled={removingId !== null}
                      aria-label="Remove bookmark"
                      title="Remove bookmark"
                      className="ml-auto p-2 rounded-lg hover:bg-red-500/10 text-red-400 disabled:opacity-50"
                    >
                      {removingId === bookmark.id ? (
                        <LoaderCircle
                          size={18}
                          className="animate-spin"
                        />
                      ) : (
                        <Trash2 size={18} />
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mt-8">
            <span className="text-sm text-slate-400">
              Page {page} of {totalPages}
            </span>

            <div className="flex gap-2">
              <button
                disabled={!data.previous}
                onClick={() =>
                  setPage((previous) => previous - 1)
                }
                className="flex items-center gap-1 border border-slate-700 rounded-lg px-4 py-2 text-sm disabled:opacity-40"
              >
                <ChevronLeft size={16} />

                Previous
              </button>

              <button
                disabled={!data.next}
                onClick={() =>
                  setPage((previous) => previous + 1)
                }
                className="flex items-center gap-1 border border-slate-700 rounded-lg px-4 py-2 text-sm disabled:opacity-40"
              >
                Next

                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </>
      )}

      {viewingBookmark && (
        <SnippetViewModal
          key={viewingBookmark.snippet.id}
          snippet={viewingBookmark.snippet}
          role={viewingBookmark.role}
          onClose={() =>
            setViewingBookmark(null)
          }
          onBookmarkChange={(bookmarked) => {
            if (!bookmarked) {
              setViewingBookmark(null);
              handleRemoved();
            }
          }}
        />
      )}
    </div>
  );
}

export default Bookmarks;