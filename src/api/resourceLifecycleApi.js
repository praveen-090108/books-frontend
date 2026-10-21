import { httpClient } from './httpClient.js';

export const resourceLifecycleApi = {
  availability: () => httpClient.get('/resources/availability').then((response) => response.data),
  availabilityDashboard: (releaseDays = 30) => httpClient.get('/resources/availability/dashboard', { params: { releaseDays } }).then((response) => response.data),
  exportAvailability: (resourceIds = []) => httpClient.get('/resources/availability/export', { params: { resourceIds: resourceIds.length ? resourceIds.join(',') : '-1' }, responseType: 'blob' }).then((response) => response.data),
  salaryHistory: (id) => httpClient.get(`/resources/${id}/salary-history`).then((response) => response.data),
  reviseSalary: (id, payload) => httpClient.post(`/resources/${id}/salary-revisions`, payload).then((response) => response.data),
  employmentHistory: (id) => httpClient.get(`/resources/${id}/employment-history`).then((response) => response.data),
  updateEmployment: (id, payload) => httpClient.put(`/resources/${id}/employment-status`, payload).then((response) => response.data),
  projectHistory: (id) => httpClient.get(`/resources/${id}/project-history`).then((response) => response.data),
  projectAllocations: (projectId) => httpClient.get(`/projects/${projectId}/resources`).then((response) => response.data),
  billingSummary: (projectId) => httpClient.get(`/projects/${projectId}/resources/billing-summary`).then((response) => response.data),
  scheduleRelease: (projectId, allocationId, payload) => httpClient.post(`/projects/${projectId}/resources/${allocationId}/schedule-release`, payload).then((response) => response.data),
  closeAllocation: (projectId, allocationId, payload) => httpClient.post(`/projects/${projectId}/resources/${allocationId}/close`, payload).then((response) => response.data),
};
