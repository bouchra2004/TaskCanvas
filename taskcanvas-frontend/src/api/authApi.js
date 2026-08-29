import axiosClient from './axiosClient';

export const login = async (email, motDePasse) => {
  const response = await axiosClient.post('/api/auth/login', { email, motDePasse });
  return response.data;
};

export const register = async (nom, email, motDePasse) => {
  const response = await axiosClient.post('/api/auth/register', { nom, email, motDePasse });
  return response.data;
};