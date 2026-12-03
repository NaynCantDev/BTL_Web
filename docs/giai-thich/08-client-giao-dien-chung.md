# 08. Client – Thành phần giao diện dùng chung

## `components/layout/Layout.jsx`

```jsx
<div className="app">
  <Navbar />
  <main className="main"><Outlet /></main>
  <Footer />
</div>
```
Khung chung: Navbar trên, nội dung trang ở `<Outlet />` (React Router điền trang tương ứng URL), Footer dưới. CSS `.app` dùng flex cột + `.main { flex: 1 }` để Footer luôn nằm đáy kể cả khi trang ít nội dung.

## `components/layout/Navbar.jsx`

```jsx
const { user, isAuthenticated, isAdmin, logout } = useAuth();
const [menuOpen, setMenuOpen] = useState(false);
const navigate = useNavigate();
const dispatch = useDispatch();
```
- Lấy trạng thái đăng nhập từ Context để quyết định hiện link nào.
- `menuOpen`: trạng thái mở/đóng menu trên điện thoại.
- `navigate`: chuyển trang bằng code.
- `dispatch`: gửi action Redux.

```jsx
const closeMenu = () => setMenuOpen(false);
```
Bấm vào link nào thì đóng menu (trên điện thoại).

```jsx
const handleLogout = () => {
  logout();
  dispatch(resetMealPlan());
  closeMenu();
  navigate('/');
};
```
Đăng xuất: xóa token/user (Context) → xóa thực đơn trong Redux (để người sau dùng máy không thấy thực đơn của người trước) → đóng menu → về trang chủ.

```jsx
<button className="navbar__toggle" aria-label="Mở menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
  {menuOpen ? '✕' : '☰'}
</button>
```
Nút "hamburger" chỉ hiện trên màn hình nhỏ (CSS). `aria-*` giúp trình đọc màn hình hiểu nút. Bấm thì đảo trạng thái mở/đóng.

```jsx
<nav className={`navbar__menu ${menuOpen ? 'is-open' : ''}`}>
```
Thêm class `is-open` khi mở → CSS hiện menu dạng thả xuống trên điện thoại.

```jsx
<NavLink to="/" end onClick={closeMenu}>Trang chủ</NavLink>
```
- `NavLink` giống `Link` nhưng **tự thêm class `active`** khi đang ở trang đó → tô màu link hiện tại.
- `end`: chỉ active khi URL khớp chính xác (không thì `/` active ở mọi trang).

```jsx
{isAuthenticated && ( <> ...Đăng món, Món của tôi, Yêu thích, Thực đơn tuần </> )}
{isAdmin && <NavLink to="/admin">Quản trị</NavLink>}
```
Hiển thị link **theo vai trò**: Khách không thấy link thành viên, chỉ admin thấy "Quản trị". `<>...</>` (Fragment) để gom nhiều phần tử mà không thêm thẻ thừa.

```jsx
{isAuthenticated ? ( tên user + nút Đăng xuất ) : ( nút Đăng nhập + Đăng ký )}
```
Toán tử 3 ngôi chọn hiển thị theo trạng thái đăng nhập.

## `components/layout/Footer.jsx`

Chân trang; `new Date().getFullYear()` tự hiện năm hiện tại.

## `components/common/Loading.jsx`

```jsx
export default function Loading({ text = 'Đang tải...' }) { ... <span className="spinner" /> ... }
```
Vòng xoay chờ + chữ. `text = '...'` là giá trị mặc định của prop.

## `components/common/TodoPage.jsx`

Trang "giữ chỗ" cho chức năng chưa làm: hiện tên người phụ trách (`owner`) và danh sách việc (`tasks`). `tasks.map(...)` biến mảng chuỗi thành các `<li>`; `key={task}` giúp React phân biệt từng phần tử. Ai làm xong trang thật thì xóa việc dùng `TodoPage` trong trang đó.

## `components/common/RecipeCard.jsx`

```jsx
export default function RecipeCard({ recipe }) {
  const imageUrl = getImageUrl(recipe.image);
  return (
    <Link to={`/recipes/${recipe._id}`} className="recipe-card">
```
Cả thẻ là 1 link sang trang chi tiết.

```jsx
{imageUrl ? <img src={imageUrl} alt={recipe.title} loading="lazy" /> : <span>🍲</span>}
```
Có ảnh thì hiện ảnh (`loading="lazy"`: chỉ tải khi cuộn tới → nhanh hơn), không có thì hiện emoji thay thế.

```jsx
{recipe.category && <span className="badge">{recipe.category.name}</span>}
```
Chỉ hiện nhãn loại món nếu có (đã populate).

```jsx
<span>⭐ {recipe.ratingCount > 0 ? recipe.avgRating.toFixed(1) : 'Chưa có'}</span>
```
Có đánh giá thì hiện điểm làm tròn 1 chữ số (`4.5`), chưa có thì "Chưa có".

## `utils/imageUrl.js`

```js
export default function getImageUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${API_ORIGIN}${path}`;
}
```
- Không có ảnh → `null`.
- Ảnh là link đầy đủ (Cloudinary) → giữ nguyên.
- Ảnh lưu ở server (`/uploads/a.jpg`) → ghép địa chỉ server phía trước (local thì `API_ORIGIN` rỗng, proxy lo phần còn lại).

## `utils/constants.js`

Các bảng đổi giá trị lưu trong DB (tiếng Anh) sang nhãn tiếng Việt: `DIFFICULTY_LABELS.easy` → "Dễ", `ROLE_LABELS`, `STATUS_LABELS`. `DAYS` (index 0 = Thứ 2, khớp với `MealPlan.day`) và `MEALS` cho lưới thực đơn của Người 5. Dùng chung để cả nhóm hiển thị giống nhau.
