import axiosClient from './axiosClient';

export const demarrerSession = async (tacheId) => {
  const response = await axiosClient.post('/api/pomodoro/demarrer', { tacheId });
  return response.data;
};

export const arreterSession = async (sessionId) => {
  const response = await axiosClient.post(`/api/pomodoro/${sessionId}/arreter`);
  return response.data;
};

export const getStatistiques = async (tableauId) => {
  const response = await axiosClient.get('/api/pomodoro/stats', {
    params: { tableauId },
  });
  return response.data;
};