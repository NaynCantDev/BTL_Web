import axiosClient from './axiosClient';

// Mỗi hàm trả về res.data (dữ liệu server gửi về), không trả cả object response
const authApi = {
  register: (data) => axiosClient.post('/auth/register', data).then((res) => res.data),
  login: (data) => axiosClient.post('/auth/login', data).then((res) => res.data),
  getMe: () => axiosClient.get('/auth/me').then((res) => res.data),
  updateMe: (data) => axiosClient.put('/auth/me', data).then((res) => res.data),
};

export default authApi;
