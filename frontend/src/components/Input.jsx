import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

function Input({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
  icon: Icon,
  disabled = false,
  required = false,
  autoComplete,
}) {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";

  const inputType = isPassword
    ? showPassword
      ? "text"
      : "password"
    : type;

  return (
    <div className="w-full">

      {/* Input label */}
      <label
        htmlFor={name}
        className="block text-sm font-medium text-slate-300 mb-2"
      >
        {label}

        {required && (
          <span className="text-red-400 ml-1">*</span>
        )}
      </label>

      <div className="relative">

        {/* Left icon */}
        {Icon && (
          <Icon
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
        )}

        {/* Input field */}
        <input
          id={name}
          name={name}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          className={`
            w-full rounded-lg border bg-slate-900
            py-3 text-sm text-slate-100
            placeholder:text-slate-500
            outline-none transition-colors
            disabled:opacity-50
            disabled:cursor-not-allowed
            ${Icon ? "pl-10" : "pl-4"}
            ${isPassword ? "pr-12" : "pr-4"}
            ${
              error
                ? "border-red-500 focus:ring-1 focus:ring-red-500"
                : "border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            }
          `}
        />

        {/* Password visibility button */}
        {isPassword && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={
              showPassword ? "Hide password" : "Show password"
            }
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white disabled:opacity-50"
          >
            {showPassword ? (
              <EyeOff size={18} />
            ) : (
              <Eye size={18} />
            )}
          </button>
        )}

      </div>

      {/* Validation error */}
      {error && (
        <p
          id={`${name}-error`}
          className="mt-1.5 text-sm text-red-400"
        >
          {error}
        </p>
      )}

    </div>
  );
}

export default Input;