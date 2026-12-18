import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  User,
  Lock,
  LogIn,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import Input from "../components/Input";
import { validateLogin } from "../utils/validation";
import { parseApiError } from "../utils/errorHandler";
import useAuthStore from "../store/authStore";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");

  // Zustand authentication store
  const login = useAuthStore((state) => state.login);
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
    }));

    setGeneralError("");
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isLoading) return;

    setGeneralError("");

    const validationErrors = validateLogin(formData);

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      toast.error("Please correct the highlighted fields.");
      return;
    }

    try {
      const credentials = {
        username: formData.username.trim(),
        password: formData.password,
      };

      const user = await login(credentials);

      toast.success(`Welcome back, ${user.username}!`);

      setFormData((prev) => ({
        ...prev,
        password: "",
      }));

      // Redirect to dashboard
      navigate("/dashboard", { replace: true });

    } catch (error) {
      const status = error.response?.status;

      // Handle authentication failure
      if (status === 401) {
        const message =
          "Unable to authenticate. Please check your username and password.";

        setGeneralError(message);
        toast.error(message);
        return;
      }

      // Handle other API errors
      const {
        fieldErrors,
        generalError: apiError,
      } = parseApiError(error);

      const visibleErrors = {};
      const otherErrors = [];

      Object.entries(fieldErrors).forEach(([key, message]) => {
        if (key === "username" || key === "password") {
          visibleErrors[key] = message;
        } else {
          otherErrors.push(message);
        }
      });

      setErrors(visibleErrors);

      const message = [apiError, ...otherErrors]
        .filter(Boolean)
        .join(" ");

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

          {/* Login header */}
          <div className="text-center mb-8">

            <div className="w-14 h-14 bg-indigo-500/15 rounded-xl flex items-center justify-center mx-auto mb-4">

              <LogIn
                size={28}
                className="text-indigo-400"
              />

            </div>

            <h1 className="text-3xl font-bold text-slate-100">
              Welcome back
            </h1>

            <p className="text-slate-400 text-sm mt-3">
              Sign in to your DevVault account.
            </p>

          </div>

          {/* General error message */}
          {generalError && (
            <div
              role="alert"
              className="flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-5 text-red-400 text-sm"
            >
              <AlertCircle
                size={20}
                className="shrink-0"
              />

              <span>{generalError}</span>
            </div>
          )}

          {/* Login form */}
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
              label="Password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              icon={Lock}
              error={errors.password}
              autoComplete="current-password"
              disabled={isLoading}
              required
            />

            {/* Sign in button */}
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
                  Signing In...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={18} />
                </>
              )}

            </button>

          </form>

          {/* Registration link */}
          <div className="mt-6 pt-6 border-t border-slate-700 text-center">

            <p className="text-sm text-slate-400">
              Don't have an account?{" "}

              <Link
                to="/register"
                className="text-indigo-400 hover:text-indigo-300 font-medium"
              >
                Create account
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

export default Login;