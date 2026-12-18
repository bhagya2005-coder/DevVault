import { useState } from "react";

import {
  X,
  Layers,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import Input from "./Input";

import { parseApiError } from "../utils/errorHandler";

function WorkspaceModal({
  workspace = null,
  onClose,
  onSave,
}) {
  const [formData, setFormData] = useState({
    name: workspace?.name || "",
    description: workspace?.description || "",
  });

  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setGeneralError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSaving) return;

    setErrors({});
    setGeneralError("");

    const name = formData.name.trim();

    if (!name) {
      setErrors({
        name: "Workspace name is required.",
      });

      return;
    }

    if (name.length > 100) {
      setErrors({
        name: "Name cannot exceed 100 characters.",
      });

      return;
    }

    setIsSaving(true);

    try {
      await onSave({
        name,
        description: formData.description.trim(),
      });

      onClose();
    } catch (error) {
      const parsed = parseApiError(error);

      setErrors(parsed.fieldErrors);
      setGeneralError(parsed.generalError);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="workspace-modal-title"
        className="w-full max-w-lg bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl p-6"
      >

        <div className="flex items-center justify-between mb-6">

          <div className="flex items-center gap-3">

            <Layers
              size={25}
              className="text-indigo-400"
            />

            <h2
              id="workspace-modal-title"
              className="text-xl font-semibold"
            >
              {workspace
                ? "Edit Workspace"
                : "Create Workspace"}
            </h2>

          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close dialog"
            className="p-2 rounded-lg text-slate-400 hover:bg-slate-700"
          >
            <X size={21} />
          </button>

        </div>

        {generalError && (
          <div
            role="alert"
            className="flex gap-2 mb-5 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm"
          >
            <AlertCircle size={20} />
            {generalError}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
          noValidate
        >

          <Input
            label="Workspace Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Backend Developers"
            icon={Layers}
            error={errors.name}
            disabled={isSaving}
            required
          />

          <div>

            <label
              htmlFor="description"
              className="block text-sm font-medium text-slate-300 mb-2"
            >
              Description
            </label>

            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              disabled={isSaving}
              placeholder="What is this workspace for?"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm outline-none focus:border-indigo-500 resize-y"
            />

            {errors.description && (
              <p className="text-sm text-red-400 mt-1">
                {errors.description}
              </p>
            )}

          </div>

          <div className="flex justify-end gap-3 pt-3">

            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-5 py-2.5 rounded-lg border border-slate-600 hover:bg-slate-700 text-sm font-medium"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50"
            >

              {isSaving && (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              )}

              {isSaving
                ? "Saving..."
                : workspace
                  ? "Save Changes"
                  : "Create Workspace"}

            </button>

          </div>

        </form>

      </div>

    </div>
  );
}

export default WorkspaceModal;
