import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Añadir token a cada request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth endpoints
export const authAPI = {
  loginGoogle: (token: string) => api.post('/auth/google', { token }),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (data: any) => api.put('/auth/me', data),
  acceptTerms: (userId: string) => api.post(`/auth/users/${userId}/accept-terms`),
};

// Apps endpoints
export const appsAPI = {
  getAll: () => api.get('/apps'),
  getMyApps: () => api.get('/apps/my-apps'),
  getById: (id: string) => api.get(`/apps/${id}`),
  create: (data: any) => api.post('/apps', data),
  update: (id: string, data: any) => api.put(`/apps/${id}`, data),
  delete: (id: string) => api.delete(`/apps/${id}`),
  getAvailable: () => api.get('/apps/available'),
  getSessions: (appId: string) => api.get(`/apps/${appId}/sessions`),
  getTestersForApp: (appId: string) => api.get(`/apps/${appId}/testers`),
  getFeedbacksForTester: (appId: string, testerId: string) =>
    api.get(`/apps/${appId}/testers/${testerId}/comments`),
  markFeedbacksDelivered: (appId: string, testerId: string) =>
    api.post(`/apps/${appId}/testers/${testerId}/comments/delivered`),
  markFeedbackRead: (appId: string, testerId: string, commentId: string) =>
    api.post(`/apps/${appId}/testers/${testerId}/comments/${commentId}/read`),
  markFeedbackSeenByDeveloper: (feedbackId: string) =>
    api.patch(`/apps/feedback/${feedbackId}/seen-by-developer`),
  replyToFeedback: (feedbackId: string, reply: string) =>
    api.patch(`/apps/feedback/${feedbackId}/reply`, { reply }),
  requestTester: (appId: string, email: string, name?: string) =>
    api.post(`/apps/${appId}/testers/request`, { email, name }),
  approveTesterRequest: (appId: string, requestId: string) =>
    api.patch(`/apps/${appId}/testers/${requestId}/approve`),
};

// Testers endpoints
export const testersAPI = {
  getAvailable: (appId: string) => api.get(`/testers/available/${appId}`),
  getMySessions: () => api.get('/testers/my-sessions'),
  createSession: (appId: string, testerId: string) =>
    api.post('/testers/sessions', { appId, testerId }),
  sendFeedback: (sessionId: string, feedback: string) =>
    api.post(`/testers/sessions/${sessionId}/feedback`, { feedback }),
  joinApp: (appId: string) => api.post(`/testers/join/${appId}`),
};

export default api;
