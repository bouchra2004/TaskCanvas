import axiosClient from './axiosClient';

export const getTemplates = async () => {
  const response = await axiosClient.get('/api/templates');
  return response.data;
};