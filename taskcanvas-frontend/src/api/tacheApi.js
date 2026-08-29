import axiosClient from './axiosClient';

export const getTachesByTableau = async (tableauId) => {
  const response = await axiosClient.get('/api/taches', {
    params: { tableauId },
  });
  return response.data;
};

export const creerTache = async (tache) => {
  const response = await axiosClient.post('/api/taches', tache);
  return response.data;
};

export const mettreAJourTache = async (id, tache) => {
  const response = await axiosClient.put(`/api/taches/${id}`, tache);
  return response.data;
};