import { Link } from "react-router-dom";

import {
  CodeXml,
  ArrowRight,
  Layers,
  History,
  Search,
  Users,
  ShieldCheck,
  Bookmark,
} from "lucide-react";

import useAuthStore, {
  selectIsAuthenticated,
} from "../store/authStore";

const features = [
  {
    icon: CodeXml,
    title: "Code Snippets",
    description:
      "Organize reusable code in a centralized developer knowledge library.",
  },
  {
    icon: Layers,
    title: "Team Workspaces",
    description:
      "Create dedicated spaces for projects, teams and shared knowledge.",
  },
  {
    icon: History,
    title: "Version History",
    description:
      "Track code changes and restore previous snippet versions.",
  },
  {
    icon: Search,
    title: "Smart Organization",
    description:
      "Find useful code through collections, tags and search.",
  },
  {
    icon: Users,
    title: "Collaboration",
    description:
      "Share knowledge and collaborate with your development team.",
  },
  {
    icon: ShieldCheck,
    title: "Role-Based Access",
    description:
      "Manage workspace permissions with dedicated member roles.",
  },
];

function Home() {
  const isAuthenticated = useAuthStore(
    selectIsAuthenticated
  );

  return (
    <div className="max-w-7xl mx-auto px-6">

      {/* Hero */}
      <section className="py-20 sm:py-28 text-center">

        <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-4 py-2 text-indigo-400 text-sm mb-8">

          <Bookmark size={15} />

          Developer Knowledge Management

        </div>

        <h1 className="text-5xl sm:text-7xl font-bold tracking-tight text-white">

          Your code.

          <span className="block text-indigo-400 mt-2">
            Your team's knowledge.
          </span>

        </h1>

        <p className="max-w-2xl mx-auto text-slate-400 text-lg leading-relaxed mt-7">

          DevVault brings reusable code snippets,
          developer knowledge and team collaboration
          into one organized platform.

        </p>

        <div className="flex flex-wrap justify-center gap-4 mt-9">

          <Link
            to={isAuthenticated ? "/dashboard" : "/register"}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-lg font-semibold text-white transition-colors"
          >

            {isAuthenticated
              ? "Open Dashboard"
              : "Get Started"}

            <ArrowRight size={19} />

          </Link>

          {!isAuthenticated && (
            <Link
              to="/login"
              className="px-6 py-3 border border-slate-600 hover:bg-slate-800 rounded-lg font-semibold transition-colors"
            >
              Sign In
            </Link>
          )}

        </div>

      </section>

      {/* Features */}
      <section className="pb-20">

        <div className="text-center mb-10">

          <h2 className="text-3xl font-bold">
            Built for developer productivity
          </h2>

          <p className="text-slate-400 mt-3">
            Everything your team needs to organize
            and reuse knowledge.
          </p>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="bg-slate-800 border border-slate-700 rounded-xl p-6 hover:border-indigo-500/50 transition-colors"
              >

                <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-indigo-500/10 mb-5">

                  <Icon
                    size={25}
                    className="text-indigo-400"
                  />

                </div>

                <h3 className="text-xl font-semibold mb-3">
                  {feature.title}
                </h3>

                <p className="text-sm leading-relaxed text-slate-400">
                  {feature.description}
                </p>

              </div>
            );
          })}

        </div>

      </section>

      <footer className="border-t border-slate-700 py-6 text-center text-sm text-slate-500">

        DevVault — Built for developers, designed for teams.

      </footer>

    </div>
  );
}

export default Home;