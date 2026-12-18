const REFRESH_TOKEN_KEY = "devvault_refresh_token";

const tokenStorage = {
  getRefreshToken: () => {
    return sessionStorage.getItem(REFRESH_TOKEN_KEY);
  },

  setRefreshToken: (token) => {
    sessionStorage.setItem(REFRESH_TOKEN_KEY, token);
  },

  removeRefreshToken: () => {
    sessionStorage.removeItem(REFRESH_TOKEN_KEY);
  },
};

export default tokenStorage;