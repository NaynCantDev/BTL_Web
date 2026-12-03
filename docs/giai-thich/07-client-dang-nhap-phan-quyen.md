# 07. Client – Context người dùng & phân quyền route

## Vì sao thông tin đăng nhập dùng **Context** (không dùng Redux)?

- Dữ liệu nhỏ, ít thay đổi (chỉ đổi khi đăng nhập/đăng xuất/sửa hồ sơ), nhưng **gần như mọi component đều cần đọc** (Navbar, route bảo vệ, nút sửa/xóa...).
- Context có sẵn trong React, không cần thư viện thêm → đơn giản.
- Redux Toolkit để dành cho thực đơn tuần – dữ liệu phức tạp, nhiều thao tác thêm/sửa/xóa ô, có selector tính danh sách đi chợ.

## Sơ đồ luồng

```
[Mở web] → AuthProvider: có token trong localStorage?
      ├─ Không → user = null (Khách), loading = false
      └─ Có    → GET /api/auth/me
                  ├─ 200 → user = {...}  (đã đăng nhập)
                  └─ 401 → xóa token, user = null

[Đăng nhập] LoginPage → login(email, pw) → POST /api/auth/login
      → lưu token vào localStorage, setUser(user)
      → GuestRoute thấy có user → tự chuyển về trang trước đó / trang chủ / /admin

[Vào route bảo vệ] ProtectedRoute
      ├─ loading → hiện "Đang kiểm tra đăng nhập..."
      ├─ chưa đăng nhập → /login (nhớ trang muốn vào)
      ├─ sai vai trò → /403
      └─ hợp lệ → hiện trang

[Token hết hạn] API trả 401 → axiosClient xóa token, phát 'auth:logout'
      → AuthProvider setUser(null) → ProtectedRoute đẩy về /login
```

## `src/context/AuthContext.jsx`

```jsx
export const AuthContext = createContext(null);
```
Tạo "kênh" Context. Giá trị mặc định `null` (dùng để phát hiện dùng sai chỗ – xem `useAuth`).

```jsx
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
```
- `children`: toàn bộ component nằm bên trong `<AuthProvider>` (tức cả ứng dụng).
- `user`: thông tin người đăng nhập, `null` = Khách.
- `loading`: ban đầu `true` vì chưa biết token cũ còn dùng được không. Nếu không có biến này, khi F5 ở trang `/profile`, trong tích tắc `user = null` → bị đẩy về `/login` dù vẫn đang đăng nhập.

```jsx
useEffect(() => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) {
    setLoading(false);
    return;
  }
  authApi
    .getMe()
    .then((data) => setUser(data.user))
    .catch(() => localStorage.removeItem(TOKEN_KEY))
    .finally(() => setLoading(false));
}, []);
```
- `useEffect(..., [])`: chạy **1 lần** khi ứng dụng mở.
- Không có token → là Khách, kết thúc loading.
- Có token → hỏi server `/auth/me`:
  - thành công → lưu `user`;
  - lỗi (token hết hạn) → xóa token;
  - `finally` → dù thành công hay lỗi đều tắt loading.

```jsx
useEffect(() => {
  const handleForceLogout = () => setUser(null);
  window.addEventListener('auth:logout', handleForceLogout);
  return () => window.removeEventListener('auth:logout', handleForceLogout);
}, []);
```
- Nghe sự kiện `auth:logout` do `axiosClient` phát khi gặp 401 → đặt `user = null`.
- Hàm `return` là **cleanup**: gỡ lắng nghe khi component bị hủy, tránh nghe trùng nhiều lần.

```jsx
const saveSession = (data) => {
  localStorage.setItem(TOKEN_KEY, data.token);
  setUser(data.user);
  return data.user;
};
```
Dùng chung cho đăng nhập và đăng ký: lưu token (để F5 không mất đăng nhập) + cập nhật state (để giao diện đổi ngay).

```jsx
const login = async (email, password) => {
  const data = await authApi.login({ email, password });
  return saveSession(data);
};
```
Gọi API; nếu sai mật khẩu, `authApi.login` ném lỗi → lỗi được ném tiếp ra `LoginPage` để hiện thông báo.

```jsx
const register = async (name, email, password) => { ... saveSession(data) };
```
Tương tự, đăng ký xong đăng nhập luôn.

```jsx
const logout = () => {
  localStorage.removeItem(TOKEN_KEY);
  setUser(null);
};
```
Đăng xuất phía client: xóa token + xóa user. (JWT không lưu ở server nên không cần gọi API.)

```jsx
const updateProfile = async (formValues) => {
  const data = await authApi.updateMe(formValues);
  setUser(data.user);
  return data.user;
};
```
Sửa hồ sơ xong cập nhật lại `user` → tên mới hiện ngay trên Navbar.

```jsx
const value = {
  user, loading,
  isAuthenticated: !!user,
  isAdmin: user?.role === 'admin',
  login, register, logout, updateProfile,
};
return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
```
- `!!user`: đổi sang `true/false`.
- `user?.role`: nếu `user` là `null` thì trả `undefined`, không lỗi.
- `Provider value={value}`: mọi component con đọc được `value` qua `useAuth()`.

## `src/hooks/useAuth.js` (custom hook)

