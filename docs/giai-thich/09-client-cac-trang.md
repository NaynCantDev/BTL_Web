# 09. Client – Các trang Lead làm

## `pages/auth/LoginPage.jsx`

```jsx
const { login } = useAuth();
const [form, setForm] = useState({ email: '', password: '' });
const [error, setError] = useState('');
const [submitting, setSubmitting] = useState(false);
```
- Lấy hàm `login` từ Context.
- `form`: giá trị 2 ô nhập (controlled input – React giữ giá trị).
- `error`: câu báo lỗi đang hiện.
- `submitting`: đang gửi → khóa nút để tránh bấm nhiều lần.

```jsx
const handleChange = (e) => {
  setForm({ ...form, [e.target.name]: e.target.value });
};
```
Một hàm dùng cho mọi ô: `...form` giữ các ô khác, `[e.target.name]` là tên ô đang gõ (`email` hoặc `password`, lấy từ thuộc tính `name` của input).

```jsx
const handleSubmit = async (e) => {
  e.preventDefault();
```
Chặn hành vi mặc định của form (tải lại trang).

```jsx
  if (!form.email || !form.password) { setError('...'); return; }
```
Kiểm tra nhanh ở client cho phản hồi tức thì.

```jsx
  setSubmitting(true);
  try {
    await login(form.email, form.password);
  } catch (err) {
    setError(getErrorMessage(err));
    setSubmitting(false);
  }
```
- Gọi `login`. Thành công thì **không cần tự chuyển trang**: `GuestRoute` thấy có user sẽ tự chuyển (về trang định vào trước đó, hoặc `/admin` cho admin).
- Thất bại → hiện câu lỗi server trả về ("Email hoặc mật khẩu không đúng") và mở lại nút.

```jsx
<form className="card auth-card" onSubmit={handleSubmit} noValidate>
```
`noValidate`: tắt kiểm tra mặc định của trình duyệt để dùng thông báo tiếng Việt của mình.

```jsx
{error && <div className="alert alert-error">{error}</div>}
```
Có lỗi mới hiện khung báo lỗi.

```jsx
<label htmlFor="email">Email</label>
<input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} />
```
- `htmlFor` ↔ `id`: bấm vào nhãn thì con trỏ nhảy vào ô.
- `autoComplete`: trình duyệt gợi ý email/mật khẩu đã lưu.
- `value` + `onChange`: controlled input.

```jsx
<button type="submit" disabled={submitting}>{submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}</button>
```
Đổi chữ và khóa nút khi đang gửi.

## `pages/auth/RegisterPage.jsx`

```js
const validate = ({ name, email, password, confirmPassword }) => {
  if (!name.trim()) return 'Vui lòng nhập họ tên';
  if (!/^\S+@\S+\.\S+$/.test(email)) return 'Email không hợp lệ';
  if (password.length < 6) return 'Mật khẩu tối thiểu 6 ký tự';
  if (password !== confirmPassword) return 'Mật khẩu nhập lại không khớp';
  return '';
};
```
Hàm kiểm tra dữ liệu, trả về câu lỗi đầu tiên gặp phải hoặc chuỗi rỗng nếu hợp lệ. Biểu thức email giống ở server. Server vẫn kiểm tra lại (không tin client).

Phần còn lại giống `LoginPage`: gọi `register(...)`, thành công thì `GuestRoute` tự chuyển trang, lỗi (vd 409 trùng email) thì hiện thông báo. `.trim()` để bỏ khoảng trắng thừa trước khi gửi.

`<div className="form-row">`: đặt 2 ô mật khẩu cạnh nhau trên máy tính, xếp dọc trên điện thoại (CSS).

## `pages/user/ProfilePage.jsx`

```jsx
const { user, updateProfile } = useAuth();
const [name, setName] = useState(user.name);
const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
const [message, setMessage] = useState({ type: '', text: '' });
```
- Trang nằm trong `ProtectedRoute` nên chắc chắn có `user`.
- `name` khởi tạo bằng tên hiện tại.
- `message.type` là `'success'` hoặc `'error'` → ghép thành class `alert-success` / `alert-error`.

```js
const data = { name };
if (passwords.newPassword) {
  data.currentPassword = passwords.currentPassword;
  data.newPassword = passwords.newPassword;
}
```
Chỉ gửi mật khẩu khi người dùng thực sự muốn đổi.

```js
await updateProfile(data);
setPasswords({ currentPassword: '', newPassword: '' });
setMessage({ type: 'success', text: 'Đã cập nhật thông tin' });
```
Thành công: Context cập nhật `user` (Navbar đổi tên ngay), xóa trắng ô mật khẩu, báo thành công.

```jsx
<div className="avatar">{user.name.charAt(0).toUpperCase()}</div>
```
Avatar là chữ cái đầu của tên, viết hoa.

```jsx
<span className={`badge ${user.role === 'admin' ? 'badge-danger' : ''}`}>{ROLE_LABELS[user.role]}</span>
```
Nhãn vai trò tiếng Việt; admin có màu đỏ.

