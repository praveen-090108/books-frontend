import { httpClient } from './httpClient.js';
export const authApi = {
  login: async (payload) => (await httpClient.post('/auth/login', payload)).data,
  session: async () => (await httpClient.get('/auth/session')).data,
  platformLogin: async (payload) => (await httpClient.post('/auth/platform/login', payload)).data,
  forgotPassword: async (email) => (await httpClient.post('/auth/forgot-password', { email })).data,
  resetPassword: async (token, password) => (await httpClient.post('/auth/reset-password', { token, password })).data,
  registerOrganization: async (payload) => (await httpClient.post('/auth/register-organization', payload)).data,
  verifyEmail: async (token) => (await httpClient.post('/auth/verify-email', { token })).data,
  resendVerification: async (email) => (await httpClient.post('/auth/resend-verification', { email })).data,
  validateInvitation: async (token) => (await httpClient.get('/auth/invitations/validate', { params: { token } })).data,
  acceptInvitation: async (token, password) => (await httpClient.post('/auth/invitations/accept', { token, password })).data,
  changePassword: async (currentPassword, newPassword) => httpClient.post('/auth/change-password', { currentPassword, newPassword }),
};
export const usersApi = {
  list: async ({ search = '', page = 0, size = 200 } = {}) => (await httpClient.get('/settings/users', { params: { search, page, size, sort: 'name,asc' } })).data,
  create: async (payload) => (await httpClient.post('/settings/users', payload)).data,
  update: async (id, payload) => (await httpClient.put(`/settings/users/${id}`, payload)).data,
  remove: async (id) => httpClient.delete(`/settings/users/${id}`),
  resendInvitation: async (id) => (await httpClient.post(`/settings/users/${id}/resend-invitation`)).data,
  cancelInvitation: async (id) => httpClient.post(`/settings/users/${id}/cancel-invitation`),
};
export const resourceUsersApi = {
  dropdown: async () => (await httpClient.get('/resources/dropdown')).data,
  loginProfile: async (id) => (await httpClient.get(`/resources/${id}/login-profile`)).data,
  reportingManagers: async (department, excludeResourceId) => (await httpClient.get('/resources/reporting-managers', {
    params: { department, excludeResourceId: excludeResourceId || undefined },
  })).data,
  salesPersons: async () => (await httpClient.get('/resources/sales-persons')).data,
};
