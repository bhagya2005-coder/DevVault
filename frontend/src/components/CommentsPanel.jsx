import { useEffect, useState } from "react";

import {
  MessageSquare,
  Send,
  Pencil,
  Trash2,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import toast from "react-hot-toast";

import useAuthStore from "../store/authStore";

import collaborationService from "../services/collaborationService";

import { parseApiError } from "../utils/errorHandler";

function CommentsPanel({
  workspaceId,
  snippetId,
  role,
}) {
  const user = useAuthStore((state) => state.user);

  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editingContent, setEditingContent] =
    useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [busyCommentId, setBusyCommentId] =
    useState(null);

  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const canModerate = [
    "owner",
    "admin",
  ].includes(role);

  useEffect(() => {
    let cancelled = false;

    collaborationService
      .getComments(workspaceId, snippetId)
      .then((data) => {
        if (!cancelled) {
          setComments(data);
          setError("");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("Unable to load comments.");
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
  }, [workspaceId, snippetId, reloadKey]);

  const formatDate = (date) =>
    new Date(date).toLocaleString();

  const getErrorMessage = (error, fallback) => {
    const parsed = parseApiError(error);

    return (
      parsed.fieldErrors?.content ||
      parsed.generalError ||
      fallback
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedContent = content.trim();

    if (!trimmedContent || isSubmitting) {
      return;
    }

    if (trimmedContent.length > 2000) {
      toast.error("Maximum 2000 characters allowed.");
      return;
    }

    setIsSubmitting(true);

    try {
      const comment =
        await collaborationService.createComment(
          workspaceId,
          snippetId,
          {
            content: trimmedContent,
          }
        );

      setComments((prev) => [
        ...prev,
        comment,
      ]);

      setContent("");

      toast.success("Comment added!");
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Unable to add comment."
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEditing = (comment) => {
    setEditingId(comment.id);
    setEditingContent(comment.content);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingContent("");
  };

  const handleUpdate = async (commentId) => {
    const trimmedContent = editingContent.trim();

    if (!trimmedContent || busyCommentId !== null) {
      return;
    }

    setBusyCommentId(commentId);

    try {
      const updatedComment =
        await collaborationService.updateComment(
          workspaceId,
          snippetId,
          commentId,
          {
            content: trimmedContent,
          }
        );

      setComments((prev) =>
        prev.map((comment) =>
          comment.id === commentId
            ? updatedComment
            : comment
        )
      );

      cancelEditing();

      toast.success("Comment updated!");
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Unable to update comment."
        )
      );
    } finally {
      setBusyCommentId(null);
    }
  };

  const handleDelete = async (commentId) => {
    if (busyCommentId !== null) return;

    if (!window.confirm("Delete this comment?")) {
      return;
    }

    setBusyCommentId(commentId);

    try {
      await collaborationService.deleteComment(
        workspaceId,
        snippetId,
        commentId
      );

      setComments((prev) =>
        prev.filter(
          (comment) => comment.id !== commentId
        )
      );

      if (editingId === commentId) {
        cancelEditing();
      }

      toast.success("Comment deleted.");
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Unable to delete comment."
        )
      );
    } finally {
      setBusyCommentId(null);
    }
  };

  const handleRetry = () => {
    setError("");
    setIsLoading(true);
    setReloadKey((prev) => prev + 1);
  };

  return (
    <section className="border-t border-slate-700 pt-6 mt-6">
      <div className="flex items-center gap-3 mb-5">
        <div className="bg-indigo-500/10 p-2.5 rounded-lg">
          <MessageSquare
            size={21}
            className="text-indigo-400"
          />
        </div>

        <div>
          <h3 className="font-semibold text-lg">
            Discussion ({comments.length})
          </h3>

          <p className="text-xs text-slate-400 mt-1">
            Share feedback and discuss this code.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10">
          <LoaderCircle
            size={26}
            className="animate-spin text-indigo-400"
          />
        </div>
      ) : error ? (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
          <div className="flex items-center gap-2 text-red-400 text-sm">
            <AlertCircle size={18} />

            {error}
          </div>

          <button
            onClick={handleRetry}
            className="flex items-center gap-2 text-sm text-indigo-400 mt-3"
          >
            <RefreshCw size={15} />

            Try Again
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-4 mb-5">
            {comments.length === 0 && (
              <div className="text-center border border-dashed border-slate-700 rounded-xl p-8">
                <MessageSquare
                  size={32}
                  className="mx-auto text-slate-500 mb-3"
                />

                <p className="text-sm text-slate-400">
                  No comments yet.
                </p>

                <p className="text-xs text-slate-500 mt-1">
                  Be the first to start a discussion.
                </p>
              </div>
            )}

            {comments.map((comment) => {
              const isAuthor =
                user?.id === comment.author;

              const canDelete =
                isAuthor || canModerate;

              const isEditing =
                editingId === comment.id;

              const isBusy =
                busyCommentId === comment.id;

              const authorName =
                comment.author_name || "Deleted user";

              const wasEdited =
                comment.updated_at !==
                comment.created_at;

              return (
                <article
                  key={comment.id}
                  className="bg-slate-800/50 border border-slate-700 rounded-xl p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 shrink-0 flex items-center justify-center bg-indigo-500/20 text-indigo-300 rounded-full font-semibold">
                      {authorName.charAt(0).toUpperCase()}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm break-words">
                          {authorName}
                        </span>

                        {isAuthor && (
                          <span className="text-xs text-indigo-400">
                            You
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-500 mt-1">
                        {formatDate(comment.created_at)}

                        {wasEdited && " · Edited"}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      {isAuthor && !isEditing && (
                        <button
                          title="Edit comment"
                          disabled={busyCommentId !== null}
                          onClick={() =>
                            startEditing(comment)
                          }
                          className="text-slate-400 hover:text-indigo-400 disabled:opacity-50"
                        >
                          <Pencil size={16} />
                        </button>
                      )}

                      {canDelete && (
                        <button
                          title="Delete comment"
                          disabled={busyCommentId !== null}
                          onClick={() =>
                            handleDelete(comment.id)
                          }
                          className="text-red-400 hover:text-red-300 disabled:opacity-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="mt-4">
                      <textarea
                        value={editingContent}
                        maxLength={2000}
                        rows={3}
                        disabled={isBusy}
                        onChange={(event) =>
                          setEditingContent(
                            event.target.value
                          )
                        }
                        className="w-full resize-y bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm outline-none focus:border-indigo-500"
                      />

                      <div className="flex justify-end gap-2 mt-3">
                        <button
                          disabled={isBusy}
                          onClick={cancelEditing}
                          className="px-4 py-2 text-sm text-slate-400 hover:text-white"
                        >
                          Cancel
                        </button>

                        <button
                          disabled={
                            isBusy ||
                            !editingContent.trim()
                          }
                          onClick={() =>
                            handleUpdate(comment.id)
                          }
                          className="bg-indigo-600 hover:bg-indigo-700 rounded-lg px-4 py-2 text-sm disabled:opacity-50"
                        >
                          {isBusy
                            ? "Saving..."
                            : "Save Changes"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-300 whitespace-pre-wrap break-words mt-4">
                      {comment.content}
                    </p>
                  )}
                </article>
              );
            })}
          </div>

          <form onSubmit={handleSubmit}>
            <label
              htmlFor="new-comment"
              className="block text-sm font-medium mb-2"
            >
              Add a comment
            </label>

            <textarea
              id="new-comment"
              value={content}
              maxLength={2000}
              rows={4}
              disabled={isSubmitting}
              onChange={(event) =>
                setContent(event.target.value)
              }
              placeholder="Share your thoughts, suggestions or feedback..."
              className="w-full resize-y bg-slate-950 border border-slate-700 rounded-xl p-4 text-sm outline-none focus:border-indigo-500"
            />

            <div className="flex items-center justify-between gap-3 mt-3">
              <span className="text-xs text-slate-500">
                {content.length}/2000 characters
              </span>

              <button
                type="submit"
                disabled={
                  isSubmitting || !content.trim()
                }
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
              >
                {isSubmitting ? (
                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Send size={17} />
                )}

                {isSubmitting
                  ? "Posting..."
                  : "Post Comment"}
              </button>
            </div>
          </form>
        </>
      )}
    </section>
  );
}

export default CommentsPanel;