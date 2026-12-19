import { useEffect, useState } from "react";

import {
  X,
  Globe,
  Lock,
  Link2,
  Copy,
  ExternalLink,
  LoaderCircle,
  AlertTriangle,
} from "lucide-react";

import toast from "react-hot-toast";

import sharingService from "../services/sharingService";

function ShareSnippetModal({
  snippet,
  onClose,
}) {
  const [sharing, setSharing] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const workspaceId = snippet.workspace;
  const snippetId = snippet.id;

  useEffect(() => {
    let cancelled = false;

    async function loadSharing() {
      try {
        const data =
          await sharingService.getSharingStatus(
            workspaceId,
            snippetId
          );

        if (!cancelled) {
          setSharing(data);
        }
      } catch {
        if (!cancelled) {
          setError(
            "Unable to load sharing settings."
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadSharing();

    return () => {
      cancelled = true;
    };
  }, [workspaceId, snippetId]);

  const shareUrl =
    sharing?.is_public && sharing?.share_token
      ? `${window.location.origin}/share/${sharing.share_token}`
      : "";

  const handleEnable = async () => {
    setIsSaving(true);

    try {
      const data =
        await sharingService.enableSharing(
          workspaceId,
          snippetId
        );

      setSharing(data);

      toast.success("Public sharing enabled!");
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Unable to enable sharing."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDisable = async () => {
    const confirmed = window.confirm(
      "Disable public sharing? The existing link will stop working."
    );

    if (!confirmed) return;

    setIsSaving(true);

    try {
      const data =
        await sharingService.disableSharing(
          workspaceId,
          snippetId
        );

      setSharing(data);

      toast.success("Public sharing disabled.");
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Unable to disable sharing."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);

      toast.success("Share link copied!");
    } catch {
      toast.error("Unable to copy link.");
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sharing-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl"
      >
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-500/10 p-3 rounded-xl">
              <Link2
                size={24}
                className="text-indigo-400"
              />
            </div>

            <div>
              <h2
                id="sharing-title"
                className="text-xl font-bold"
              >
                Share Snippet
              </h2>

              <p className="text-sm text-slate-400 mt-1 break-words">
                {snippet.title}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close sharing settings"
            className="text-slate-400 hover:text-white"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          {isLoading ? (
            <div className="flex justify-center items-center gap-3 py-10 text-slate-400">
              <LoaderCircle
                size={24}
                className="animate-spin"
              />

              Loading sharing settings...
            </div>
          ) : error ? (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-400 text-sm">
              {error}
            </div>
          ) : (
            <>
              <div
                className={`rounded-xl border p-4 ${
                  sharing?.is_public
                    ? "bg-green-500/10 border-green-500/20"
                    : "bg-slate-800 border-slate-700"
                }`}
              >
                <div className="flex items-center gap-3">
                  {sharing?.is_public ? (
                    <Globe className="text-green-400" />
                  ) : (
                    <Lock className="text-slate-400" />
                  )}

                  <div>
                    <h3 className="font-semibold">
                      {sharing?.is_public
                        ? "Public snippet"
                        : "Private snippet"}
                    </h3>

                    <p className="text-sm text-slate-400 mt-1">
                      {sharing?.is_public
                        ? "Anyone with the link can view this snippet."
                        : "Only authorized workspace members can access this snippet."}
                    </p>
                  </div>
                </div>
              </div>

              {sharing?.is_public ? (
                <div className="mt-6 space-y-4">
                  <label
                    htmlFor="share-url"
                    className="text-sm font-medium"
                  >
                    Shareable link
                  </label>

                  <div className="flex gap-2">
                    <input
                      id="share-url"
                      type="text"
                      value={shareUrl}
                      readOnly
                      onFocus={(event) =>
                        event.target.select()
                      }
                      className="w-full min-w-0 bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-slate-300 outline-none"
                    />

                    <button
                      onClick={handleCopy}
                      aria-label="Copy share link"
                      className="bg-indigo-600 hover:bg-indigo-700 rounded-lg px-4"
                    >
                      <Copy size={19} />
                    </button>
                  </div>

                  <a
                    href={shareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full border border-slate-700 hover:bg-slate-800 rounded-lg py-3 text-sm"
                  >
                    <ExternalLink size={17} />

                    Open Public Page
                  </a>

                  <button
                    onClick={handleDisable}
                    disabled={isSaving}
                    className="flex justify-center items-center gap-2 w-full bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg py-3 font-semibold disabled:opacity-50"
                  >
                    {isSaving ? (
                      <LoaderCircle
                        size={18}
                        className="animate-spin"
                      />
                    ) : (
                      <Lock size={18} />
                    )}

                    Disable Public Sharing
                  </button>
                </div>
              ) : (
                <div className="mt-6">
                  <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-amber-300 mb-5">
                    <AlertTriangle
                      size={21}
                      className="shrink-0"
                    />

                    <p className="text-sm">
                      Make sure this snippet does not
                      contain passwords, API keys,
                      access tokens, or confidential
                      source code before sharing it.
                    </p>
                  </div>

                  <button
                    onClick={handleEnable}
                    disabled={isSaving}
                    className="flex items-center justify-center gap-2 w-full bg-indigo-600 hover:bg-indigo-700 rounded-lg py-3 font-semibold disabled:opacity-50"
                  >
                    {isSaving ? (
                      <LoaderCircle
                        size={18}
                        className="animate-spin"
                      />
                    ) : (
                      <Globe size={18} />
                    )}

                    Enable Public Sharing
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex justify-end border-t border-slate-700 p-5">
          <button
            onClick={onClose}
            className="px-5 py-2.5 border border-slate-700 hover:bg-slate-800 rounded-lg text-sm"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export default ShareSnippetModal;