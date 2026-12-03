import axiosClient from './axiosClient';

// ----- Người 3 -----
const favoriteApi = {
  getAll: () => axiosClient.get('/favorites').then((res) => res.data),
  add: (recipeId) => axiosClient.post(`/favorites/${recipeId}`).then((res) => res.data),
  remove: (recipeId) => axiosClient.delete(`/favorites/${recipeId}`).then((res) => res.data),
};

export default favoriteApi;
