import api from "./api";

const versionService = {
  async getAll(workspaceId, snippetId) {
    const response = await api.get(
      `/workspaces/${workspaceId}/snippets/${snippetId}/versions/`
    );

    return response.data;
  },

  async getByNumber(
    workspaceId,
    snippetId,
    versionNumber
  ) {
    const response = await api.get(
      `/workspaces/${workspaceId}/snippets/${snippetId}/versions/${versionNumber}/`
    );

    return response.data;
  },

  async restore(
    workspaceId,
    snippetId,
    versionNumber,
    data = {}
  ) {
    const response = await api.post(
      `/workspaces/${workspaceId}/snippets/${snippetId}/versions/${versionNumber}/restore/`,
      data
    );

    return response.data;
  },
};

export default versionService;