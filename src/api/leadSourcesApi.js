import { httpClient } from './httpClient.js';

export const leadSourcesApi = {
  list: async (includeInactive = false) => (
    await httpClient.get('/masters/lead-sources', { params: { includeInactive } })
  ).data,
  create: async (payload) => (await httpClient.post('/masters/lead-sources', payload)).data,
  update: async (id, payload) => (await httpClient.put(`/masters/lead-sources/${id}`, payload)).data,
  remove: async (id) => httpClient.delete(`/masters/lead-sources/${id}`),
};
