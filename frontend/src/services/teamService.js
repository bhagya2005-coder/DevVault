import api from "./api";

const teamService = {
  getMembers: async (workspaceId) => {
    const response = await api.get(
      `/workspaces/${workspaceId}/members/`
    );

    return response.data;
  },

  updateRole: async (workspaceId, memberId, role) => {
    const response = await api.patch(
      `/workspaces/${workspaceId}/members/${memberId}/`,
      { role }
    );

    return response.data;
  },

  removeMember: async (workspaceId, memberId) => {
    await api.delete(
      `/workspaces/${workspaceId}/members/${memberId}/`
    );
  },

  getInvitations: async (workspaceId) => {
    const response = await api.get(
      `/workspaces/${workspaceId}/invitations/`
    );

    return response.data;
  },

  invite: async (workspaceId, data) => {
    const response = await api.post(
      `/workspaces/${workspaceId}/invitations/`,
      data
    );

    return response.data;
  },

  cancelInvitation: async (workspaceId, invitationId) => {
    await api.delete(
      `/workspaces/${workspaceId}/invitations/${invitationId}/`
    );
  },

  getInvitation: async (token) => {
    const response = await api.get(
      `/invitations/${token}/`
    );

    return response.data;
  },

  acceptInvitation: async (token) => {
    const response = await api.post(
      `/invitations/${token}/accept/`
    );

    return response.data;
  },
};

export default teamService;