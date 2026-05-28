import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add JWT token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Exam API functions
export const createExam = async (examData) => {
  const response = await api.post('/exams', examData);
  return response.data;
};

export const getAllExams = async () => {
  const response = await api.get('/exams');
  return response.data;
};

export const getExamById = async (id) => {
  const response = await api.get(`/exams/${id}`);
  return response.data;
};

export const updateExam = async (id, examData) => {
  const response = await api.put(`/exams/${id}`, examData);
  return response.data;
};

export const publishExam = async (id) => {
  const response = await api.post(`/exams/${id}/publish`);
  return response.data;
};

export const deleteExam = async (id) => {
  const response = await api.delete(`/exams/${id}`);
  return response.data;
};

export const getExamByRoomCode = async (roomCode) => {
  const response = await api.get(`/exams/room/${roomCode}`);
  return response.data;
};

export const getSubmissions = async (examId) => {
  const response = await api.get(`/exams/${examId}/submissions`);
  return response.data;
};

// Submission API functions
export const submitExam = async (submissionData) => {
  const response = await api.post('/submissions', submissionData);
  return response.data;
};

export const getSubmissionResult = async (submissionId) => {
  const response = await api.get(`/submissions/${submissionId}`);
  return response.data;
};

// Infraction API functions
export const recordInfraction = async (infractionData) => {
  const response = await api.post('/infractions', infractionData);
  return response.data;
};

export const getStudentInfractions = async (roomCode, studentName) => {
  const response = await api.get(`/infractions/${roomCode}/${studentName}`);
  return response.data;
};

export const getAllExamInfractions = async (roomCode) => {
  const response = await api.get(`/infractions/exam/${roomCode}`);
  return response.data;
};

// AI Chatbot API functions
export const generateQuestionWithAI = async (promptText) => {
  const response = await api.post('/ai/generate-choices', { prompt: promptText });
  return response.data;
};

export const validateExamWithAI = async (examData) => {
  const response = await api.post('/ai/validate-question', examData);
  return response.data;
};

export const chatWithAI = async (message) => {
  const response = await api.post('/ai/chat', { message });
  if (response.data && response.data.error) throw new Error(response.data.error);
  return response.data.response || response.data;
};

export default api;
