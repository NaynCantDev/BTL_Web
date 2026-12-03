import axiosClient from './axiosClient';

const categoryApi = {
  getAll: () => axiosClient.get('/categories').then((res) => res.data),
  // ----- Người 2 (Admin quản lý loại món) -----
  create: (data) => axiosClient.post('/categories', data).then((res) => res.data),
  update: (id, data) => axiosClient.put(`/categories/${id}`, data).then((res) => res.data),
  remove: (id) => axiosClient.delete(`/categories/${id}`).then((res) => res.data),
};

export default categoryApi;
