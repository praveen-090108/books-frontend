import { httpClient } from './httpClient.js';

export const bankAccountsApi = {
  list: async (includeInactive = false) => (await httpClient.get('/masters/bank-accounts', { params: { includeInactive } })).data,
  create: async (payload) => (await httpClient.post('/masters/bank-accounts', payload)).data,
  update: async (id, payload) => (await httpClient.put(`/masters/bank-accounts/${id}`, payload)).data,
  setStatus: async (id, active) => (await httpClient.patch(`/masters/bank-accounts/${id}/status`, null, { params: { active } })).data,
  remove: async (id) => httpClient.delete(`/masters/bank-accounts/${id}`),
  overview: async (asOf) => (await httpClient.get('/bank-balances/overview', { params: asOf ? { asOf } : {} })).data,
  details: async (id, params = {}) => (await httpClient.get(`/bank-balances/accounts/${id}`, { params })).data,
  initializeOpening: async (id, payload) => (await httpClient.post(`/bank-balances/accounts/${id}/opening-balance`, payload)).data,
  transfers: async () => (await httpClient.get('/bank-balances/transfers')).data,
  transfer: async (payload) => (await httpClient.post('/bank-balances/transfers', payload)).data,
  reverseTransfer: async (id, reason) => httpClient.post(`/bank-balances/transfers/${id}/reverse`, { reason }),
  reconciliation: async () => (await httpClient.get('/bank-balances/reconciliation')).data,
};
