import { useState } from "react";

import {
  X,
  CodeXml,
  LoaderCircle,
  Save,
} from "lucide-react";

import Input from "./Input";
import CodeEditor from "./CodeEditor";

import { languages } from "../constants/languages";
import { parseApiError } from "../utils/errorHandler";

function SnippetModal({
  snippet = null,
  onClose,
  onSave,
}) {
  const [formData, setFormData] = useState({
    title: snippet?.title || "",
    description: snippet?.description || "",
    language: snippet?.language || "python",
    code: snippet?.code || "",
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSaving) return;

    setGeneralError("");

    const validationErrors = {};

    if (!formData.title.trim()) {
      validationErrors.title = "Title is required.";
    }

    if (formData.title.length > 200) {
      validationErrors.title =
        "Title cannot exceed 200 characters.";
    }

    if (!formData.code.trim()) {
      validationErrors.code = "Code is required.";
    }

    if (formData.code.length > 100000) {
      validationErrors.code =
        "Code cannot exceed 100,000 characters.";
    }

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSaving(true);

    try {
      await onSave({
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim(),
        change_message: formData.change_message.trim(),
      });

      onClose();
    } catch (error) {
      const parsed = parseApiError(error);

      setErrors(parsed.fieldErrors);
      setGeneralError(parsed.generalError || "");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="snippet-modal-title"
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-slate-800 border border-slate-700 rounded-xl p-6"
      >

        <div className="flex items-center justify-between mb-6">

          <h2
            id="snippet-modal-title"
            className="flex items-center gap-3 text-xl font-semibold"
          >
            <CodeXml className="text-indigo-400" />

            {snippet ? "Edit Snippet" : "Create Snippet"}

          </h2>

          <button
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close dialog"
          >
            <X size={23} />
          </button>

        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
          noValidate
        >

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            <div className="md:col-span-2">

              <Input
                label="Snippet Title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Binary Search"
                error={errors.title}
                disabled={isSaving}
                required
              />

            </div>

            <div>

              <label
                htmlFor="language"
                className="block text-sm text-slate-300 mb-2"
              >
                Programming Language
              </label>

              <select
                id="language"
                name="language"
                value={formData.language}
                onChange={handleChange}
                disabled={isSaving}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm outline-none focus:border-indigo-500"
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
                <p className="text-sm text-red-400 mt-1">
                  {errors.language}
                </p>
              )}

            </div>

          </div>

          <div>

            <label
              htmlFor="description"
              className="block text-sm text-slate-300 mb-2"
            >
              Description
            </label>

            <textarea
              id="description"
              name="description"
              rows={2}
              value={formData.description}
              onChange={handleChange}
              disabled={isSaving}
              placeholder="Explain what this code does..."
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm outline-none focus:border-indigo-500"
            />

          </div>

          <div>

            <label className="block text-sm text-slate-300 mb-2">
              Source Code
              <span className="text-red-400"> *</span>
            </label>

            <CodeEditor
              value={formData.code}
              language={formData.language}
              readOnly={isSaving}
              onChange={(code) => {
                setFormData((prev) => ({
                  ...prev,
                  code,
                }));

                setErrors((prev) => ({
                  ...prev,
                  code: "",
                }));
              }}
            />

            <div className="flex justify-between mt-2">

              <p className="text-sm text-red-400">
                {errors.code}
              </p>

              <span className="text-xs text-slate-400">
                {formData.code.length} characters
              </span>

            </div>

          </div>

          {snippet && (
            <Input
              label="Change Message (Optional)"
              name="change_message"
              value={formData.change_message}
              onChange={handleChange}
              placeholder="e.g. Fixed edge cases"
              error={errors.change_message}
              disabled={isSaving}
            />
          )}

          {generalError && (
            <p role="alert" className="text-red-400 text-sm">
              {generalError}
            </p>
          )}

          <div className="flex justify-end gap-3">

            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-5 py-2.5 border border-slate-600 rounded-lg text-sm"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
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