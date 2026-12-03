import axiosClient from './axiosClient';

const recipeApi = {
  // ----- Đã dùng sẵn (Lead) -----
  getAll: (params) => axiosClient.get('/recipes', { params }).then((res) => res.data),
  getById: (id) => axiosClient.get(`/recipes/${id}`).then((res) => res.data),

  // ----- Người 2 -----
  // ingredients: mảng tên nguyên liệu, vd ['trứng gà', 'cà chua']
  searchByIngredients: (ingredients) =>
    axiosClient
      .get('/recipes/search-by-ingredients', { params: { ingredients: ingredients.join(',') } })
      .then((res) => res.data),

  // ----- Người 3 -----
  getTopRated: (limit = 10) =>
    axiosClient.get('/recipes/top-rated', { params: { limit } }).then((res) => res.data),

  // ----- Người 4 ----- (formData là đối tượng FormData, axios tự đặt multipart/form-data)
  getMine: () => axiosClient.get('/recipes/mine').then((res) => res.data),
  create: (formData) => axiosClient.post('/recipes', formData).then((res) => res.data),
  update: (id, formData) => axiosClient.put(`/recipes/${id}`, formData).then((res) => res.data),
  remove: (id) => axiosClient.delete(`/recipes/${id}`).then((res) => res.data),
  getAllForAdmin: (status) =>
    axiosClient.get('/recipes/admin/all', { params: { status } }).then((res) => res.data),
  updateStatus: (id, status) =>
    axiosClient.patch(`/recipes/${id}/status`, { status }).then((res) => res.data),
};

export default recipeApi;
