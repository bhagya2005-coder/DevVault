import api from "./api";

const activityService = {
  async getWorkspaceActivity(
    workspaceId,
    params = {},
    signal
  ) {
    const response = await api.get(
      `/workspaces/${workspaceId}/activity/`,
      {
        params,
        signal,
      }
    );

    return response.data;
  },

  async getRecentActivity(params = {}, signal) {
    const response = await api.get(
      "/activity/",
      {
        params,
        signal,
      }
    );

    return response.data;
  },
};

export default activityService;