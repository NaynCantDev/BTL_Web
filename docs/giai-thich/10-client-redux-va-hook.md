# 10. Client – Redux store (khung) và custom hook

## `src/store/index.js`

```js
import { configureStore } from '@reduxjs/toolkit';
import mealPlanReducer from './mealPlanSlice';

export const store = configureStore({
  reducer: {
    mealPlan: mealPlanReducer,
  },
});
```
- `configureStore`: tạo Redux store (Redux Toolkit tự bật Redux DevTools và kiểm tra lỗi thường gặp).
- `reducer: { mealPlan: ... }`: state toàn cục có dạng `{ mealPlan: {...} }`. Trong component đọc bằng `useSelector((state) => state.mealPlan.slots)`.
- Store được cung cấp cho ứng dụng ở `main.jsx` qua `<Provider store={store}>`.
- Chỉ thực đơn tuần dùng Redux; đăng nhập dùng Context (xem file 07).

## `src/store/mealPlanSlice.js` (khung cho Người 5)

```js
const initialState = { slots: [], status: 'idle', error: null };
```
- `slots`: các ô đã chọn món `{ day, meal, recipe, servings }`.
- `status`, `error`: trạng thái tải/lưu với server (dùng cho `createAsyncThunk`).

```js
const mealPlanSlice = createSlice({
  name: 'mealPlan',
  initialState,
  reducers: {
    resetMealPlan: () => initialState,
  },
});
```
- `createSlice`: tạo cùng lúc reducer + action. `name` làm tiền tố tên action (`mealPlan/resetMealPlan`).
- `resetMealPlan`: trả về state ban đầu → xóa thực đơn. Lead làm sẵn vì Navbar cần gọi khi đăng xuất.
- Các reducer khác (`setMeal`, `removeMeal`...) và `selectShoppingList` là phần của Người 5 (ghi trong TODO).

```js
export const { resetMealPlan } = mealPlanSlice.actions;
export default mealPlanSlice.reducer;
```
Xuất action để `dispatch(resetMealPlan())` và xuất reducer để gắn vào store.

## `src/hooks/useDebounce.js` (khung cho Người 2)

```js
export default function useDebounce(value, delay = 500) {
  return value;
}
```
Hiện chỉ trả về nguyên giá trị (chưa debounce) để code khác dùng được trước. Người 2 viết lại bằng `useState` + `useEffect` + `setTimeout`/`clearTimeout` theo hướng dẫn trong comment.

## Danh sách custom hook của dự án

| Hook | Người viết | Mục đích |
|------|-----------|----------|
| `useAuth` | Lead | Đọc thông tin đăng nhập từ `AuthContext` |
| `useDebounce` | Người 2 | Trì hoãn giá trị ô tìm kiếm, tránh gọi API mỗi lần gõ phím |
| (thêm nếu có) | | Ví dụ Người 5: `useCountdown` cho hẹn giờ nấu |
