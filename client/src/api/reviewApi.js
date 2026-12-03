import axiosClient from './axiosClient';

// ----- Người 3 -----
const reviewApi = {
  getByRecipe: (recipeId) => axiosClient.get(`/reviews/recipe/${recipeId}`).then((res) => res.data),
  create: (recipeId, data) =>
    axiosClient.post(`/reviews/recipe/${recipeId}`, data).then((res) => res.data),
  update: (id, data) => axiosClient.put(`/reviews/${id}`, data).then((res) => res.data),
  remove: (id) => axiosClient.delete(`/reviews/${id}`).then((res) => res.data),
  // Admin
  getAll: () => axiosClient.get('/reviews').then((res) => res.data),
  setVisibility: (id, isHidden) =>
    axiosClient.patch(`/reviews/${id}/visibility`, { isHidden }).then((res) => res.data),
};

export default reviewApi;
