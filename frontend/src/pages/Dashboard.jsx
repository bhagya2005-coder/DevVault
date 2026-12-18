import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
  Layers,
  CodeXml,
  Folder,
  Bookmark,
  FolderPlus,
  Activity,
  Clock,
  ArrowRight,
  Plus,
  AlertCircle,
} from "lucide-react";

import useAuthStore from "../store/authStore";

import WorkspaceCard from "../components/WorkspaceCard";
import LoadingScreen from "../components/LoadingScreen";

import workspaceService from "../services/workspaceService";

function Dashboard() {
  const user = useAuthStore(
    (state) => state.user
  );

  const [stats, setStats] = useState(null);
  const [workspaces, setWorkspaces] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      try {
        const [statsData, workspaceData] =
          await Promise.all([
            workspaceService.getStats(),
            workspaceService.getAll(),
          ]);

        if (!cancelled) {
          setStats(statsData);

          setWorkspaces(
            Array.isArray(workspaceData)
              ? workspaceData
              : workspaceData.results || []
          );
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load dashboard data.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  const cards = [
    {
      title: "Workspaces",
      value: stats?.workspaces ?? "—",
      icon: Layers,
      color: "text-indigo-400",
      background: "bg-indigo-500/10",
    },
    {
      title: "Code Snippets",
      value: stats?.snippets ?? "—",
      icon: CodeXml,
      color: "text-emerald-400",
      background: "bg-emerald-500/10",
    },
    {
      title: "Collections",
      value: stats?.collections ?? "—",
      icon: Folder,
      color: "text-amber-400",
      background: "bg-amber-500/10",
    },
    {
      title: "Bookmarks",
      value: stats?.bookmarks ?? "—",
      icon: Bookmark,
      color: "text-purple-400",
      background: "bg-purple-500/10",
    },
  ];

  if (isLoading) {
    return (
      <LoadingScreen message="Loading dashboard..." />
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">

      {/* Welcome banner */}
      <div className="rounded-2xl border border-indigo-500/20 bg-gradient-to-r from-indigo-950 to-slate-800 p-8 mb-8">

        <p className="text-indigo-400 text-sm font-semibold mb-2">
          DEVELOPER WORKSPACE
        </p>

        <h1 className="text-3xl sm:text-4xl font-bold text-white">
          Welcome back, {user?.username}!
        </h1>

        <p className="text-slate-400 mt-3">
          Organize, discover and collaborate on
          reusable developer knowledge.
        </p>

        <Link
          to="/workspaces"
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-5 py-3 rounded-lg font-semibold text-white mt-6"
        >
          <Plus size={19} />
          Manage Workspaces
        </Link>

      </div>

      {error && (
        <div className="flex items-center gap-3 mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400">

          <AlertCircle size={20} />

          {error}

          <button
            onClick={() => window.location.reload()}
            className="ml-auto underline"
          >
            Retry
          </button>

        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">

        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="bg-slate-800 border border-slate-700 rounded-xl p-5"
            >

              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${card.background}`}>

                <Icon
                  size={24}
                  className={card.color}
                />

              </div>

              <h2 className="text-3xl font-bold text-white">
                {card.value}
              </h2>

              <p className="text-slate-400 text-sm mt-2">
                {card.title}
              </p>

            </div>
          );
        })}

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        <section className="lg:col-span-2">

          <div className="flex items-center justify-between gap-3 mb-5">

            <h2 className="flex items-center gap-2 text-xl font-semibold">

              <Layers
                size={22}
                className="text-indigo-400"
              />

              Recent Workspaces

            </h2>

            <Link
              to="/workspaces"
              className="flex items-center gap-2 text-sm text-indigo-400"
            >
              View All
              <ArrowRight size={17} />
            </Link>

          </div>

          {workspaces.length === 0 ? (
            <div className="bg-slate-800 border border-dashed border-slate-600 rounded-xl py-16 px-5 text-center">

              <FolderPlus
                size={48}
                className="mx-auto text-indigo-400 mb-4"
              />

              <h3 className="text-lg font-semibold">
                {error
                  ? "Workspaces unavailable"
                  : "No workspaces yet"}
              </h3>

              {!error && (
                <Link
                  to="/workspaces"
                  className="inline-block mt-5 text-indigo-400"
                >
                  Create your first workspace
                </Link>
              )}

            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {workspaces.slice(0, 4).map((workspace) => (
                <WorkspaceCard
                  key={workspace.id}
                  workspace={workspace}
                />
              ))}

            </div>
          )}

        </section>

        <section className="bg-slate-800 border border-slate-700 rounded-xl p-6 self-start">

          <h2 className="flex items-center gap-2 text-xl font-semibold mb-6">

            <Activity
              size={22}
              className="text-emerald-400"
            />

            Recent Activity

          </h2>

          <div className="py-10 text-center">

            <Clock
              size={36}
              className="mx-auto text-slate-500 mb-4"
            />

            <p className="text-sm text-slate-400">
              Activity feed coming soon.
            </p>

          </div>

        </section>

      </div>

    </div>
  );
}

export default Dashboard;