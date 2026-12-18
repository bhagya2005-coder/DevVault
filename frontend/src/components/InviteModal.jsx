import { useState } from "react";

import {
  X,
  Mail,
  UserPlus,
  LoaderCircle,
} from "lucide-react";

import Input from "./Input";

import { parseApiError } from "../utils/errorHandler";

function InviteModal({ onClose, onInvite }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("viewer");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isLoading) return;

    setError("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }

    setIsLoading(true);

    try {
      await onInvite({
        email: email.trim().toLowerCase(),
        role,
      });

      onClose();
    } catch (error) {
      const parsed = parseApiError(error);

      setError(
        parsed.fieldErrors.email ||
        parsed.fieldErrors.role ||
        parsed.generalError ||
        "Unable to create invitation."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="invite-title"
        className="w-full max-w-md bg-slate-800 border border-slate-700 rounded-xl p-6"
      >

        <div className="flex items-center justify-between mb-6">

          <h2
            id="invite-title"
            className="flex items-center gap-3 text-xl font-semibold"
          >
            <UserPlus className="text-indigo-400" />
            Invite Member
          </h2>

          <button
            onClick={onClose}
            disabled={isLoading}
            aria-label="Close dialog"
          >
            <X size={22} />
          </button>

        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
          noValidate
        >

          <Input
            label="Email Address"
            name="email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
            icon={Mail}
            placeholder="developer@example.com"
            disabled={isLoading}
            required
          />

          <div>

            <label
              htmlFor="role"
              className="block text-sm text-slate-300 mb-2"
            >
              Assign Role
            </label>

            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              disabled={isLoading}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 outline-none focus:border-indigo-500"
            >
              <option value="viewer">Viewer</option>
              <option value="editor">Editor</option>
              <option value="admin">Admin</option>
            </select>

            <p className="text-xs text-slate-400 mt-3">

              {role === "viewer" &&
                "Can view snippets and participate in discussions."}

              {role === "editor" &&
                "Can create, edit and restore code snippets."}

              {role === "admin" &&
                "Can manage workspace settings and non-owner members."}

            </p>

          </div>

          {error && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}

          <p className="text-xs text-slate-400">
            An invitation link will be generated.
            The link expires after seven days.
          </p>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg py-3 font-semibold text-white disabled:opacity-50"
          >

            {isLoading && (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            )}

            {isLoading
              ? "Creating invitation..."
              : "Create Invitation"}

          </button>

        </form>

      </div>

    </div>
  );
}

export default InviteModal;