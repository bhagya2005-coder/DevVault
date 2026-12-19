import api, { authApi } from "./api";

const sharingService = {
  async getSharingStatus(workspaceId, snippetId) {
    const response = await api.get(
      `/workspaces/${workspaceId}/snippets/${snippetId}/sharing/`
    );

    return response.data;
  },

  async enableSharing(workspaceId, snippetId) {
    const response = await api.post(
      `/workspaces/${workspaceId}/snippets/${snippetId}/sharing/`
    );

    return response.data;
  },

  async disableSharing(workspaceId, snippetId) {
    const response = await api.delete(
      `/workspaces/${workspaceId}/snippets/${snippetId}/sharing/`
    );

    return response.data;
  },

  async getPublicSnippet(token, signal) {
    const response = await authApi.get(
      `/public/snippets/${token}/`,
      { signal }
    );

    return response.data;
  },
};

export default sharingService;