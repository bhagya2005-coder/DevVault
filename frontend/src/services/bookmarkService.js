import api from "./api";

const bookmarkService = {
  async getAll(params = {}, signal) {
    const response = await api.get(
      "/bookmarks/",
      {
        params,
        signal,
      }
    );

    return response.data;
  },

  async getStatus(workspaceId, snippetId) {
    const response = await api.get(
      `/workspaces/${workspaceId}/snippets/${snippetId}/bookmark/`
    );

    return response.data;
  },

  async add(workspaceId, snippetId) {
    const response = await api.post(
      `/workspaces/${workspaceId}/snippets/${snippetId}/bookmark/`
    );

    return response.data;
  },

  async remove(workspaceId, snippetId) {
    await api.delete(
      `/workspaces/${workspaceId}/snippets/${snippetId}/bookmark/`
    );
  },
};

export default bookmarkService;