import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 120000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => Promise.reject(err)
);

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
};

export const rfpAPI = {
  upload: (formData) => api.post('/rfp/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  list: () => api.get('/rfp'),
  get: (id) => api.get(`/rfp/${id}`),
  status: (id) => api.get(`/rfp/${id}/status`),
  delete: (id) => api.delete(`/rfp/${id}`),
};

export const proposalAPI = {
  list: () => api.get('/proposals'),
  get: (id) => api.get(`/proposals/${id}`),
  getByRfp: (rfpId) => api.get(`/proposals/rfp/${rfpId}`),
  getEstimation: (rfpId) => api.get(`/proposals/rfp/${rfpId}/estimation`),
  update: (id, data) => api.patch(`/proposals/${id}`, data),
  approve: (id) => api.post(`/proposals/${id}/approve`),
  reject: (id) => api.post(`/proposals/${id}/reject`),
};

export const agentAPI = {
  chat: (data) => api.post('/agents/chat', data),
  stats: () => api.get('/agents/stats'),
};

export default api;
