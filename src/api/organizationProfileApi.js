import { httpClient } from './httpClient.js';

export const organizationProfileApi = {
  identity: async () => (await httpClient.get('/organization/identity')).data,
  get: async () => (await httpClient.get('/settings/organization-profile')).data,
  update: async (payload) => (await httpClient.put('/settings/organization-profile', payload)).data,
};
