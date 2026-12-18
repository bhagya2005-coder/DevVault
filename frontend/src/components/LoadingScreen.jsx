import { CodeXml, LoaderCircle } from "lucide-react";

function LoadingScreen({
  message = "Loading DevVault...",
}) {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center gap-5">

      <div className="flex items-center gap-2 text-indigo-400">
        <CodeXml size={36} />

        <h1 className="text-3xl font-bold">
          DevVault
        </h1>
      </div>

      <LoaderCircle
        size={32}
        className="animate-spin text-indigo-400"
      />

      <p className="text-sm text-slate-400">
        {message}
      </p>

    </div>
  );
}

export default LoadingScreen;