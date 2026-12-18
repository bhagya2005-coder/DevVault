const getErrorMessage = (value) => {
  if (Array.isArray(value)) {
    return value
      .filter((item) => typeof item === "string")
      .join(" ");
  }

  if (typeof value === "string") {
    return value;
  }

  return "";
};

export const parseApiError = (error) => {
  const fieldErrors = {};
  let generalError = "";

  // Request timed out
  if (
    error.code === "ECONNABORTED" ||
    error.code === "ETIMEDOUT"
  ) {
    return {
      fieldErrors,
      generalError: "Request timed out. Please try again.",
    };
  }

  // Server did not respond
  if (!error.response) {
    return {
      fieldErrors,
      generalError:
        "Unable to connect to the server. Please try again.",
    };
  }

  const { status, data } = error.response;

  // Internal server errors
  if (status >= 500) {
    return {
      fieldErrors,
      generalError:
        "Something went wrong on the server. Please try again later.",
    };
  }

  // Parse Django REST Framework errors
  if (
    data &&
    typeof data === "object" &&
    !Array.isArray(data)
  ) {
    Object.entries(data).forEach(([key, value]) => {
      const message = getErrorMessage(value);

      if (!message) return;

      if (
        key === "detail" ||
        key === "non_field_errors"
      ) {
        generalError = [generalError, message]
          .filter(Boolean)
          .join(" ");
      } else {
        fieldErrors[key] = message;
      }
    });
  }

  // Fallback error message
  if (
    !generalError &&
    Object.keys(fieldErrors).length === 0
  ) {
    generalError =
      "Something went wrong. Please try again.";
  }

  return {
    fieldErrors,
    generalError,
  };
};