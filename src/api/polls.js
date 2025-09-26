import api from './client';

export const pollsApi = {
  // Create a new poll
  createPoll: async (pollData) => {
    const response = await api.post('/polls', pollData);
    return response.data;
  },

  // Get poll by code
  getPoll: async (code) => {
    const response = await api.get(`/polls/${code}`);
    return response.data;
  },

  // Add question to poll
  addQuestion: async (code, questionData) => {
    const response = await api.post(`/polls/${code}/questions`, questionData);
    return response.data;
  },

  // Register student for poll
  registerStudent: async (code, studentData) => {
    const response = await api.post(`/polls/${code}/students`, studentData);
    return response.data;
  },

  // Get poll results
  getResults: async (code, questionId = null) => {
    const params = questionId ? { questionId } : {};
    const response = await api.get(`/polls/${code}/results`, { params });
    return response.data;
  }
};