// Registration form validation
export const validateRegistration = (formData) => {
  const errors = {};

  const username = formData.username.trim();
  const email = formData.email.trim();
  const password = formData.password;
  const confirmPassword = formData.password_confirm;

  // Username validation
  if (!username) {
    errors.username = "Username is required.";
  } else if (username.length > 150) {
    errors.username = "Username cannot exceed 150 characters.";
  } else if (!/^[\p{L}\p{N}_@.+-]+$/u.test(username)) {
    errors.username =
      "Use only letters, numbers and @/./+/-/_ characters.";
  }

  // Email validation
  if (!email) {
    errors.email = "Email address is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  // Password validation
  if (!password) {
    errors.password = "Password is required.";
  } else if (password.length < 8) {
    errors.password =
      "Password must contain at least 8 characters.";
  }

  // Confirm password validation
  if (!confirmPassword) {
    errors.password_confirm = "Please confirm your password.";
  } else if (password !== confirmPassword) {
    errors.password_confirm = "Passwords do not match.";
  }

  return errors;
};


// Login form validation
export const validateLogin = (formData) => {
  const errors = {};

  const username = formData.username.trim();
  const password = formData.password;

  // Username validation
  if (!username) {
    errors.username = "Username is required.";
  }

  // Password validation
  if (!password) {
    errors.password = "Password is required.";
  }

  return errors;
};