import api from "./api";

const workspaceService = {
  getAll: async () => {
    const response = await api.get("/workspaces/");
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(
      `/workspaces/${id}/`
    );

    return response.data;
  },

  create: async (data) => {
    const response = await api.post(
      "/workspaces/",
      data
    );

    return response.data;
  },

  update: async (id, data) => {
    const response = await api.patch(
      `/workspaces/${id}/`,
      data
    );

    return response.data;
  },

  remove: async (id) => {
    await api.delete(`/workspaces/${id}/`);
  },

  getStats: async () => {
    const response = await api.get(
      "/workspaces/stats/"
    );

    return response.data;
  },
};

export default workspaceService;