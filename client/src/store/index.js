import { configureStore } from '@reduxjs/toolkit';
import mealPlanReducer, { resetMealPlan } from './mealPlanSlice';

// Redux store: chỉ dùng cho dữ liệu THỰC ĐƠN TUẦN (Người 5)
// Thông tin đăng nhập dùng Context (AuthContext), không để ở đây.
export const store = configureStore({
  reducer: {
    mealPlan: mealPlanReducer,
  },
});

// Khi token hết hạn (401 -> axiosClient phát sự kiện auth:logout) -> xóa thực đơn khỏi Redux
if (typeof window !== 'undefined') {
  window.addEventListener('auth:logout', () => {
    store.dispatch(resetMealPlan());
  });
}
