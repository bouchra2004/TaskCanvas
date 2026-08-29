import axiosClient from './axiosClient';

export const getTableaux = async () => {
  const response = await axiosClient.get('/api/tableaux');
  return response.data;
};

export const getTableauById = async (id) => {
  const response = await axiosClient.get(`/api/tableaux/${id}`);
  return response.data;
};

export const creerTableau = async (tableau) => {
  const response = await axiosClient.post('/api/tableaux', tableau);
  return response.data;
};

export const mettreAJourStructure = async (id, structure) => {
  const response = await axiosClient.put(`/api/tableaux/${id}`, { structure });
  return response.data;
};