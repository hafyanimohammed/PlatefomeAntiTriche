import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

/** Origin without /api (OAuth redirect hits Spring directly) */
const BACKEND_ORIGIN = import.meta.env.VITE_BACKEND_ORIGIN || 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add JWT token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API functions
export const register = (data) => api.post('/auth/register', data).then(res => res.data);
export const login = (data) => api.post('/auth/login', data).then(res => res.data);
export const updateProfile = (data) => api.post('/auth/profile', data).then(res => res.data);
export const getCurrentUser = () => api.get('/auth/me').then(res => res.data);

/** Full-page redirect URL to start Google OAuth (role used only for new accounts). */
export const getGoogleOAuthStartUrl = (role = 'STUDENT') =>
  `${BACKEND_ORIGIN}/api/auth/oauth2/google/start?role=${encodeURIComponent(role)}`;

// Exam API functions
export const createExam = (data) => api.post('/exams', data).then(res => res.data);
export const getAllExams = () => api.get('/exams').then(res => res.data);
export const getExamById = (id) => api.get(`/exams/${id}`).then(res => res.data);
export const publishExam = (id) => api.put(`/exams/${id}/publish`).then(res => res.data);
export const deleteExam = (id) => api.delete(`/exams/${id}`).then(res => res.data);
export const getExamByRoomCode = (code) => api.get(`/exams/room/${code}`).then(res => res.data);
export const submitExam = (data) => api.post('/submissions', data).then(res => res.data);
export const getSubmissions = (examId) => api.get(`/exams/${examId}/submissions`).then(res => res.data);
export const getSubmissionResult = (submissionId) => api.get(`/submissions/${submissionId}`).then(res => res.data);

export default api;