## `pages/HomePage.jsx`

```jsx
const FEATURES = [ { icon, title, text }, ... ];
```
Dữ liệu 3 ô giới thiệu, để ngoài component vì không đổi (không tạo lại mỗi lần render).

```jsx
useEffect(() => {
  recipeApi
    .getAll()
    .then((data) => setRecipes(data.slice(0, 6)))
    .catch((err) => setError(getErrorMessage(err)))
    .finally(() => setLoading(false));
}, []);
```
Khi mở trang: lấy danh sách món, `slice(0, 6)` lấy 6 món đầu (mới nhất). Mẫu "loading / error / data" này cả nhóm có thể dùng lại.

```jsx
{user ? `Xin chào ${user.name}! ` : ''}
...
{user ? <Link to="/recipes/new">Đăng món của bạn</Link> : <Link to="/register">Tham gia miễn phí</Link>}
```
Nội dung thay đổi theo đăng nhập/chưa.

```jsx
{loading && <Loading />}
{error && <div className="alert alert-error">{error}</div>}
{!loading && !error && recipes.length === 0 && <p>Chưa có công thức nào...</p>}
<div className="grid">{recipes.map((r) => <RecipeCard key={r._id} recipe={r} />)}</div>
```
Hiển thị theo 4 trạng thái: đang tải, lỗi, rỗng, có dữ liệu. `key={r._id}` bắt buộc khi render danh sách.

## `pages/ForbiddenPage.jsx`, `pages/NotFoundPage.jsx`

Trang báo lỗi 403 (không đủ quyền) và 404 (không có trang), kèm nút về trang chủ (`<Link to="/">`).

## `pages/recipes/RecipeListPage.jsx` (bản cơ bản)

Giống phần danh sách ở HomePage nhưng hiện toàn bộ. `.then(setRecipes)` = `.then((data) => setRecipes(data))` viết gọn. Khung `placeholder-box` đánh dấu vị trí Người 2 đặt thanh tìm kiếm & bộ lọc.

## `pages/recipes/RecipeDetailPage.jsx` (bản cơ bản)

```jsx
const { id } = useParams();
```
Lấy `:id` từ URL `/recipes/:id`.

```jsx
useEffect(() => {
  setLoading(true);
  recipeApi.getById(id).then(setRecipe).catch(...).finally(...);
}, [id]);
```
Phụ thuộc `[id]` → chuyển sang món khác (id đổi) thì tải lại.

```jsx
if (loading) return <Loading />;
if (error) return (... thông báo lỗi + link quay lại ...);
```
"Return sớm": xử lý xong trường hợp đặc biệt thì phần dưới chắc chắn đã có `recipe`.

```jsx
const isOwner = user && recipe.author && user._id === recipe.author._id;
```
Kiểm tra người xem có phải tác giả (để Người 4 hiện nút Sửa/Xóa). Đây chỉ là ẩn/hiện nút – server vẫn kiểm tra lại quyền.

```jsx
{recipe.status !== 'approved' && <span className="badge badge-warning">{STATUS_LABELS[recipe.status]}</span>}
```
Tác giả xem món của mình chưa duyệt sẽ thấy nhãn "Chờ duyệt".

```jsx
{recipe.ingredients.map((ing, index) => ( <li key={index}>...</li> ))}
{recipe.steps.map((step, index) => ( <li key={index}>... {step.timer > 0 && <span>⏱ {step.timer} phút</span>} </li> ))}
```
Liệt kê nguyên liệu và bước làm. Dùng `index` làm key vì nguyên liệu/bước không có `_id` và danh sách chỉ hiển thị (không sắp xếp lại). Bước có hẹn giờ thì hiện nhãn thời gian. Số thứ tự bước được CSS tự đánh (`counter`).

Các comment `TODO Người 3/4/5` đánh dấu chỗ từng người gắn thêm chức năng.

## `pages/admin/AdminDashboard.jsx`

```jsx
const ADMIN_MENU = [ { to, icon, title, text, owner }, ... ];
...
{ADMIN_MENU.map((item) => (
  <Link key={item.to} to={item.to} className="card admin-card"> ... </Link>
))}
```
Trang chủ khu quản trị: danh sách thẻ dẫn tới từng chức năng admin, ghi rõ người phụ trách. Trang này nằm trong `ProtectedRoute roles={['admin']}` nên thành viên thường vào sẽ bị chuyển sang `/403`.

## Các trang giữ chỗ (`RecipeFormPage`, `MyRecipesPage`, `FavoritesPage`, `MealPlanPage`, `ShoppingListPage`, `AdminRecipesPage`, `AdminReviewsPage`, `AdminCategoriesPage`)

Chỉ render `<TodoPage title owner tasks />` – danh sách việc cần làm. `RecipeFormPage` dùng `useParams()`: có `id` → chế độ **sửa**, không có → **thêm mới** (1 form dùng cho 2 route).
