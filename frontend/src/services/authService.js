import api, { authApi } from "./api";

const authService = {
  register: async (userData) => {
    const response = await authApi.post(
      "/auth/register/",
      userData
    );

    return response.data;
  },

  login: async (credentials) => {
    const response = await authApi.post(
      "/auth/login/",
      credentials
    );

    return response.data;
  },

  refresh: async (refreshToken) => {
    const response = await authApi.post(
      "/auth/token/refresh/",
      {
        refresh: refreshToken,
      }
    );

    return response.data;
  },

  getProfile: async (accessToken) => {
    const response = await authApi.get(
      "/auth/me/",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await api.patch(
      "/auth/me/",
      profileData
    );

    return response.data;
  },

  logout: async (refreshToken, accessToken) => {
    const response = await authApi.post(
      "/auth/logout/",
      {
        refresh: refreshToken,
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return response.data;
  },
};

export default authService;