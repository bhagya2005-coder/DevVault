import {
  useEffect,
  useState,
  lazy,
  Suspense,
} from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

import {
  CodeXml,
  Globe,
  Copy,
  Calendar,
  LoaderCircle,
  AlertCircle,
  ArrowLeft,
  Lock,
} from "lucide-react";

import toast from "react-hot-toast";

import sharingService from "../services/sharingService";

import { getLanguage } from "../constants/languages";

const CodeEditor = lazy(
  () => import("../components/CodeEditor")
);

function PublicSnippet() {
  const { token } = useParams();

  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSnippet() {
      try {
        const data =
          await sharingService.getPublicSnippet(
            token,
            controller.signal
          );

        if (!controller.signal.aborted) {
          setResult({
            token,
            snippet: data,
            error: "",
          });
        }
      } catch (error) {
        if (controller.signal.aborted) return;

        setResult({
          token,
          snippet: null,
          error:
            error.response?.status === 404
              ? "This snippet is private, deleted, or its share link has been revoked."
              : "Unable to load this snippet. Please try again.",
        });
      }
    }

    void loadSnippet();

    return () => {
      controller.abort();
    };
  }, [token]);

  const isLoading =
    !result || result.token !== token;

  const snippet = !isLoading
    ? result.snippet
    : null;

  const error = !isLoading
    ? result.error
    : "";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        snippet.code
      );

      toast.success("Code copied!");
    } catch {
      toast.error("Unable to copy code.");
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(
        window.location.href
      );

      toast.success("Share link copied!");
    } catch {
      toast.error("Unable to copy link.");
    }
  };

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleString()
      : "Unknown";

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center gap-3 text-slate-400">
        <LoaderCircle
          size={30}
          className="animate-spin text-indigo-400"
        />

        Loading shared snippet...
      </div>
    );
  }

  if (error || !snippet) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-lg w-full rounded-2xl bg-slate-900 border border-slate-700 p-10 text-center">
          <AlertCircle
            size={52}
            className="mx-auto text-amber-400 mb-5"
          />

          <h1 className="text-2xl font-bold mb-3">
            Snippet unavailable
          </h1>

          <p className="text-slate-400 mb-8">
            {error}
          </p>

          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg px-5 py-3"
          >
            <ArrowLeft size={18} />

            Back to DevVault
          </Link>
        </div>
      </div>
    );
  }

  const language = getLanguage(snippet.language);

  return (
    <div className="min-h-screen bg-slate-950">
      <header className="border-b border-slate-800 bg-slate-900">
        <div className="max-w-6xl mx-auto flex justify-between items-center gap-4 p-5">
          <Link
            to="/"
            className="flex items-center gap-2 text-xl font-bold"
          >
            <CodeXml className="text-indigo-400" />

            DevVault
          </Link>

          <Link
            to="/register"
            className="bg-indigo-600 hover:bg-indigo-700 rounded-lg px-4 py-2 text-sm font-semibold"
          >
            Get Started
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 py-10">
        <div className="mb-7">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 mb-4 text-sm text-green-400 rounded-full border border-green-500/20 bg-green-500/10">
            <Globe size={15} />

            Public Snippet
          </div>

          <h1 className="text-3xl md:text-4xl font-bold break-words">
            {snippet.title}
          </h1>

          <p className="mt-4 text-slate-400 whitespace-pre-wrap break-words">
            {snippet.description ||
              "No description provided."}
          </p>

          <div className="mt-5 flex items-center flex-wrap gap-5 text-sm text-slate-400">
            <span
              style={{
                color: language.color,
              }}
            >
              {language.label}
            </span>

            <span className="flex items-center gap-2">
              <Calendar size={16} />

              {formatDate(snippet.created_at)}
            </span>

            <span className="flex items-center gap-2">
              <Lock size={16} />

              Read only
            </span>
          </div>
        </div>

        <div className="bg-slate-900 rounded-2xl border border-slate-700 overflow-hidden">
          <div className="flex justify-between items-center flex-wrap gap-3 px-5 py-4 border-b border-slate-700">
            <h2 className="font-semibold flex items-center gap-2">
              <CodeXml size={19} />

              Source Code
            </h2>

            <div className="flex gap-2">
              <button
                onClick={handleCopyLink}
                className="text-sm border border-slate-700 hover:bg-slate-800 rounded-lg px-4 py-2"
              >
                Copy Link
              </button>

              <button
                onClick={handleCopy}
                className="flex items-center gap-2 text-sm bg-indigo-600 hover:bg-indigo-700 rounded-lg px-4 py-2"
              >
                <Copy size={16} />

                Copy Code
              </button>
            </div>
          </div>

          <Suspense
            fallback={
              <div className="h-[500px] flex justify-center items-center gap-3 text-slate-400">
                <LoaderCircle
                  size={25}
                  className="animate-spin"
                />

                Loading editor...
              </div>
            }
          >
            <CodeEditor
              value={snippet.code}
              language={snippet.language}
              readOnly={true}
              height="500px"
            />
          </Suspense>
        </div>

        <p className="text-xs text-slate-500 mt-4">
          Last updated:{" "}
          {formatDate(snippet.updated_at)}
        </p>

        <div className="mt-12 text-center rounded-2xl border border-slate-800 bg-slate-900 p-8">
          <h2 className="text-2xl font-bold">
            Your code. Organized.
          </h2>

          <p className="mt-3 text-slate-400">
            Save, organize, version and collaborate
            on code snippets with DevVault.
          </p>

          <Link
            to="/register"
            className="inline-block mt-6 bg-indigo-600 hover:bg-indigo-700 rounded-lg px-6 py-3 font-semibold"
          >
            Create Free Account
          </Link>
        </div>
      </main>

      <footer className="border-t border-slate-800 p-6 text-center text-sm text-slate-500">
        Shared with DevVault
      </footer>
    </div>
  );
}

export default PublicSnippet;