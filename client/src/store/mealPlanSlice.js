import { createSlice } from '@reduxjs/toolkit';

// ===================== NGƯỜI 5 PHỤ TRÁCH =====================
// slots: mảng các ô đã chọn món, mỗi ô: { day: 0..6, meal: 'breakfast'|'lunch'|'dinner', recipe, servings }
const initialState = {
  slots: [],
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

const mealPlanSlice = createSlice({
  name: 'mealPlan',
  initialState,
  reducers: {
    // Đã làm sẵn: xóa thực đơn khi đăng xuất (Navbar gọi)
    resetMealPlan: () => initialState,

    // TODO (Người 5):
    // setMeal(state, action)      -> action.payload = { day, meal, recipe, servings }
    // removeMeal(state, action)   -> action.payload = { day, meal }
    // changeServings(state, action)
  },
  // TODO (Người 5): createAsyncThunk fetchMealPlan / saveMealPlan + extraReducers
});

// TODO (Người 5): selector tạo danh sách đi chợ bằng reduce
// Gộp nguyên liệu CÙNG TÊN + CÙNG ĐƠN VỊ, nhân theo tỉ lệ servings / recipe.servings
// export const selectShoppingList = (state) => ...

export const { resetMealPlan } = mealPlanSlice.actions;
export default mealPlanSlice.reducer;
