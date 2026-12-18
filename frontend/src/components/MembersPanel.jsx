import { useEffect, useState } from "react";

import {
  Users,
  UserPlus,
  Trash2,
  Copy,
  Mail,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import toast from "react-hot-toast";

import InviteModal from "./InviteModal";

import teamService from "../services/teamService";
import useAuthStore from "../store/authStore";

import { parseApiError } from "../utils/errorHandler";

const roleStyles = {
  owner: "bg-purple-500/10 text-purple-400",
  admin: "bg-indigo-500/10 text-indigo-400",
  editor: "bg-emerald-500/10 text-emerald-400",
  viewer: "bg-slate-700 text-slate-300",
};

function MembersPanel({ workspace, onMemberCountChange }) {
  const user = useAuthStore((state) => state.user);

  const [members, setMembers] = useState([]);
  const [invitations, setInvitations] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [showInviteModal, setShowInviteModal] =
    useState(false);

  const canManage = ["owner", "admin"].includes(
    workspace.role
  );

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setError("");

      try {
        const [memberData, invitationData] =
          await Promise.all([
            teamService.getMembers(workspace.id),

            canManage
              ? teamService.getInvitations(workspace.id)
              : Promise.resolve([]),
          ]);

        if (!cancelled) {
          setMembers(memberData);
          setInvitations(invitationData);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load team members.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [workspace.id, canManage]);

  const handleInvite = async (data) => {
    const invitation = await teamService.invite(
      workspace.id,
      data
    );

    setInvitations((prev) => [
      invitation,
      ...prev,
    ]);

    toast.success("Invitation created. Copy and share the link.");
  };

  const copyInvitation = async (token) => {
    const url = `${window.location.origin}/invite/${token}`;

    try {
      await navigator.clipboard.writeText(url);

      toast.success("Invitation link copied!");
    } catch {
      window.prompt("Copy invitation link:", url);
    }
  };

  const handleRoleChange = async (member, role) => {
    if (busy || member.role === role) return;

    setBusy(true);

    try {
      const updated = await teamService.updateRole(
        workspace.id,
        member.id,
        role
      );

      setMembers((prev) =>
        prev.map((item) =>
          item.id === updated.id
            ? updated
            : item
        )
      );

      toast.success("Member role updated!");
    } catch (error) {
      toast.error(
        parseApiError(error).generalError ||
        "Unable to update role."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async (member) => {
    if (busy) return;

    if (!window.confirm(
      `Remove ${member.username} from this workspace?`
    )) {
      return;
    }

    setBusy(true);

    try {
      await teamService.removeMember(
        workspace.id,
        member.id
      );

      setMembers((prev) =>
        prev.filter((item) => item.id !== member.id)
      );

      onMemberCountChange?.(members.length - 1);

      toast.success("Member removed.");
    } catch (error) {
      toast.error(
        parseApiError(error).generalError ||
        "Unable to remove member."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async (invitation) => {
    if (busy) return;

    if (!window.confirm("Cancel this invitation?")) {
      return;
    }

    setBusy(true);

    try {
      await teamService.cancelInvitation(
        workspace.id,
        invitation.id
      );

      setInvitations((prev) =>
        prev.filter(
          (item) => item.id !== invitation.id
        )
      );

      toast.success("Invitation cancelled.");
    } catch {
      toast.error("Unable to cancel invitation.");
    } finally {
      setBusy(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">

        <LoaderCircle
          size={30}
          className="animate-spin text-indigo-400"
        />

      </div>
    );
  }

  if (error) {
    return (
      <p className="text-red-400 py-5">
        {error}
      </p>
    );
  }

  return (
    <div className="space-y-8">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <Users className="text-indigo-400" />
            Team Members ({members.length})
          </h2>

          <p className="text-sm text-slate-400 mt-2">
            Manage access and collaboration permissions.
          </p>

        </div>

        {canManage && (
          <button
            onClick={() => setShowInviteModal(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5 rounded-lg text-sm font-semibold"
          >
            <UserPlus size={18} />
            Invite Member
          </button>
        )}

      </div>

      <div className="divide-y divide-slate-700 border border-slate-700 rounded-xl">

        {members.map((member) => {
          const isCurrentUser = member.user === user?.id;

          const canModify =
            canManage &&
            member.role !== "owner" &&
            !isCurrentUser;

          return (
            <div
              key={member.id}
              className="flex flex-wrap items-center gap-4 p-4"
            >

              <div className="w-11 h-11 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold">

                {member.username.charAt(0).toUpperCase()}

              </div>

              <div className="flex-1 min-w-0">

                <p className="font-semibold break-words">

                  {member.username}

                  {isCurrentUser && (
                    <span className="text-xs text-slate-400 ml-2">
                      (You)
                    </span>
                  )}

                </p>

                <p className="text-xs text-slate-400 break-all">
                  {member.email}
                </p>

              </div>

              {canModify ? (
                <select
                  value={member.role}
                  disabled={busy}
                  onChange={(e) =>
                    handleRoleChange(member, e.target.value)
                  }
                  className="bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm capitalize"
                >
                  <option value="admin">Admin</option>
                  <option value="editor">Editor</option>
                  <option value="viewer">Viewer</option>
                </select>
              ) : (
                <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${roleStyles[member.role]}`}>

                  {member.role}

                </span>
              )}

              {member.role === "owner" && (
                <ShieldCheck
                  size={20}
                  className="text-purple-400"
                />
              )}

              {canModify && (
                <button
                  onClick={() => handleRemove(member)}
                  disabled={busy}
                  aria-label={`Remove ${member.username}`}
                  className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg"
                >
                  <Trash2 size={18} />
                </button>
              )}

            </div>
          );
        })}

      </div>

      {canManage && (
        <section>

          <h2 className="flex items-center gap-2 text-xl font-semibold mb-4">
            <Mail
              size={22}
              className="text-indigo-400"
            />
            Invitations
          </h2>

          {invitations.length === 0 ? (
            <div className="border border-dashed border-slate-600 rounded-xl p-8 text-center text-slate-400 text-sm">
              No invitations yet.
            </div>
          ) : (
            <div className="space-y-3">

              {invitations.map((invitation) => (
                <div
                  key={invitation.id}
                  className="flex flex-wrap items-center gap-4 border border-slate-700 rounded-lg p-4"
                >

                  <div className="flex-1 min-w-0">

                    <p className="font-medium break-all">
                      {invitation.email}
                    </p>

                    <p className="text-xs text-slate-400 mt-1 capitalize">

                      {invitation.role}
                      {" · "}
                      {invitation.status}
                      {" · Expires "}
                      {new Date(invitation.expires_at)
                        .toLocaleDateString("en-IN")}

                    </p>

                  </div>

                  {invitation.status === "pending" && (
                    <>

                      <button
                        onClick={() =>
                          copyInvitation(invitation.token)
                        }
                        className="flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300"
                      >
                        <Copy size={17} />
                        Copy Link
                      </button>

                      <button
                        onClick={() =>
                          handleCancel(invitation)
                        }
                        disabled={busy}
                        className="text-sm text-red-400"
                      >
                        Cancel
                      </button>

                    </>
                  )}

                </div>
              ))}

            </div>
          )}

        </section>
      )}

      {showInviteModal && (
        <InviteModal
          onClose={() => setShowInviteModal(false)}
          onInvite={handleInvite}
        />
      )}

    </div>
  );
}

export default MembersPanel;