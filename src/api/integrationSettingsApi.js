import { httpClient } from './httpClient.js';

export const integrationSettingsApi = {
  email: async () => (await httpClient.get('/settings/integrations/email')).data,
  saveEmail: async (payload) => (await httpClient.put('/settings/integrations/email', payload)).data,
  testEmail: async () => (await httpClient.post('/settings/integrations/email/test')).data,
  s3: async () => (await httpClient.get('/settings/integrations/s3')).data,
  saveS3: async (payload) => (await httpClient.put('/settings/integrations/s3', payload)).data,
  testS3: async () => (await httpClient.post('/settings/integrations/s3/test')).data,
};
