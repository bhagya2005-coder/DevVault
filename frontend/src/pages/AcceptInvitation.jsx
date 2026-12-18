import { useEffect, useState } from "react";

import {
  Link,
  useParams,
  useNavigate,
} from "react-router-dom";

import {
  Users,
  AlertCircle,
  LoaderCircle,
  CheckCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import useAuthStore, {
  selectIsAuthenticated,
} from "../store/authStore";

import teamService from "../services/teamService";

import { parseApiError } from "../utils/errorHandler";

function AcceptInvitation() {
  const { token } = useParams();

  const navigate = useNavigate();

  const isAuthenticated = useAuthStore(
    selectIsAuthenticated
  );

  const user = useAuthStore(
    (state) => state.user
  );

  const [invitation, setInvitation] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAccepting, setIsAccepting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    if (!isAuthenticated) {
      setInvitation(null);
      setIsLoading(false);
      return;
    }

    const loadInvitation = async () => {
      setIsLoading(true);
      setError("");
      setInvitation(null);

      try {
        const data = await teamService.getInvitation(token);

        if (!cancelled) {
          setInvitation(data);
        }
      } catch {
        if (!cancelled) {
          setError(
            "Invitation not found or it belongs to a different email address."
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadInvitation();

    return () => {
      cancelled = true;
    };
  }, [token, isAuthenticated, user?.id]);

  const handleAccept = async () => {
    if (isAccepting) return;

    setIsAccepting(true);
    setError("");

    try {
      const result =
        await teamService.acceptInvitation(token);

      toast.success("You have joined the workspace!");

      navigate(
        `/workspaces/${result.workspace_id}`,
        { replace: true }
      );
    } catch (error) {
      setError(
        parseApiError(error).generalError ||
        "Unable to accept invitation."
      );
    } finally {
      setIsAccepting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-5">

      <div className="w-full max-w-md bg-slate-800 border border-slate-700 rounded-2xl p-8 text-center">

        <Users
          size={48}
          className="mx-auto text-indigo-400 mb-5"
        />

        <h1 className="text-2xl font-bold">
          Workspace Invitation
        </h1>

        {!isAuthenticated ? (
          <>

            <p className="text-slate-400 mt-4 mb-6">
              Sign in using the email address that received
              this invitation, then reopen this invitation link.
            </p>

            <Link
              to="/login"
              className="block bg-indigo-600 hover:bg-indigo-700 rounded-lg py-3 font-semibold"
            >
              Sign In
            </Link>

            <Link
              to="/register"
              className="block mt-4 text-indigo-400 text-sm"
            >
              Create an Account
            </Link>

          </>
        ) : isLoading ? (
          <LoaderCircle
            size={30}
            className="animate-spin mx-auto mt-6 text-indigo-400"
          />
        ) : (
          <>

            {error && (
              <div className="flex gap-2 text-left mt-5 bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-sm text-red-400">

                <AlertCircle
                  size={20}
                  className="shrink-0"
                />

                {error}

              </div>
            )}

            {invitation && (
              <>

                <p className="text-slate-400 mt-5">
                  You have been invited to join
                </p>

                <h2 className="text-2xl font-bold text-indigo-400 mt-2">
                  {invitation.workspace_name}
                </h2>

                <p className="text-sm text-slate-400 mt-3">
                  Invited by {invitation.invited_by_name}
                </p>

                <span className="inline-block capitalize bg-indigo-500/10 text-indigo-400 rounded-full px-4 py-1 mt-4">
                  {invitation.role}
                </span>

                {invitation.status === "pending" ? (
                  <button
                    onClick={handleAccept}
                    disabled={isAccepting}
                    className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg py-3 font-semibold mt-7 disabled:opacity-50"
                  >

                    {isAccepting ? (
                      <LoaderCircle
                        size={18}
                        className="animate-spin"
                      />
                    ) : (
                      <CheckCircle size={18} />
                    )}

                    {isAccepting
                      ? "Joining..."
                      : "Accept Invitation"}

                  </button>
                ) : (
                  <p className="text-amber-400 capitalize mt-6">
                    Invitation status: {invitation.status}
                  </p>
                )}

              </>
            )}

            <Link
              to="/dashboard"
              className="block mt-5 text-sm text-slate-400 hover:text-white"
            >
              Back to Dashboard
            </Link>

          </>
        )}

      </div>

    </div>
  );
}

export default AcceptInvitation;