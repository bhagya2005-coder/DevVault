import api from "./api";

const snippetService = {
  getAll: async (workspaceId) => {
    const response = await api.get(
      `/workspaces/${workspaceId}/snippets/`
    );

    return response.data;
  },

  getById: async (workspaceId, snippetId) => {
    const response = await api.get(
      `/workspaces/${workspaceId}/snippets/${snippetId}/`
    );

    return response.data;
  },

  create: async (workspaceId, data) => {
    const response = await api.post(
      `/workspaces/${workspaceId}/snippets/`,
      data
    );

    return response.data;
  },

  update: async (workspaceId, snippetId, data) => {
    const response = await api.patch(
      `/workspaces/${workspaceId}/snippets/${snippetId}/`,
      data
    );

    return response.data;
  },

  remove: async (workspaceId, snippetId) => {
    await api.delete(
      `/workspaces/${workspaceId}/snippets/${snippetId}/`
    );
  },
};

export default snippetService;