import axiosClient from './axiosClient';

export const getSousTaches = async (tacheId) => {
  const response = await axiosClient.get(`/api/taches/${tacheId}/sous-taches`);
  return response.data;
};

export const creerSousTache = async (tacheId, titre) => {
  const response = await axiosClient.post(`/api/taches/${tacheId}/sous-taches`, { titre });
  return response.data;
};

export const mettreAJourSousTache = async (id, donnees) => {
  const response = await axiosClient.put(`/api/sous-taches/${id}`, donnees);
  return response.data;
};

export const supprimerSousTache = async (id) => {
  const response = await axiosClient.delete(`/api/sous-taches/${id}`);
  return response.data;
};
