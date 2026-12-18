import api from "./api";

const snippetService = {
  async getAll(workspaceId, filters = {}) {
    const params = Object.fromEntries(
      Object.entries(filters).filter(
        ([, value]) =>
          value !== "" &&
          value !== null &&
          value !== undefined
      )
    );

    const response = await api.get(
      `/workspaces/${workspaceId}/snippets/`,
      { params }
    );

    return response.data;
  },

  async getById(workspaceId, snippetId) {
    const response = await api.get(
      `/workspaces/${workspaceId}/snippets/${snippetId}/`
    );
    return response.data;
  },

  async create(workspaceId, data) {
    const response = await api.post(
      `/workspaces/${workspaceId}/snippets/`,
      data
    );
    return response.data;
  },

  async update(workspaceId, snippetId, data) {
    const response = await api.patch(
      `/workspaces/${workspaceId}/snippets/${snippetId}/`,
      data
    );
    return response.data;
  },

  async remove(workspaceId, snippetId) {
    await api.delete(
      `/workspaces/${workspaceId}/snippets/${snippetId}/`
    );
  },
};

export default snippetService;