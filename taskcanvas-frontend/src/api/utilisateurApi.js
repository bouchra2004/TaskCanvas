import axiosClient from './axiosClient';

export const getUtilisateurs = async () => {
  const response = await axiosClient.get('/api/utilisateurs');
  return response.data;
};