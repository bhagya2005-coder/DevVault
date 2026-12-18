import {
  Layers,
  CodeXml,
  Folder,
  Bookmark,
  FolderPlus,
  Activity,
  Clock,
  UserCircle,
  ArrowRight,
} from "lucide-react";

import { Link } from "react-router-dom";
import useAuthStore from "../store/authStore";

const stats = [
  {
    title: "Workspaces",
    value: "—",
    icon: Layers,
    color: "text-indigo-400",
    background: "bg-indigo-500/10",
  },
  {
    title: "Code Snippets",
    value: "—",
    icon: CodeXml,
    color: "text-emerald-400",
    background: "bg-emerald-500/10",
  },
  {
    title: "Collections",
    value: "—",
    icon: Folder,
    color: "text-amber-400",
    background: "bg-amber-500/10",
  },
  {
    title: "Bookmarks",
    value: "—",
    icon: Bookmark,
    color: "text-purple-400",
    background: "bg-purple-500/10",
  },
];

function Dashboard() {
  const user = useAuthStore(
    (state) => state.user
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">

      {/* Welcome section */}
      <div className="rounded-2xl border border-indigo-500/20 bg-gradient-to-r from-indigo-950 to-slate-800 p-8 mb-8">

        <p className="text-indigo-400 text-sm font-semibold mb-2">
          DEVELOPER WORKSPACE
        </p>

        <h1 className="text-3xl sm:text-4xl font-bold text-white">
          Welcome back, {user?.username}!
        </h1>

        <p className="text-slate-400 mt-3">
          Organize, discover and collaborate on reusable
          developer knowledge.
        </p>

      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-slate-800 border border-slate-700 rounded-xl p-5 hover:border-indigo-500/40 transition-colors"
            >

              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${stat.background}`}>
                <Icon
                  size={24}
                  className={stat.color}
                />
              </div>

              <h2 className="text-3xl font-bold text-white">
                {stat.value}
              </h2>

              <p className="text-slate-400 text-sm mt-2">
                {stat.title}
              </p>

            </div>
          );
        })}

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Workspace section */}
        <section className="lg:col-span-2 bg-slate-800 border border-slate-700 rounded-xl p-6">

          <div className="flex items-center gap-3 mb-6">
            <Layers
              size={22}
              className="text-indigo-400"
            />

            <h2 className="text-xl font-semibold">
              Your Workspaces
            </h2>
          </div>

          <div className="border border-dashed border-slate-600 rounded-xl py-16 px-4 text-center">

            <FolderPlus
              size={48}
              className="mx-auto text-indigo-400 mb-4"
            />

            <h3 className="text-lg font-semibold">
              Workspace Management
            </h3>

            <p className="text-slate-400 text-sm mt-2">
              Workspace management will be available
              after the next implementation batch.
            </p>

          </div>

        </section>

        {/* Activity section */}
        <section className="bg-slate-800 border border-slate-700 rounded-xl p-6">

          <div className="flex items-center gap-3 mb-6">
            <Activity
              size={22}
              className="text-emerald-400"
            />

            <h2 className="text-xl font-semibold">
              Recent Activity
            </h2>
          </div>

          <div className="py-10 text-center">

            <Clock
              size={36}
              className="mx-auto text-slate-500 mb-4"
            />

            <p className="text-sm text-slate-400">
              Activity tracking coming soon.
            </p>

          </div>

        </section>

      </div>

      {/* Profile shortcut */}
      <Link
        to="/profile"
        className="mt-6 flex items-center gap-4 bg-slate-800 border border-slate-700 rounded-xl p-5 hover:border-indigo-500 transition-colors"
      >

        <div className="bg-indigo-500/10 rounded-xl p-3">
          <UserCircle
            size={26}
            className="text-indigo-400"
          />
        </div>

        <div className="flex-1">

          <h3 className="font-semibold">
            Manage your profile
          </h3>

          <p className="text-sm text-slate-400 mt-1">
            Update your bio and GitHub profile.
          </p>

        </div>

        <ArrowRight
          size={20}
          className="text-slate-400"
        />

      </Link>

    </div>
  );
}

export default Dashboard;