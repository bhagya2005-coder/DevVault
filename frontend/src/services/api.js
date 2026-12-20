import axios from "axios";

const config = {
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: import.meta.env.PROD ? 120000 : 10000,
};

// Authentication requests bypass automatic refresh.
export const authApi = axios.create(config);

const api = axios.create(config);

let authHandlers = null;

export const configureAuth = (handlers) => {
  authHandlers = handlers;
};

api.interceptors.request.use((config) => {
  const token = authHandlers?.getAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      !authHandlers
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const currentToken = authHandlers.getAccessToken();

      const sentToken =
        originalRequest.headers?.Authorization;

      const token =
        currentToken &&
        sentToken !== `Bearer ${currentToken}`
          ? currentToken
          : await authHandlers.refreshAccessToken();

      originalRequest.headers.Authorization =
        `Bearer ${token}`;

      return api(originalRequest);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  }
);

export default api;