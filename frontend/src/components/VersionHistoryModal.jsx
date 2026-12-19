import {
  useEffect,
  useState,
  lazy,
  Suspense,
} from "react";

import {
  X,
  History,
  User,
  Calendar,
  RotateCcw,
  GitCompare,
  CodeXml,
  LoaderCircle,
  AlertCircle,
  Copy,
  Check,
} from "lucide-react";

import toast from "react-hot-toast";

import versionService from "../services/versionService";
import snippetService from "../services/snippetService";

import { getLanguage } from "../constants/languages";
import { parseApiError } from "../utils/errorHandler";

const CodeEditor = lazy(() => import("./CodeEditor"));

const CodeDiffEditor = lazy(
  () => import("./CodeDiffEditor")
);

function EditorLoading() {
  return (
    <div className="flex h-[420px] items-center justify-center gap-3 bg-slate-800 rounded-xl text-slate-400">
      <LoaderCircle
        size={22}
        className="animate-spin"
      />
      Loading editor...
    </div>
  );
}

function VersionHistoryModal({
  workspaceId,
  snippet,
  role,
  onClose,
  onRestored,
}) {
  const [versions, setVersions] = useState([]);
  const [currentSnippet, setCurrentSnippet] =
    useState(snippet);

  const [selectedVersion, setSelectedVersion] =
    useState(null);

  const [mode, setMode] = useState("view");

  const [isLoading, setIsLoading] = useState(true);
  const [isRestoring, setIsRestoring] = useState(false);

  const [error, setError] = useState("");
  const [changeMessage, setChangeMessage] = useState("");

  const canRestore = [
    "owner",
    "admin",
    "editor",
  ].includes(role);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      versionService.getAll(
        workspaceId,
        snippet.id
      ),

      snippetService.getById(
        workspaceId,
        snippet.id
      ),
    ])
      .then(([versionData, snippetData]) => {
        if (!cancelled) {
          setVersions(versionData);
          setCurrentSnippet(snippetData);

          setSelectedVersion(
            versionData[0] || null
          );
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(
            "Unable to load version history."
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
  }, [workspaceId, snippet.id]);

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleString()
      : "Unknown";

  const isCurrentVersion =
    selectedVersion?.version_number ===
    currentSnippet.version_number;

  const matchesCurrentCode =
    selectedVersion?.code === currentSnippet.code &&
    selectedVersion?.language === currentSnippet.language;

  const handleSelectVersion = (version) => {
    if (isRestoring) return;

    setSelectedVersion(version);
    setChangeMessage("");
    setError("");
  };

  const handleCopy = async () => {
    if (!selectedVersion) return;

    try {
      await navigator.clipboard.writeText(
        selectedVersion.code
      );

      toast.success("Version code copied!");
    } catch {
      toast.error("Unable to copy code.");
    }
  };

  const handleRestore = async () => {
    if (
      !selectedVersion ||
      isCurrentVersion ||
      matchesCurrentCode ||
      !canRestore ||
      isRestoring
    ) {
      return;
    }

    const confirmed = window.confirm(
      `Restore version ${selectedVersion.version_number}? ` +
      "A new version will be created and all previous versions will be preserved."
    );

    if (!confirmed) return;

    setIsRestoring(true);
    setError("");

    try {
      const result = await versionService.restore(
        workspaceId,
        snippet.id,
        selectedVersion.version_number,
        {
          change_message: changeMessage.trim(),
        }
      );

      setCurrentSnippet(result.snippet);

      setVersions((prev) => [
        result.version,
        ...prev,
      ]);

      setSelectedVersion(result.version);
      setChangeMessage("");
      setMode("view");

      onRestored?.(result.snippet);

      toast.success(result.message);
    } catch (error) {
      const parsed = parseApiError(error);

      setError(
        parsed.fieldErrors?.change_message ||
        parsed.generalError ||
        "Unable to restore version."
      );
    } finally {
      setIsRestoring(false);
    }
  };

  const language = selectedVersion
    ? getLanguage(selectedVersion.language)
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="version-history-title"
        className="w-full max-w-7xl max-h-[94vh] overflow-y-auto bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-700 p-6">
          <div className="flex items-start gap-3">
            <div className="bg-indigo-500/10 rounded-xl p-3">
              <History
                size={25}
                className="text-indigo-400"
              />
            </div>

            <div>
              <h2
                id="version-history-title"
                className="text-xl font-bold"
              >
                Version History
              </h2>

              <p className="text-sm text-slate-400 mt-1 break-words">
                {currentSnippet.title}
              </p>
            </div>
          </div>

          <button
            aria-label="Close history"
            disabled={isRestoring}
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X size={23} />
          </button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-24">
            <LoaderCircle
              size={32}
              className="animate-spin text-indigo-400"
            />
          </div>
        ) : (
          <div className="p-6">
            {error && (
              <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-4 mb-5 text-sm">
                <AlertCircle
                  size={20}
                  className="shrink-0"
                />
                {error}
              </div>
            )}

            {versions.length === 0 ? (
              <div className="text-center py-16">
                <History
                  size={45}
                  className="mx-auto text-indigo-400 mb-4"
                />

                <p className="text-slate-400">
                  No versions available.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-5">
                <aside className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
                  <h3 className="font-semibold mb-4">
                    All Versions ({versions.length})
                  </h3>

                  <div className="space-y-3 max-h-[650px] overflow-y-auto">
                    {versions.map((version) => {
                      const selected =
                        selectedVersion?.id === version.id;

                      const current =
                        version.version_number ===
                        currentSnippet.version_number;

                      return (
                        <button
                          key={version.id}
                          disabled={isRestoring}
                          aria-pressed={selected}
                          onClick={() =>
                            handleSelectVersion(version)
                          }
                          className={`w-full text-left border rounded-xl p-3 transition-colors ${
                            selected
                              ? "bg-indigo-500/10 border-indigo-500"
                              : "bg-slate-900 border-slate-700 hover:border-indigo-500/50"
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-sm">
                              Version {version.version_number}
                            </span>

                            {current && (
                              <span className="flex items-center gap-1 bg-emerald-500/10 text-emerald-400 rounded-full px-2 py-1 text-xs">
                                <Check size={12} />
                                Current
                              </span>
                            )}
                          </div>

                          <p className="text-sm text-slate-300 mt-2 break-words">
                            {version.change_message ||
                              "No change message"}
                          </p>

                          <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-3">
                            <User size={13} />

                            {version.changed_by_name ||
                              "Unknown user"}
                          </div>

                          <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-2">
                            <Calendar size={13} />

                            {formatDate(version.created_at)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </aside>

                {selectedVersion && (
                  <section className="min-w-0 space-y-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-semibold">
                          Version {selectedVersion.version_number}
                        </h3>

                        <p className="text-sm text-slate-400 mt-2 break-words">
                          {selectedVersion.change_message ||
                            "No change message"}
                        </p>

                        <span
                          className="inline-block text-xs mt-2"
                          style={{
                            color: language?.color,
                          }}
                        >
                          {language?.label}
                        </span>
                      </div>

                      <button
                        onClick={handleCopy}
                        className="flex items-center gap-2 border border-slate-700 bg-slate-800 hover:bg-slate-700 rounded-lg px-3 py-2 text-sm"
                      >
                        <Copy size={16} />
                        Copy Code
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setMode("view")}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm ${
                          mode === "view"
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        <CodeXml size={17} />
                        View Code
                      </button>

                      <button
                        onClick={() => setMode("compare")}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm ${
                          mode === "compare"
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        <GitCompare size={17} />
                        Compare with Current
                      </button>
                    </div>

                    {mode === "compare" && (
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="bg-red-500/10 border border-red-500/20 text-red-300 rounded-lg p-3">
                          Original: Version{" "}
                          {selectedVersion.version_number}
                        </div>

                        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 rounded-lg p-3">
                          Current: Version{" "}
                          {currentSnippet.version_number}
                        </div>
                      </div>
                    )}

                    <Suspense fallback={<EditorLoading />}>
                      {mode === "view" ? (
                        <CodeEditor
                          key={selectedVersion.id}
                          value={selectedVersion.code}
                          language={selectedVersion.language}
                          readOnly={true}
                          height="420px"
                        />
                      ) : (
                        <CodeDiffEditor
                          key={selectedVersion.id}
                          original={selectedVersion.code}
                          modified={currentSnippet.code}
                          originalLanguage={
                            selectedVersion.language
                          }
                          modifiedLanguage={
                            currentSnippet.language
                          }
                          height="420px"
                        />
                      )}
                    </Suspense>

                    {canRestore &&
                      !isCurrentVersion &&
                      !matchesCurrentCode && (
                        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
                          <h4 className="font-semibold mb-2">
                            Restore this version
                          </h4>

                          <p className="text-xs text-slate-400 mb-4">
                            Restoration creates a new version.
                            Existing version history will not
                            be deleted.
                          </p>

                          <label
                            htmlFor="restore-message"
                            className="block text-sm text-slate-300 mb-2"
                          >
                            Change message (optional)
                          </label>

                          <input
                            id="restore-message"
                            value={changeMessage}
                            maxLength={255}
                            disabled={isRestoring}
                            onChange={(e) =>
                              setChangeMessage(e.target.value)
                            }
                            placeholder={`Restored from version ${selectedVersion.version_number}`}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-3 text-sm outline-none focus:border-indigo-500"
                          />

                          <button
                            onClick={handleRestore}
                            disabled={isRestoring}
                            className="flex items-center gap-2 mt-4 bg-indigo-600 hover:bg-indigo-700 rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
                          >
                            {isRestoring ? (
                              <LoaderCircle
                                size={18}
                                className="animate-spin"
                              />
                            ) : (
                              <RotateCcw size={18} />
                            )}

                            {isRestoring
                              ? "Restoring..."
                              : `Restore Version ${selectedVersion.version_number}`}
                          </button>
                        </div>
                      )}

                    {matchesCurrentCode && (
                      <div className="flex items-center gap-2 text-sm text-emerald-400">
                        <Check size={17} />
                        This version matches the current code.
                      </div>
                    )}

                    {!canRestore && (
                      <p className="text-xs text-slate-500">
                        You have read-only access to version
                        history.
                      </p>
                    )}
                  </section>
                )}
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end border-t border-slate-700 p-5">
          <button
            disabled={isRestoring}
            onClick={onClose}
            className="border border-slate-700 hover:bg-slate-800 rounded-lg px-5 py-2.5"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default VersionHistoryModal;