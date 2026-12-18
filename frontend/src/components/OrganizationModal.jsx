import { useState } from "react";

import {
  X,
  Folder,
  Tag,
  Save,
  LoaderCircle,
} from "lucide-react";

import Input from "./Input";
import { parseApiError } from "../utils/errorHandler";

function OrganizationModal({
  type = "collection",
  item = null,
  onClose,
  onSave,
}) {
  const isCollection = type === "collection";
  const label = isCollection ? "Collection" : "Tag";
  const Icon = isCollection ? Folder : Tag;

  const [name, setName] = useState(item?.name || "");
  const [description, setDescription] = useState(
    item?.description || ""
  );

  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSaving) return;

    setErrors({});
    setGeneralError("");

    const maxLength = isCollection ? 100 : 50;

    if (!name.trim()) {
      setErrors({
        name: `${label} name is required.`,
      });
      return;
    }

    if (name.trim().length > maxLength) {
      setErrors({
        name: `Name cannot exceed ${maxLength} characters.`,
      });
      return;
    }

    const data = {
      name: isCollection
        ? name.trim()
        : name.trim().toLowerCase(),
    };

    if (isCollection) {
      data.description = description.trim();
    }

    setIsSaving(true);

    try {
      await onSave(data);
      onClose();
    } catch (error) {
      const parsed = parseApiError(error);

      setErrors(parsed.fieldErrors || {});
      setGeneralError(parsed.generalError || "");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="organization-title"
        className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-700 p-5">
          <div className="flex items-center gap-3">
            <Icon className="text-indigo-400" size={25} />

            <h2
              id="organization-title"
              className="text-xl font-bold"
            >
              {item ? "Edit" : "Create"} {label}
            </h2>
          </div>

          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            disabled={isSaving}
            className="text-slate-400 hover:text-white"
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {generalError && (
            <div className="bg-red-500/10 text-red-400 border border-red-500/30 rounded-lg p-3 text-sm">
              {generalError}
            </div>
          )}

          <Input
            label={`${label} Name`}
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={
              isCollection
                ? "e.g. Data Structures"
                : "e.g. algorithms"
            }
            error={errors.name}
            disabled={isSaving}
            required
          />

          {isCollection && (
            <div>
              <label
                htmlFor="collection-description"
                className="block text-sm text-slate-300 mb-2"
              >
                Description
              </label>

              <textarea
                id="collection-description"
                value={description}
                onChange={(e) =>
                  setDescription(e.target.value)
                }
                rows={4}
                disabled={isSaving}
                placeholder="Describe this collection..."
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm outline-none focus:border-indigo-500"
              />

              {errors.description && (
                <p className="text-xs text-red-400 mt-1">
                  {errors.description}
                </p>
              )}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-700">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="border border-slate-700 rounded-lg px-4 py-2.5 hover:bg-slate-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg px-4 py-2.5 font-semibold disabled:opacity-50"
            >
              {isSaving ? (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <Save size={18} />
              )}

              {isSaving
                ? "Saving..."
                : item
                  ? "Save Changes"
                  : `Create ${label}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default OrganizationModal;