```js
export default function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth phải được dùng bên trong <AuthProvider>');
  }
  return context;
}
```
- Gói `useContext(AuthContext)` thành 1 hook ngắn gọn: `const { user, logout } = useAuth();`.
- Nếu ai dùng ngoài `AuthProvider` → `context` là `null` → báo lỗi rõ ràng thay vì lỗi khó hiểu "cannot read property of null".

## `src/routes/ProtectedRoute.jsx`

```jsx
export function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();
```
- `roles`: tùy chọn, mảng vai trò được phép, vd `['admin']`. Không truyền = chỉ cần đăng nhập.
- `useLocation()`: lấy URL hiện tại.

```jsx
  if (loading) return <Loading text="Đang kiểm tra đăng nhập..." />;
```
Đang hỏi server → chưa quyết định gì cả, chỉ hiện loading.

```jsx
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
```
- Chưa đăng nhập → chuyển sang `/login`.
- `replace`: thay trang hiện tại trong lịch sử → bấm Back không quay lại trang bị chặn.
- `state={{ from: location }}`: gửi kèm trang người dùng định vào, để đăng nhập xong quay lại đúng chỗ.

```jsx
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/403" replace />;
  }
```
Đăng nhập rồi nhưng vai trò không nằm trong danh sách → trang 403.

```jsx
  return <Outlet />;
```
Hợp lệ → `<Outlet />` hiển thị route con (trang thật).

### `GuestRoute`

```jsx
export function GuestRoute() {
  ...
  if (user) {
    const defaultPage = user.role === 'admin' ? '/admin' : '/';
    const from = location.state?.from?.pathname || defaultPage;
    return <Navigate to={from} replace />;
  }
  return <Outlet />;
}
```
- Bọc `/login`, `/register`: người đã đăng nhập vào đây sẽ bị chuyển đi.
- Đây cũng là chỗ **chuyển trang sau khi đăng nhập thành công**: `login()` đặt `user` → `GuestRoute` render lại → thấy có `user` → chuyển về `from` (trang trước đó) hoặc mặc định (admin → `/admin`, thành viên → `/`).

> Lưu ý: chặn ở client chỉ để **trải nghiệm** (ẩn trang). Bảo mật thật nằm ở server (`protect`, `authorize`, kiểm tra chủ sở hữu). Người dùng có thể sửa code client, nhưng không thể vượt qua kiểm tra ở API.

## `src/routes/AppRoutes.jsx` – sơ đồ route

```jsx
<Routes>
  <Route element={<Layout />}>
```
Route "cha" không có `path`, chỉ có `element={<Layout />}` → mọi trang con đều có Navbar + Footer; trang con hiện ở vị trí `<Outlet />` trong Layout.

```jsx
<Route path="/" element={<HomePage />} />
<Route path="/recipes" element={<RecipeListPage />} />
<Route path="/recipes/:id" element={<RecipeDetailPage />} />
```
Trang công khai. `:id` là tham số động, đọc bằng `useParams()`.

```jsx
<Route element={<GuestRoute />}>
  <Route path="/login" ... />
  <Route path="/register" ... />
</Route>
```
Route "cha" là `GuestRoute` → 2 trang con chỉ dành cho Khách.

```jsx
<Route element={<ProtectedRoute />}>
  <Route path="/profile" ... />  ... <Route path="/recipes/new" ... /> ...
</Route>
```
Mọi trang con cần đăng nhập. `/recipes/new` không bị nhầm với `/recipes/:id` vì React Router ưu tiên đường dẫn cố định.

```jsx
<Route path="/admin" element={<ProtectedRoute roles={['admin']} />}>
  <Route index element={<AdminDashboard />} />
  <Route path="recipes" element={<AdminRecipesPage />} />
  ...
</Route>
```
- Chỉ admin. `index` = trang mặc định khi vào đúng `/admin`.
- `path="recipes"` (không có `/` đầu) là đường dẫn tương đối → `/admin/recipes`.

```jsx
<Route path="/403" element={<ForbiddenPage />} />
<Route path="*" element={<NotFoundPage />} />
```
`*` khớp mọi URL không có ở trên → trang 404.

### Bảng tổng hợp route

| Đường dẫn | Trang | Ai vào được | Người làm |
|-----------|-------|-------------|-----------|
| `/` | HomePage | Tất cả | Lead |
| `/recipes` | RecipeListPage | Tất cả | Lead (cơ bản) + Người 2 |
| `/recipes/:id` | RecipeDetailPage | Tất cả | Lead (cơ bản) + Người 3, 4, 5 |
| `/login`, `/register` | LoginPage, RegisterPage | Chỉ Khách | Lead |
| `/profile` | ProfilePage | Thành viên, Admin | Lead |
| `/favorites` | FavoritesPage | Thành viên, Admin | Người 3 |
| `/my-recipes` | MyRecipesPage | Thành viên, Admin | Người 4 |
| `/recipes/new`, `/recipes/:id/edit` | RecipeFormPage | Thành viên, Admin | Người 4 |
| `/meal-plan`, `/shopping-list` | MealPlanPage, ShoppingListPage | Thành viên, Admin | Người 5 |
| `/admin` | AdminDashboard | Admin | Lead (+ Người 3 phần top) |
| `/admin/recipes` | AdminRecipesPage | Admin | Người 4 |
| `/admin/reviews` | AdminReviewsPage | Admin | Người 3 |
| `/admin/categories` | AdminCategoriesPage | Admin | Người 2 |
| `/403`, `*` | ForbiddenPage, NotFoundPage | Tất cả | Lead |
