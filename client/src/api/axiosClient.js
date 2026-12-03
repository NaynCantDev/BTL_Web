import axios from 'axios';

// Tên khóa lưu token trong localStorage
export const TOKEN_KEY = 'recipe_token';

// Local: để trống -> dùng proxy của Vite. Deploy: đặt VITE_API_URL trong .env
export const API_ORIGIN = import.meta.env.VITE_API_URL || '';

const axiosClient = axios.create({
  baseURL: `${API_ORIGIN}/api`,
});

// TRƯỚC mỗi request: tự gắn token vào header nếu đã đăng nhập
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// SAU mỗi response: nếu server báo 401 (token hết hạn/sai) -> xóa token, báo AuthContext đăng xuất
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event('auth:logout'));
    }
    return Promise.reject(error);
  }
);

// Lấy câu thông báo lỗi dễ đọc từ lỗi axios
export const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || 'Có lỗi xảy ra, vui lòng thử lại';

export default axiosClient;
