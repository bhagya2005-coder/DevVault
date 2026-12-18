import { useState } from "react";

import {
  User,
  Mail,
  Link2,
  Save,
  LoaderCircle,
  Calendar,
  AlertCircle,
} from "lucide-react";

import toast from "react-hot-toast";
import Input from "../components/Input";
import useAuthStore from "../store/authStore";
import { parseApiError } from "../utils/errorHandler";

function Profile() {
  const user = useAuthStore(
    (state) => state.user
  );

  const updateProfile = useAuthStore(
    (state) => state.updateProfile
  );

  const isLoading = useAuthStore(
    (state) => state.isLoading
  );

  const [formData, setFormData] = useState({
    bio: user?.bio || "",
    github_url: user?.github_url || "",
  });

  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");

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

    if (isLoading) return;

    setErrors({});
    setGeneralError("");

    const validationErrors = {};

    if (formData.bio.length > 500) {
      validationErrors.bio =
        "Bio cannot exceed 500 characters.";
    }

    if (formData.github_url.trim()) {
      try {
        const url = new URL(
          formData.github_url.trim()
        );

        if (
          url.protocol !== "https:" &&
          url.protocol !== "http:"
        ) {
          throw new Error("Invalid protocol");
        }
      } catch {
        validationErrors.github_url =
          "Enter a valid HTTP or HTTPS URL.";
      }
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      const updatedUser = await updateProfile({
        bio: formData.bio.trim(),
        github_url: formData.github_url.trim(),
      });

      setFormData({
        bio: updatedUser.bio || "",
        github_url: updatedUser.github_url || "",
      });

      toast.success("Profile updated successfully!");
    } catch (error) {
      const parsed = parseApiError(error);

      setErrors(parsed.fieldErrors);
      setGeneralError(parsed.generalError);

      toast.error(
        parsed.generalError ||
        "Unable to update profile."
      );
    }
  };

  const joinedDate = user?.date_joined
    ? new Date(user.date_joined).toLocaleDateString(
        "en-IN",
        {
          day: "numeric",
          month: "long",
          year: "numeric",
        }
      )
    : "Not available";

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">

      <h1 className="text-3xl font-bold mb-2">
        My Profile
      </h1>

      <p className="text-slate-400 mb-8">
        Manage your personal developer profile.
      </p>

      {/* Profile summary */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 mb-6 flex flex-wrap items-center gap-5">

        <div className="w-20 h-20 rounded-full bg-indigo-600 flex items-center justify-center text-3xl font-bold text-white">

          {user?.username?.charAt(0).toUpperCase() || "U"}

        </div>

        <div>

          <h2 className="text-2xl font-semibold">
            {user?.username}
          </h2>

          <p className="text-slate-400 mt-1">
            {user?.email}
          </p>

          <p className="flex items-center gap-2 text-sm text-slate-500 mt-3">
            <Calendar size={15} />
            Joined {joinedDate}
          </p>

        </div>

      </div>

      {/* Profile form */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 sm:p-8">

        <h2 className="text-xl font-semibold mb-6">
          Personal Information
        </h2>

        {generalError && (
          <div
            role="alert"
            className="flex gap-3 p-3 mb-5 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 text-sm"
          >
            <AlertCircle size={20} />
            {generalError}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
          noValidate
        >

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

            <Input
              label="Username"
              name="username"
              value={user?.username || ""}
              icon={User}
              disabled
            />

            <Input
              label="Email Address"
              name="email"
              type="email"
              value={user?.email || ""}
              icon={Mail}
              disabled
            />

          </div>

          <p className="text-xs text-slate-500">
            Username and email cannot currently be changed.
          </p>

          {/* Bio */}
          <div>

            <label
              htmlFor="bio"
              className="block text-sm font-medium text-slate-300 mb-2"
            >
              Bio
            </label>

            <textarea
              id="bio"
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              rows={5}
              maxLength={500}
              disabled={isLoading}
              placeholder="Tell us about yourself..."
              className="w-full rounded-lg border border-slate-700 bg-slate-900 p-4 text-sm text-slate-100 outline-none focus:border-indigo-500 resize-y"
            />

            <div className="flex justify-between mt-2">

              <p className="text-sm text-red-400">
                {errors.bio}
              </p>

              <span className="text-xs text-slate-500">
                {formData.bio.length}/500
              </span>

            </div>

          </div>

          <Input
            label="GitHub Profile URL"
            name="github_url"
            type="url"
            value={formData.github_url}
            onChange={handleChange}
            placeholder="https://github.com/username"
            icon={Link2}
            error={errors.github_url}
            disabled={isLoading}
          />

          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-lg transition-colors disabled:opacity-50"
          >

            {isLoading ? (
              <>
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
                Saving...
              </>
            ) : (
              <>
                <Save size={18} />
                Save Changes
              </>
            )}

          </button>

        </form>

      </div>

    </div>
  );
}

export default Profile;