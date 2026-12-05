import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import mealPlanApi from '../api/mealPlanApi';
import { getErrorMessage } from '../api/axiosClient';

// ===================== NGƯỜI 5 PHỤ TRÁCH =====================
// slots: mảng các ô đã chọn món, mỗi ô: { day: 0..6, meal: 'breakfast'|'lunch'|'dinner', recipe, servings }

const clampServings = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 1) return 1;
  return Math.min(50, Math.round(num));
};

export const roundQuantity = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
};

const initialState = {
  slots: [],
  checkedKeys: [],
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  saveStatus: 'idle', // 'idle' | 'saving' | 'succeeded' | 'failed'
  error: null,
  dirty: false,
  revision: 0,
};

export const fetchMealPlan = createAsyncThunk(
  'mealPlan/fetchMealPlan',
  async (_, { rejectWithValue }) => {
    try {
      return await mealPlanApi.get();
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

export const saveMealPlan = createAsyncThunk(
  'mealPlan/saveMealPlan',
  async (overrideSlots, { getState, rejectWithValue }) => {
    try {
      const { slots, revision } = getState().mealPlan;
      const targetSlots = overrideSlots ?? slots;
      const payload = targetSlots
        .filter((slot) => slot && slot.recipe)
        .map((slot) => ({
          day: slot.day,
          meal: slot.meal,
          recipe: typeof slot.recipe === 'object' ? slot.recipe._id : slot.recipe,
          servings: clampServings(slot.servings),
        }));
      const data = await mealPlanApi.save(payload);
      return { data, revision };
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

const markDirty = (state) => {
  state.dirty = true;
  state.revision += 1;
  state.saveStatus = 'idle';
};

const mealPlanSlice = createSlice({
  name: 'mealPlan',
  initialState,
  reducers: {
    // Đã làm sẵn: xóa thực đơn khi đăng xuất (Navbar gọi)
    resetMealPlan: () => initialState,

    // Gán hoặc thay thế món cho 1 ô (day, meal)
    setMeal(state, action) {
      const { day, meal, recipe, servings } = action.payload;
      if (day === undefined || !meal || !recipe) return;

      const nextSlot = {
        day: Number(day),
        meal,
        recipe,
        servings: clampServings(servings ?? recipe.servings ?? 1),
      };

      const existingIdx = state.slots.findIndex(
        (slot) => slot.day === nextSlot.day && slot.meal === nextSlot.meal
      );

      if (existingIdx >= 0) {
        state.slots[existingIdx] = nextSlot;
      } else {
        state.slots.push(nextSlot);
      }
      markDirty(state);
    },

    // Xóa món khỏi 1 ô (day, meal)
    removeMeal(state, action) {
      const { day, meal } = action.payload;
      state.slots = state.slots.filter(
        (slot) => !(slot.day === Number(day) && slot.meal === meal)
      );
      markDirty(state);
    },

    // Đổi số khẩu phần của 1 ô đã lên lịch
    changeServings(state, action) {
      const { day, meal, servings } = action.payload;
      const target = state.slots.find(
        (slot) => slot.day === Number(day) && slot.meal === meal
      );
      if (!target) return;
      target.servings = clampServings(servings);
      markDirty(state);
    },

    // Di chuyển hoặc hoán đổi món giữa 2 ô trong lưới 7×3
    moveOrSwapMeal(state, action) {
      const { from, to } = action.payload;
      if (!from || !to) return;
      if (Number(from.day) === Number(to.day) && from.meal === to.meal) return;

      const fromIdx = state.slots.findIndex(
        (s) => s.day === Number(from.day) && s.meal === from.meal
      );
      if (fromIdx < 0) return;

      const toIdx = state.slots.findIndex(
        (s) => s.day === Number(to.day) && s.meal === to.meal
      );

      const fromSlot = state.slots[fromIdx];
      if (toIdx >= 0) {
        const toSlot = state.slots[toIdx];
        state.slots[fromIdx] = { ...toSlot, day: Number(from.day), meal: from.meal };
        state.slots[toIdx] = { ...fromSlot, day: Number(to.day), meal: to.meal };
      } else {
        state.slots[fromIdx] = { ...fromSlot, day: Number(to.day), meal: to.meal };
      }
      markDirty(state);
    },

    // Xóa tất cả các bữa của 1 ngày (0..6)
    clearDayMeals(state, action) {
      const day = Number(action.payload);
      state.slots = state.slots.filter((slot) => slot.day !== day);
      markDirty(state);
    },

    // Xóa toàn bộ thực đơn trên giao diện
    clearMealPlan(state) {
      state.slots = [];
      state.checkedKeys = [];
      markDirty(state);
    },

    // Đánh dấu / bỏ đánh dấu đã mua 1 nguyên liệu trên trang đi chợ
    toggleShoppingItem(state, action) {
      const key = action.payload;
      if (state.checkedKeys.includes(key)) {
        state.checkedKeys = state.checkedKeys.filter((item) => item !== key);
      } else {
        state.checkedKeys.push(key);
      }
    },

    clearCheckedShopping(state) {
      state.checkedKeys = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMealPlan.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchMealPlan.fulfilled, (state, action) => {
        state.status = 'succeeded';
        const rawSlots = Array.isArray(action.payload?.slots) ? action.payload.slots : [];
        state.slots = rawSlots.filter((slot) => slot && slot.recipe);
        state.error = null;
        state.dirty = false;
      })
      .addCase(fetchMealPlan.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Không tải được thực đơn tuần';
      })
      .addCase(saveMealPlan.pending, (state) => {
        state.saveStatus = 'saving';
        state.error = null;
      })
      .addCase(saveMealPlan.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.error = null;
        // Chỉ ghi đè slots từ server nếu chưa có chỉnh sửa mới hơn trong lúc đang lưu
        if (state.revision === action.payload?.revision) {
          state.saveStatus = 'succeeded';
          const rawSlots = Array.isArray(action.payload?.data?.slots)
            ? action.payload.data.slots
            : [];
          state.slots = rawSlots.filter((slot) => slot && slot.recipe);
          state.dirty = false;
        } else {
          state.saveStatus = 'idle';
        }
      })
      .addCase(saveMealPlan.rejected, (state, action) => {
        state.saveStatus = 'failed';
        state.error = action.payload || 'Không lưu được thực đơn tuần';
      });
  },
});

// ================= Selectors =================

export const selectMealSlots = (state) => state.mealPlan.slots;
export const selectMealPlanStatus = (state) => state.mealPlan.status;
export const selectMealPlanSaveStatus = (state) => state.mealPlan.saveStatus;
export const selectMealPlanError = (state) => state.mealPlan.error;
export const selectMealPlanDirty = (state) => state.mealPlan.dirty;
export const selectMealPlanRevision = (state) => state.mealPlan.revision;
export const selectCheckedShoppingKeys = (state) => state.mealPlan.checkedKeys;

/**
 * Selector sinh danh sách đi chợ bằng reduce:
 * - Gộp nguyên liệu CÙNG TÊN + CÙNG ĐƠN VỊ (khóa "tên|đơn vị")
 * - Nhân theo tỉ lệ khẩu phần mới / recipe.servings
 */
export const selectShoppingList = createSelector([selectMealSlots], (slots) => {
  const list = slots.reduce((acc, slot) => {
    if (!slot?.recipe || !Array.isArray(slot.recipe.ingredients)) {
      return acc;
    }

    const baseServings = Number(slot.recipe.servings) > 0 ? Number(slot.recipe.servings) : 1;
    const slotServings = Number(slot.servings) > 0 ? Number(slot.servings) : baseServings;
    const ratio = slotServings / baseServings;

    slot.recipe.ingredients.forEach((ing) => {
      const cleanName = String(ing.name || '').trim().replace(/\s+/g, ' ');
      if (!cleanName) return;
      const cleanUnit = String(ing.unit || '').trim().replace(/\s+/g, ' ');
      const key = `${cleanName.toLowerCase()}|${cleanUnit.toLowerCase()}`;

      const rawQty = Number(ing.quantity);
      const exactScaledQty = Number.isFinite(rawQty) ? rawQty * ratio : 0;
      const displaySourceQty = roundQuantity(exactScaledQty);

      if (!acc[key]) {
        acc[key] = {
          key,
          name: cleanName,
          unit: cleanUnit,
          quantity: exactScaledQty,
          occurrences: 1,
          sources: [
            {
              day: slot.day,
              meal: slot.meal,
              recipeTitle: slot.recipe.title,
              servings: slotServings,
              quantity: displaySourceQty,
            },
          ],
        };
      } else {
        acc[key].quantity += exactScaledQty;
        acc[key].occurrences += 1;
        acc[key].sources.push({
          day: slot.day,
          meal: slot.meal,
          recipeTitle: slot.recipe.title,
          servings: slotServings,
          quantity: displaySourceQty,
        });
      }
    });

    return acc;
  }, {});

  return Object.values(list)
    .map((item) => ({
      ...item,
      quantity: roundQuantity(item.quantity),
    }))
    .sort((a, b) => {
      const byName = a.name.localeCompare(b.name, 'vi');
      return byName !== 0 ? byName : a.unit.localeCompare(b.unit, 'vi');
    });
});

/**
 * Selector tính tổng calo theo từng ngày và cả tuần (recipe.calories × servings).
 */
export const selectNutritionSummary = createSelector([selectMealSlots], (slots) => {
  const dailyMap = Array.from({ length: 7 }, (_, day) => ({
    day,
    totalCalories: 0,
    perServingCalories: 0,
    mealCount: 0,
  }));

  slots.forEach((slot) => {
    const dayIdx = Number(slot.day);
    if (dayIdx < 0 || dayIdx > 6 || !slot.recipe) return;
    const calPerServing = Number(slot.recipe.calories) || 0;
    const servings = Number(slot.servings) || 1;
    dailyMap[dayIdx].totalCalories = roundQuantity(
      dailyMap[dayIdx].totalCalories + calPerServing * servings
    );
    dailyMap[dayIdx].perServingCalories = roundQuantity(
      dailyMap[dayIdx].perServingCalories + calPerServing
    );
    dailyMap[dayIdx].mealCount += 1;
  });

  const totalCalories = roundQuantity(
    dailyMap.reduce((sum, d) => sum + d.totalCalories, 0)
  );
  const totalPerServingCalories = roundQuantity(
    dailyMap.reduce((sum, d) => sum + d.perServingCalories, 0)
  );
  const plannedDaysCount = dailyMap.filter((d) => d.mealCount > 0).length;
  const avgCaloriesPerDay =
    plannedDaysCount > 0 ? Math.round(totalCalories / plannedDaysCount) : 0;

  return {
    daily: dailyMap,
    totalCalories,
    totalPerServingCalories,
    plannedDaysCount,
    avgCaloriesPerDay,
    totalMealsCount: slots.length,
  };
});

export const {
  resetMealPlan,
  setMeal,
  removeMeal,
  changeServings,
  moveOrSwapMeal,
  clearDayMeals,
  clearMealPlan,
  toggleShoppingItem,
  clearCheckedShopping,
} = mealPlanSlice.actions;

export default mealPlanSlice.reducer;
