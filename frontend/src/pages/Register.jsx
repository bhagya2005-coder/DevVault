import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  User,
  Mail,
  Lock,
  UserPlus,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import toast from "react-hot-toast";
import Input from "../components/Input";
import { validateRegistration } from "../utils/validation";
import { parseApiError } from "../utils/errorHandler";
import useAuthStore from "../store/authStore";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    password_confirm: "",
  });

  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");

  const register = useAuthStore((state) => state.register);
  const isLoading = useAuthStore((state) => state.isLoading);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
      ...(name === "password"
        ? { password_confirm: "" }
        : {}),
    }));

    setGeneralError("");
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isLoading) return;

    setGeneralError("");

    const validationErrors = validateRegistration(formData);

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      toast.error("Please correct the highlighted fields.");
      return;
    }

    try {
      const registrationData = {
        ...formData,
        username: formData.username.trim(),
        email: formData.email.trim().toLowerCase(),
      };

      await register(registrationData);

      toast.success(
        "Account created successfully! Please sign in."
      );

      navigate("/login", { replace: true });

    } catch (error) {
      const { fieldErrors, generalError } =
        parseApiError(error);

      const visibleErrors = {};
      const otherErrors = [];

      Object.entries(fieldErrors).forEach(([key, message]) => {
        if (
          ["username", "email", "password", "password_confirm"]
            .includes(key)
        ) {
          visibleErrors[key] = message;
        } else {
          otherErrors.push(message);
        }
      });

      const message = [generalError, ...otherErrors]
        .filter(Boolean)
        .join(" ");

      setErrors(visibleErrors);
      setGeneralError(message);

      toast.error(
        message || "Please correct the highlighted fields."
      );
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-10">

      <div className="w-full max-w-md">

        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 sm:p-8 shadow-xl">

          {/* Registration header */}
          <div className="text-center mb-8">

            <div className="w-14 h-14 bg-indigo-500/15 rounded-xl flex items-center justify-center mx-auto mb-4">

              <UserPlus
                size={28}
                className="text-indigo-400"
              />

            </div>

            <h1 className="text-3xl font-bold text-slate-100">
              Create your account
            </h1>

            <p className="text-slate-400 text-sm mt-3">
              Your team's knowledge, organized in one place.
            </p>

          </div>

          {/* General API error */}
          {generalError && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-lg p-4"
            >
              <AlertCircle
                size={20}
                className="text-red-400 shrink-0"
              />

              <p className="text-sm text-red-400">
                {generalError}
              </p>
            </div>
          )}

          {/* Registration form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-5"
            noValidate
          >

            <Input
              label="Username"
              name="username"
              type="text"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter your username"
              icon={User}
              error={errors.username}
              autoComplete="username"
              disabled={isLoading}
              required
            />

            <Input
              label="Email address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              icon={Mail}
              error={errors.email}
              autoComplete="email"
              disabled={isLoading}
              required
            />

            <div>

              <Input
                label="Password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                icon={Lock}
                error={errors.password}
                autoComplete="new-password"
                disabled={isLoading}
                required
              />

              <p className="text-xs text-slate-400 mt-2">
                Use at least 8 characters.
              </p>

            </div>

            <Input
              label="Confirm password"
              name="password_confirm"
              type="password"
              value={formData.password_confirm}
              onChange={handleChange}
              placeholder="Confirm your password"
              icon={Lock}
              error={errors.password_confirm}
              autoComplete="new-password"
              disabled={isLoading}
              required
            />

            {/* Submit button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >

              {isLoading ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                  Creating Account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight size={18} />
                </>
              )}

            </button>

          </form>

          {/* Login link */}
          <div className="mt-6 pt-6 border-t border-slate-700 text-center">

            <p className="text-sm text-slate-400">
              Already have an account?{" "}

              <Link
                to="/login"
                className="text-indigo-400 hover:text-indigo-300 font-medium"
              >
                Sign in
              </Link>

            </p>

          </div>

        </div>

        <p className="text-center text-xs text-slate-500 mt-6">
          DevVault — Built for developers, designed for teams.
        </p>

      </div>

    </div>
  );
}

export default Register;