# 05. Client – khởi động ứng dụng React

## `client/package.json`

| Mục | Ý nghĩa |
|-----|---------|
| `"type": "module"` | Dùng cú pháp `import/export` (ES Module). |
| `"dev": "vite"` | `npm run dev` → chạy web ở `http://localhost:5173`, sửa code tự cập nhật. |
| `"build": "vite build"` | Đóng gói ra thư mục `dist/` để deploy (Vercel/Netlify). |
| `"preview"` | Chạy thử bản đã build. |
| `react`, `react-dom` | Thư viện React. |
| `react-router-dom` | Điều hướng nhiều trang (route). |
| `@reduxjs/toolkit`, `react-redux` | Redux Toolkit – quản lý state thực đơn tuần (Người 5). |
| `axios` | Gọi API, hỗ trợ interceptor (tự gắn token). |
| `vite`, `@vitejs/plugin-react` | Công cụ chạy/đóng gói, hỗ trợ JSX. |

## `client/vite.config.js`

```js
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
      '/uploads': 'http://localhost:5000',
    },
  },
});
```
- `plugins: [react()]`: cho Vite hiểu JSX và hỗ trợ cập nhật nóng.
- `port: 5173`: cổng chạy client.
- `proxy`: khi client gọi `/api/...` hoặc `/uploads/...`, Vite **chuyển tiếp** sang server Express cổng 5000. Nhờ vậy khi chạy local không cần cấu hình địa chỉ server, không bị lỗi CORS.

## `client/.env.example`

`VITE_API_URL`: chỉ cần khi deploy – địa chỉ server trên Render. Biến của Vite **phải bắt đầu bằng `VITE_`** thì mới đọc được trong code (`import.meta.env.VITE_API_URL`).

## `client/index.html`

| Dòng | Ý nghĩa |
|------|---------|
| `<html lang="vi">` | Khai báo tiếng Việt (trình duyệt, công cụ đọc màn hình đọc đúng). |
| `<meta charset="UTF-8">` | Hiển thị đúng tiếng Việt có dấu. |
| `<meta name="viewport" ...>` | Bắt buộc để giao diện co giãn đúng trên **điện thoại**. |
| `<meta name="description">` | Mô tả trang (hiện trên Google). |
| `<meta name="theme-color">` | Màu thanh trình duyệt trên điện thoại (cam, trùng màu chủ đạo). |
| `<link rel="icon" href="/favicon.svg">` | Icon tab, file nằm trong `client/public/`. |
| `preconnect` + `fonts.googleapis.com` | Tải font **Be Vietnam Pro** – font hỗ trợ tiếng Việt đẹp. `preconnect` giúp tải nhanh hơn. |
| `<title>` | Tiêu đề tab. |
| `<noscript>` | Hiện thông báo nếu trình duyệt tắt JavaScript. |
| `<div id="root">` | Chỗ React "gắn" toàn bộ giao diện vào. |
| `<script type="module" src="/src/main.jsx">` | Điểm bắt đầu chạy code React. |

## `client/src/main.jsx`

```jsx
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
```
- `createRoot(...).render(...)`: vẽ ứng dụng vào `<div id="root">`.
- `React.StrictMode`: chế độ kiểm tra khi dev (cảnh báo code không an toàn). Ở chế độ này `useEffect` chạy 2 lần khi dev – bình thường, bản build không bị.
- `<Provider store={store}>`: cung cấp Redux store cho mọi component (dùng được `useSelector`, `useDispatch`).
- `<BrowserRouter>`: bật điều hướng theo URL.
- `<AuthProvider>`: cung cấp thông tin đăng nhập. Đặt **bên trong** `BrowserRouter` để sau này cần có thể dùng hook của router.
- `import './index.css'`: nạp style chung một lần cho cả ứng dụng.

Thứ tự lồng: ngoài cùng là thứ mà các lớp bên trong cần dùng.

## `client/src/App.jsx`

```jsx
function App() {
  return <AppRoutes />;
}
```
Component gốc, chỉ hiển thị bảng route. Tách route ra `routes/AppRoutes.jsx` để nhìn vào là thấy **sơ đồ route** (dùng cho báo cáo).
