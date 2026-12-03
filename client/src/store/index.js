import { configureStore } from '@reduxjs/toolkit';
import mealPlanReducer from './mealPlanSlice';

// Redux store: chỉ dùng cho dữ liệu THỰC ĐƠN TUẦN (Người 5)
// Thông tin đăng nhập dùng Context (AuthContext), không để ở đây.
export const store = configureStore({
  reducer: {
    mealPlan: mealPlanReducer,
  },
});
