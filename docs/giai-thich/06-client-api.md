# 06. Client – Gọi API (axios)

## `src/api/axiosClient.js`

```js
export const TOKEN_KEY = 'recipe_token';
```
Tên khóa lưu token trong `localStorage`. Để thành hằng số dùng chung, tránh gõ sai ở nhiều nơi.

```js
export const API_ORIGIN = import.meta.env.VITE_API_URL || '';
```
- Local: không có `VITE_API_URL` → chuỗi rỗng → gọi `/api/...` cùng domain, Vite proxy chuyển sang server.
- Deploy: `VITE_API_URL=https://abc.onrender.com` → gọi thẳng server đó.

```js
const axiosClient = axios.create({ baseURL: `${API_ORIGIN}/api` });
```
Tạo 1 bản axios riêng với tiền tố `/api` → gọi `axiosClient.get('/recipes')` thay vì viết đầy đủ URL.

```js
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```
**Request interceptor**: chạy *trước mỗi request*. Có token thì tự thêm header `Authorization: Bearer <token>`. Nhờ vậy cả nhóm gọi API không cần tự gắn token.

```js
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
```
**Response interceptor**: chạy *sau mỗi response*.
- Thành công → trả nguyên response.
- Lỗi **401** trong lúc **đang có token** (tức token hết hạn/không còn hợp lệ) → xóa token và phát sự kiện `auth:logout` trên `window`. `AuthContext` nghe sự kiện này để đặt `user = null` → giao diện chuyển về trạng thái Khách.
- Điều kiện "đang có token" để khi đăng nhập sai mật khẩu (cũng 401) không phát sự kiện thừa.
- Dùng sự kiện thay vì import Context vì file này không phải component React, không dùng được hook.
- `Promise.reject(error)`: vẫn ném lỗi tiếp để nơi gọi API tự hiện thông báo.
- `?.` (optional chaining): nếu `error.response` không có (mất mạng) thì không bị lỗi.

```js
export const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || 'Có lỗi xảy ra, vui lòng thử lại';
```
Lấy câu báo lỗi: ưu tiên `message` server trả về (tiếng Việt), không có thì lấy lỗi của axios, cuối cùng là câu mặc định. Cả nhóm dùng trong `catch`.

## `src/api/authApi.js`

```js
const authApi = {
  register: (data) => axiosClient.post('/auth/register', data).then((res) => res.data),
  login: (data) => axiosClient.post('/auth/login', data).then((res) => res.data),
  getMe: () => axiosClient.get('/auth/me').then((res) => res.data),
  updateMe: (data) => axiosClient.put('/auth/me', data).then((res) => res.data),
};
```
- Gom các hàm gọi API đăng nhập vào 1 object.
- `.then((res) => res.data)`: axios trả về object lớn (status, headers, data...), ta chỉ lấy phần `data` (dữ liệu server gửi) cho gọn.
- `post(url, data)`: `data` được gửi thành body JSON.

## Các file API khác (`recipeApi`, `categoryApi`, `reviewApi`, `favoriteApi`, `mealPlanApi`)

Cùng một mẫu như `authApi`. Lead viết sẵn để **thống nhất hợp đồng client ↔ server** (URL, method, tham số); người phụ trách chỉ cần gọi.

| Mẫu | Ý nghĩa |
|-----|---------|
| `axiosClient.get('/recipes', { params })` | `params` được axios đổi thành query string, vd `{ q: 'trứng' }` → `/recipes?q=trứng`. |
| `ingredients.join(',')` | Mảng `['trứng','cà chua']` → chuỗi `"trứng,cà chua"` để gửi trên URL. |
| `axiosClient.post('/recipes', formData)` | Gửi `FormData` (có file ảnh) → axios tự đặt header `multipart/form-data`. |
| `axiosClient.patch(url, { status })` | PATCH = cập nhật 1 phần (chỉ trạng thái). |
| `` `/recipes/${id}` `` | Template string chèn id vào URL. |
