import { httpClient } from './httpClient.js';
export const platformApi = {
  dashboard: async () => (await httpClient.get('/platform/dashboard')).data,
  organizations: async (params = {}) => (await httpClient.get('/platform/organizations', { params })).data,
  resendVerification: async (organizationId) => (await httpClient.post(`/platform/organizations/${organizationId}/resend-verification`)).data,
};
