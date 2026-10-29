import { httpClient } from './httpClient.js';

export const ledgerReportsApi = {
  parties: (partyType, search = '') => httpClient.get('/reports/ledger/parties', { params: { partyType, search } }).then((r) => r.data),
  statement: (params) => httpClient.get('/reports/ledger/statement', { params }).then((r) => r.data),
  print: (params) => httpClient.get('/reports/ledger/print', { params, responseType: 'blob' }),
  download: (format, params) => httpClient.get(`/reports/ledger/${format}`, { params, responseType: 'blob' }),
};
