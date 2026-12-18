import api from "./api";

const organizationService = {
  async getCollections(workspaceId) {
    const response = await api.get(
      `/workspaces/${workspaceId}/collections/`
    );
    return response.data;
  },

  async createCollection(workspaceId, data) {
    const response = await api.post(
      `/workspaces/${workspaceId}/collections/`,
      data
    );
    return response.data;
  },

  async updateCollection(workspaceId, collectionId, data) {
    const response = await api.patch(
      `/workspaces/${workspaceId}/collections/${collectionId}/`,
      data
    );
    return response.data;
  },

  async deleteCollection(workspaceId, collectionId) {
    await api.delete(
      `/workspaces/${workspaceId}/collections/${collectionId}/`
    );
  },

  async getTags(workspaceId) {
    const response = await api.get(
      `/workspaces/${workspaceId}/tags/`
    );
    return response.data;
  },

  async createTag(workspaceId, data) {
    const response = await api.post(
      `/workspaces/${workspaceId}/tags/`,
      data
    );
    return response.data;
  },

  async updateTag(workspaceId, tagId, data) {
    const response = await api.patch(
      `/workspaces/${workspaceId}/tags/${tagId}/`,
      data
    );
    return response.data;
  },

  async deleteTag(workspaceId, tagId) {
    await api.delete(
      `/workspaces/${workspaceId}/tags/${tagId}/`
    );
  },
};

export default organizationService;