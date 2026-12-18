import { create } from "zustand";

import authService from "../services/authService";
import { configureAuth } from "../services/api";
import tokenStorage from "../utils/tokenStorage";

let initializationPromise = null;
let refreshPromise = null;
let sessionGeneration = 0;

const useAuthStore = create((set, get) => ({
  user: null,
  accessToken: null,
  isLoading: false,
  isInitializing: true,
  initializationFailed: false,
  error: null,

  register: async (userData) => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      return await authService.register(userData);
    } catch (error) {
      set({
        error: error.response?.data ?? {
          detail: "Unable to register.",
        },
      });

      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  clearSession: () => {
    sessionGeneration += 1;

    tokenStorage.removeRefreshToken();

    set({
      user: null,
      accessToken: null,
      initializationFailed: false,
      isInitializing: false,
    });
  },

  login: async (credentials) => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      if (initializationPromise) {
        await initializationPromise;
      }

      if (refreshPromise) {
        await refreshPromise.catch(() => {});
      }

      sessionGeneration += 1;

      const tokens = await authService.login(credentials);

      const user = await authService.getProfile(
        tokens.access
      );

      tokenStorage.setRefreshToken(tokens.refresh);

      set({
        user,
        accessToken: tokens.access,
        isInitializing: false,
        initializationFailed: false,
      });

      return user;
    } catch (error) {
      get().clearSession();

      set({
        error: error.response?.data ?? {
          detail: "Unable to login.",
        },
      });

      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  refreshAccessToken: () => {
    if (refreshPromise) {
      return refreshPromise;
    }

    const generation = sessionGeneration;

    refreshPromise = Promise.resolve()
      .then(async () => {
        const refreshToken =
          tokenStorage.getRefreshToken();

        if (!refreshToken) {
          get().clearSession();

          throw new Error("Session expired.");
        }

        try {
          const tokens = await authService.refresh(
            refreshToken
          );

          if (generation !== sessionGeneration) {
            throw new Error("Session changed.");
          }

          if (tokens.refresh) {
            tokenStorage.setRefreshToken(
              tokens.refresh
            );
          }

          set({
            accessToken: tokens.access,
          });

          return tokens.access;
        } catch (error) {
          if (
            generation === sessionGeneration &&
            error.response?.status === 401
          ) {
            get().clearSession();
          }

          throw error;
        }
      })
      .finally(() => {
        refreshPromise = null;
      });

    return refreshPromise;
  },

  initializeAuth: () => {
    if (initializationPromise) {
      return initializationPromise;
    }

    const generation = sessionGeneration;

    initializationPromise = Promise.resolve()
      .then(async () => {
        set({
          isInitializing: true,
          initializationFailed: false,
          error: null,
        });

        try {
          const refreshToken =
            tokenStorage.getRefreshToken();

          if (!refreshToken) {
            set({
              user: null,
              accessToken: null,
            });

            return;
          }

          const accessToken =
            await get().refreshAccessToken();

          const user = await authService.getProfile(
            accessToken
          );

          if (generation === sessionGeneration) {
            set({ user, accessToken });
          }
        } catch (error) {
          if (generation !== sessionGeneration) {
            return;
          }

          if (error.response?.status === 401) {
            get().clearSession();
          } else {
            set({
              user: null,
              accessToken: null,
              initializationFailed: true,
              error: {
                detail:
                  "Unable to restore your session.",
              },
            });
          }
        }
      })
      .finally(() => {
        set({ isInitializing: false });
        initializationPromise = null;
      });

    return initializationPromise;
  },

  updateProfile: async (profileData) => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const generation = sessionGeneration;

      const user = await authService.updateProfile(
        profileData
      );

      if (generation === sessionGeneration) {
        set({ user });
      }

      return user;
    } catch (error) {
      set({
        error: error.response?.data ?? {
          detail: "Unable to update profile.",
        },
      });

      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    set({ isLoading: true });

    let serverLogoutSuccessful = false;

    try {
      if (refreshPromise) {
        await refreshPromise.catch(() => {});
      }

      let accessToken = get().accessToken;

      let refreshToken =
        tokenStorage.getRefreshToken();

      if (accessToken && refreshToken) {
        try {
          await authService.logout(
            refreshToken,
            accessToken
          );
        } catch (error) {
          if (error.response?.status !== 401) {
            throw error;
          }

          accessToken =
            await get().refreshAccessToken();

          refreshToken =
            tokenStorage.getRefreshToken();

          await authService.logout(
            refreshToken,
            accessToken
          );
        }

        serverLogoutSuccessful = true;
      }
    } catch {
      serverLogoutSuccessful = false;
    } finally {
      get().clearSession();

      set({
        isLoading: false,
        error: null,
      });
    }

    return serverLogoutSuccessful;
  },

  clearError: () => {
    set({ error: null });
  },
}));

export const selectIsAuthenticated = (state) =>
  Boolean(state.user && state.accessToken);

configureAuth({
  getAccessToken: () =>
    useAuthStore.getState().accessToken,

  refreshAccessToken: () =>
    useAuthStore.getState().refreshAccessToken(),
});

export default useAuthStore;