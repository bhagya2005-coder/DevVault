import { useEffect, useState } from "react";

import {
  Bookmark,
  LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import bookmarkService from "../services/bookmarkService";

function BookmarkButton({
  workspaceId,
  snippetId,
  onChange,
}) {
  const [bookmarked, setBookmarked] =
    useState(false);

  const [isLoading, setIsLoading] =
    useState(true);

  const [isSaving, setIsSaving] =
    useState(false);

  const [error, setError] =
    useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadStatus() {
      try {
        const data =
          await bookmarkService.getStatus(
            workspaceId,
            snippetId
          );

        if (!cancelled) {
          setBookmarked(data.bookmarked);
          setError(false);
        }
      } catch {
        if (!cancelled) {
          setError(true);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadStatus();

    return () => {
      cancelled = true;
    };
  }, [workspaceId, snippetId]);

  const handleToggle = async () => {
    setIsSaving(true);

    try {
      if (bookmarked) {
        await bookmarkService.remove(
          workspaceId,
          snippetId
        );

        setBookmarked(false);

        toast.success("Bookmark removed.");

        onChange?.(false);
      } else {
        await bookmarkService.add(
          workspaceId,
          snippetId
        );

        setBookmarked(true);

        toast.success("Snippet bookmarked!");

        onChange?.(true);
      }
    } catch {
      toast.error("Unable to update bookmark.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isLoading || isSaving || error}
      aria-pressed={bookmarked}
      title={
        error
          ? "Unable to load bookmark status"
          : bookmarked
            ? "Remove bookmark"
            : "Bookmark snippet"
      }
      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm border transition-colors disabled:opacity-50 ${
        bookmarked
          ? "bg-purple-500/10 border-purple-500/30 text-purple-400 hover:bg-purple-500/20"
          : "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
      }`}
    >
      {isLoading || isSaving ? (
        <LoaderCircle
          size={17}
          className="animate-spin"
        />
      ) : (
        <Bookmark
          size={17}
          fill={
            bookmarked
              ? "currentColor"
              : "none"
          }
        />
      )}

      {bookmarked ? "Bookmarked" : "Bookmark"}
    </button>
  );
}

export default BookmarkButton;