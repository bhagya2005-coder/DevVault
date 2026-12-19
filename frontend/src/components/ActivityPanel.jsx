import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
  Activity,
  CodeXml,
  Layers,
  UserPlus,
  UserMinus,
  Users,
  Pencil,
  Trash2,
  History,
  MessageSquare,
  FolderPlus,
  Globe,
  Lock,
  LoaderCircle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";

import activityService from "../services/activityService";

const activityConfig = {
  workspace_created: {
    label: "Workspace Created",
    icon: Layers,
    color: "text-indigo-400",
    background: "bg-indigo-500/10",
  },

  workspace_updated: {
    label: "Workspace Updated",
    icon: Pencil,
    color: "text-blue-400",
    background: "bg-blue-500/10",
  },

  member_invited: {
    label: "Member Invited",
    icon: UserPlus,
    color: "text-purple-400",
    background: "bg-purple-500/10",
  },

  member_joined: {
    label: "Member Joined",
    icon: UserPlus,
    color: "text-green-400",
    background: "bg-green-500/10",
  },

  member_removed: {
    label: "Member Removed",
    icon: UserMinus,
    color: "text-red-400",
    background: "bg-red-500/10",
  },

  role_changed: {
    label: "Role Changed",
    icon: Users,
    color: "text-amber-400",
    background: "bg-amber-500/10",
  },

  snippet_created: {
    label: "Snippet Created",
    icon: CodeXml,
    color: "text-green-400",
    background: "bg-green-500/10",
  },

  snippet_updated: {
    label: "Snippet Updated",
    icon: Pencil,
    color: "text-blue-400",
    background: "bg-blue-500/10",
  },

  snippet_deleted: {
    label: "Snippet Deleted",
    icon: Trash2,
    color: "text-red-400",
    background: "bg-red-500/10",
  },

  version_restored: {
    label: "Version Restored",
    icon: History,
    color: "text-amber-400",
    background: "bg-amber-500/10",
  },

  comment_added: {
    label: "Comment Added",
    icon: MessageSquare,
    color: "text-purple-400",
    background: "bg-purple-500/10",
  },

  collection_created: {
    label: "Collection Created",
    icon: FolderPlus,
    color: "text-amber-400",
    background: "bg-amber-500/10",
  },

  sharing_enabled: {
    label: "Public Sharing Enabled",
    icon: Globe,
    color: "text-green-400",
    background: "bg-green-500/10",
  },

  sharing_disabled: {
    label: "Public Sharing Disabled",
    icon: Lock,
    color: "text-orange-400",
    background: "bg-orange-500/10",
  },
};

const defaultConfig = {
  label: "Activity",
  icon: Activity,
  color: "text-slate-400",
  background: "bg-slate-700",
};

function formatDate(date) {
  if (!date) return "Unknown date";

  return new Date(date).toLocaleString();
}

function getDescription(activity) {
  const details = activity.details || {};
  const title = details.title || details.name || "";
  const username = details.username || "";

  const descriptions = {
    workspace_created: `Created workspace ${title}`,
    workspace_updated: `Updated workspace ${title}`,
    snippet_created: `Created snippet ${title}`,
    snippet_updated: `Updated snippet ${title}`,
    snippet_deleted: `Deleted snippet ${title}`,
    collection_created: `Created collection ${title}`,
    comment_added: `Added a comment ${title ? `on ${title}` : ""}`,
    member_invited: `Invited a member ${details.role ? `as ${details.role}` : ""}`,
    member_joined: `${username || "A member"} joined the workspace`,
    member_removed: `Removed ${username || "a member"}`,
    role_changed: `Changed ${username || "a member"}'s role${
      details.new_role
        ? ` to ${details.new_role}`
        : ""
    }`,
    version_restored: `Restored a version of ${
      title || "a snippet"
    }`,
    sharing_enabled: `Enabled public sharing for ${title || "a snippet"}`,
    sharing_disabled: `Disabled public sharing for ${title || "a snippet"}`,
  };

  return (
    descriptions[activity.action] ||
    activity.action_label ||
    "Recorded activity"
  ).trim();
}

