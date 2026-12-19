import api from "./api";

const collaborationService = {
  async getComments(workspaceId, snippetId) {
    const response = await api.get(
      `/workspaces/${workspaceId}/snippets/${snippetId}/comments/`
    );

    return response.data;
  },

  async createComment(
    workspaceId,
    snippetId,
    data
  ) {
    const response = await api.post(
      `/workspaces/${workspaceId}/snippets/${snippetId}/comments/`,
      data
    );

    return response.data;
  },

  async updateComment(
    workspaceId,
    snippetId,
    commentId,
    data
  ) {
    const response = await api.patch(
      `/workspaces/${workspaceId}/snippets/${snippetId}/comments/${commentId}/`,
      data
    );

    return response.data;
  },

  async deleteComment(
    workspaceId,
    snippetId,
    commentId
  ) {
    await api.delete(
      `/workspaces/${workspaceId}/snippets/${snippetId}/comments/${commentId}/`
    );
  },
};

export default collaborationService;