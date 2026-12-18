import { useState, lazy, Suspense } from "react";

import {
  X,
  Save,
  LoaderCircle,
  CodeXml,
  Folder,
  Tag,
  Check,
} from "lucide-react";

import Input from "./Input";
import { languages } from "../constants/languages";
import { parseApiError } from "../utils/errorHandler";

const CodeEditor = lazy(() => import("./CodeEditor"));

function SnippetModal({
  snippet = null,
  collections = [],
  tags = [],
  defaultCollection = "",
  onClose,
  onSave,
}) {
  const [formData, setFormData] = useState({
    title: snippet?.title || "",
    description: snippet?.description || "",
    language: snippet?.language || "python",
    code: snippet?.code || "",
    collection: snippet
      ? String(snippet.collection ?? "")
      : String(defaultCollection || ""),
    tags: snippet?.tags || [],
    change_message: "",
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
  };

  const handleCodeChange = (code) => {
    setFormData((prev) => ({
      ...prev,
      code,
    }));

    setErrors((prev) => ({
      ...prev,
      code: "",
    }));
  };

  const toggleTag = (tagId) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.includes(tagId)
        ? prev.tags.filter((id) => id !== tagId)
        : [...prev.tags, tagId],
    }));

    setErrors((prev) => ({
      ...prev,
      tags: "",
    }));
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Title is required.";
    } else if (formData.title.trim().length > 200) {
      newErrors.title =
        "Title cannot exceed 200 characters.";
    }

    if (!formData.code.trim()) {
      newErrors.code = "Code is required.";
    } else if (formData.code.length > 100000) {
      newErrors.code =
        "Code cannot exceed 100000 characters.";
    }

    if (!formData.language) {
      newErrors.language = "Select a programming language.";
    }

    if (formData.change_message.trim().length > 255) {
      newErrors.change_message =
        "Change message cannot exceed 255 characters.";
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSaving) return;

    setGeneralError("");

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSaving(true);

    try {
      await onSave({
        title: formData.title.trim(),
        description: formData.description.trim(),
        language: formData.language,
        code: formData.code,
        collection: formData.collection
          ? Number(formData.collection)
          : null,
        tags: formData.tags,
        change_message: formData.change_message.trim(),
      });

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
        aria-labelledby="snippet-modal-title"
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-700 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-500/10 p-3 rounded-xl">
              <CodeXml
                size={24}
                className="text-indigo-400"
              />
            </div>

            <div>
              <h2
                id="snippet-modal-title"
                className="text-xl font-bold"
              >
                {snippet ? "Edit Snippet" : "Create Snippet"}
              </h2>

              <p className="text-sm text-slate-400 mt-1">
                Save and organize reusable code.
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            disabled={isSaving}
            className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X size={22} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-5"
        >
          {generalError && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-3 text-sm">
              {generalError}
            </div>
          )}

          <Input
            label="Snippet Title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. Binary Search Algorithm"
            error={errors.title}
            disabled={isSaving}
            required
          />

          <div>
            <label
              htmlFor="snippet-description"
              className="block text-sm font-medium text-slate-300 mb-2"
            >
              Description
            </label>

            <textarea
              id="snippet-description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Explain what this snippet does..."
              rows={3}
              disabled={isSaving}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-sm outline-none focus:border-indigo-500 resize-y"
            />

            {errors.description && (
              <p className="text-red-400 text-xs mt-1">
                {errors.description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="snippet-language"
                className="block text-sm font-medium text-slate-300 mb-2"
              >
                Programming Language
              </label>

              <select
                id="snippet-language"
                name="language"
                value={formData.language}
                onChange={handleChange}
                disabled={isSaving}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-sm outline-none focus:border-indigo-500"
              >
                {languages.map((language) => (
                  <option
                    key={language.value}
                    value={language.value}
                  >
                    {language.label}
                  </option>
                ))}
              </select>

              {errors.language && (
                <p className="text-red-400 text-xs mt-1">
                  {errors.language}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="snippet-collection"
                className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2"
              >
                <Folder size={16} />
                Collection
              </label>

              <select
                id="snippet-collection"
                name="collection"
                value={formData.collection}
                onChange={handleChange}
                disabled={isSaving}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="">Unassigned</option>

                {collections.map((collection) => (
                  <option
                    key={collection.id}
                    value={collection.id}
                  >
                    {collection.name}
                  </option>
                ))}
              </select>

              {errors.collection && (
                <p className="text-red-400 text-xs mt-1">
                  {errors.collection}
                </p>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-3">
              <Tag size={16} />
              Tags
              <span className="text-xs text-slate-500">
                ({formData.tags.length} selected)
              </span>
            </div>

            {tags.length === 0 ? (
              <p className="text-sm text-slate-500">
                Create tags from the Collections tab first.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => {
                  const selected = formData.tags.includes(
                    tag.id
                  );

                  return (
                    <button
                      key={tag.id}
                      type="button"
                      aria-pressed={selected}
                      disabled={isSaving}
                      onClick={() => toggleTag(tag.id)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs border ${
                        selected
                          ? "bg-indigo-500/20 border-indigo-500 text-indigo-300"
                          : "bg-slate-800 border-slate-700 text-slate-400 hover:border-indigo-500"
                      }`}
                    >
                      {selected ? (
                        <Check size={14} />
                      ) : (
                        <Tag size={14} />
                      )}

                      {tag.name}
                    </button>
                  );
                })}
              </div>
            )}

            {errors.tags && (
              <p className="text-red-400 text-xs mt-2">
                {errors.tags}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-300">
                Source Code
              </span>

              <span className="text-xs text-slate-500">
                {formData.code.length} characters
              </span>
            </div>

            <Suspense
              fallback={
                <div className="flex h-[350px] items-center justify-center gap-3 bg-slate-800 border border-slate-700 rounded-xl text-slate-400">
                  <LoaderCircle
                    size={22}
                    className="animate-spin"
                  />
                  Loading code editor...
                </div>
              }
            >
              <CodeEditor
                value={formData.code}
                language={formData.language}
                onChange={handleCodeChange}
                readOnly={isSaving}
                height="350px"
              />
            </Suspense>

            {errors.code && (
              <p className="text-red-400 text-xs mt-2">
                {errors.code}
              </p>
            )}
          </div>

          {snippet && (
            <Input
              label="Change Message"
              name="change_message"
              value={formData.change_message}
              onChange={handleChange}
              placeholder="e.g. Improved time complexity"
              error={errors.change_message}
              disabled={isSaving}
            />
          )}

          <div className="flex justify-end gap-3 border-t border-slate-700 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-5 py-3 rounded-lg border border-slate-700 hover:bg-slate-800 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-3 rounded-lg disabled:opacity-50"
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
                : snippet
                  ? "Save Changes"
                  : "Create Snippet"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SnippetModal;