function ActivityPanel({
  workspaceId,
  compact = false,
}) {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [result, setResult] = useState(null);

  const pageSize = compact ? 5 : 10;

  const requestKey = [
    workspaceId || "all",
    page,
    action,
    refreshKey,
    pageSize,
  ].join(":");

  useEffect(() => {
    const controller = new AbortController();

    async function loadActivity() {
      try {
        const params = {
          page,
          page_size: pageSize,
        };

        if (action) {
          params.action = action;
        }

        const data = workspaceId
          ? await activityService.getWorkspaceActivity(
              workspaceId,
              params,
              controller.signal
            )
          : await activityService.getRecentActivity(
              params,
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
            error: "Unable to load activity.",
          });
        }
      }
    }

    void loadActivity();

    return () => {
      controller.abort();
    };
  }, [
    workspaceId,
    page,
    pageSize,
    action,
    requestKey,
  ]);

  const isLoading =
    !result || result.key !== requestKey;

  const data = isLoading ? null : result.data;

  const activities = data?.results || [];

  const totalPages = Math.max(
    1,
    Math.ceil((data?.count || 0) / pageSize)
  );

  const error = isLoading ? "" : result.error;

  const handleRefresh = () => {
    setRefreshKey((previous) => previous + 1);
  };

  return (
    <div>
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Activity className="text-indigo-400" />

              Activity History
            </h2>

            <p className="text-sm text-slate-400 mt-2">
              Track changes and collaboration in this
              workspace.
            </p>
          </div>

          <div className="flex gap-2 flex-wrap">
            <select
              aria-label="Filter activities"
              value={action}
              onChange={(event) => {
                setAction(event.target.value);
                setPage(1);
              }}
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm"
            >
              <option value="">
                All activities
              </option>

              {Object.entries(activityConfig).map(
                ([value, config]) => (
                  <option
                    key={value}
                    value={value}
                  >
                    {config.label}
                  </option>
                )
              )}
            </select>

            <button
              onClick={handleRefresh}
              disabled={isLoading}
              aria-label="Refresh activities"
              className="flex items-center gap-2 border border-slate-700 hover:bg-slate-700 rounded-lg px-3 py-2 text-sm disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={
                  isLoading ? "animate-spin" : ""
                }
              />

              Refresh
            </button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div
          className="flex justify-center items-center gap-3 py-12 text-slate-400"
          role="status"
        >
          <LoaderCircle
            size={24}
            className="animate-spin text-indigo-400"
          />

          Loading activity...
        </div>
      ) : error ? (
        <div className="py-10 text-center">
          <AlertCircle
            size={35}
            className="mx-auto text-red-400 mb-3"
          />

          <p className="text-red-400 text-sm">
            {error}
          </p>

          <button
            onClick={handleRefresh}
            className="text-indigo-400 text-sm mt-4"
          >
            Try again
          </button>
        </div>
      ) : activities.length === 0 ? (
        <div className="py-12 text-center border border-dashed border-slate-700 rounded-xl">
          <Activity
            size={40}
            className="mx-auto text-slate-500 mb-3"
          />

          <h3 className="font-semibold">
            No activity found
          </h3>

          <p className="text-sm text-slate-400 mt-2">
            {action
              ? "No activities match this filter."
              : "New workspace activities will appear here."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {activities.map((activity) => {
            const config =
              activityConfig[activity.action] ||
              defaultConfig;

            const Icon = config.icon;

            return (
              <div
                key={activity.id}
                className={`flex items-start gap-3 ${
                  compact
                    ? "pb-4 border-b border-slate-700 last:border-b-0"
                    : "bg-slate-900/50 border border-slate-700 rounded-xl p-4"
                }`}
              >
                <div
                  className={`w-10 h-10 flex items-center justify-center shrink-0 rounded-xl ${config.background}`}
                >
                  <Icon
                    size={20}
                    className={config.color}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-sm break-words">
                    {activity.action_label ||
                      config.label}
                  </h3>

                  <p className="text-sm text-slate-400 mt-1 break-words">
                    {getDescription(activity)}
                  </p>

                  <p className="text-xs text-slate-500 mt-2">
                    By{" "}
                    {activity.username ||
                      "Deleted user"}
                  </p>

                  {compact && (
                    <Link
                      to={`/workspaces/${activity.workspace}`}
                      className="block mt-1 text-xs text-indigo-400 hover:underline break-words"
                    >
                      {activity.workspace_name}
                    </Link>
                  )}

                  <time
                    dateTime={activity.created_at}
                    className="block text-xs text-slate-500 mt-1"
                  >
                    {formatDate(activity.created_at)}
                  </time>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!compact && !isLoading && data && (
        <div className="flex flex-wrap items-center justify-between gap-3 mt-6 pt-4 border-t border-slate-700">
          <span className="text-sm text-slate-400">
            {data.count} activities — Page {page} of{" "}
            {totalPages}
          </span>

          <div className="flex gap-2">
            <button
              disabled={!data.previous}
              onClick={() =>
                setPage((previous) =>
                  Math.max(1, previous - 1)
                )
              }
              className="flex items-center gap-1 border border-slate-700 hover:bg-slate-700 rounded-lg px-3 py-2 text-sm disabled:opacity-40"
            >
              <ChevronLeft size={16} />

              Previous
            </button>

            <button
              disabled={!data.next}
              onClick={() =>
                setPage((previous) => previous + 1)
              }
              className="flex items-center gap-1 border border-slate-700 hover:bg-slate-700 rounded-lg px-3 py-2 text-sm disabled:opacity-40"
            >
              Next

              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {compact && !isLoading && !error && (
        <button
          onClick={handleRefresh}
          className="flex items-center justify-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 w-full mt-4"
        >
          <RefreshCw size={15} />

          Refresh Activity
        </button>
      )}
    </div>
  );
}

export default ActivityPanel;