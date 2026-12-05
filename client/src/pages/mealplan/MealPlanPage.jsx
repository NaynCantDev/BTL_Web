import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import recipeApi from '../../api/recipeApi';
import { getErrorMessage } from '../../api/axiosClient';
import Loading from '../../components/common/Loading';
import { DAYS, MEALS } from '../../utils/constants';
import getImageUrl from '../../utils/imageUrl';
import {
  changeServings,
  clearDayMeals,
  clearMealPlan,
  fetchMealPlan,
  moveOrSwapMeal,
  removeMeal,
  saveMealPlan,
  selectMealPlanDirty,
  selectMealPlanError,
  selectMealPlanRevision,
  selectMealPlanSaveStatus,
  selectMealPlanStatus,
  selectMealSlots,
  selectNutritionSummary,
  selectShoppingList,
  setMeal,
} from '../../store/mealPlanSlice';
import './MealPlanPage.css';

// ===================== NGƯỜI 5 PHỤ TRÁCH =====================
export default function MealPlanPage() {
  const dispatch = useDispatch();
  const slots = useSelector(selectMealSlots);
  const status = useSelector(selectMealPlanStatus);
  const saveStatus = useSelector(selectMealPlanSaveStatus);
  const error = useSelector(selectMealPlanError);
  const dirty = useSelector(selectMealPlanDirty);
  const revision = useSelector(selectMealPlanRevision);
  const shoppingList = useSelector(selectShoppingList);
  const nutrition = useSelector(selectNutritionSummary);

  const [saveMessage, setSaveMessage] = useState('');
  const [swapSource, setSwapSource] = useState(null);
  const [dragOverKey, setDragOverKey] = useState('');

  // State cho modal chọn món
  const [pickerTarget, setPickerTarget] = useState(null); // { day, meal }
  const [recipes, setRecipes] = useState([]);
  const [recipesLoading, setRecipesLoading] = useState(false);
  const [recipesError, setRecipesError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRecipeId, setSelectedRecipeId] = useState('');
  const [pickerServings, setPickerServings] = useState(2);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchMealPlan());
    }
  }, [status, dispatch]);

  // Tự động lưu lên server sau khi chỉnh sửa (chống mất dữ liệu khi người dùng nhấn F5)
  useEffect(() => {
    if (!dirty || status !== 'succeeded' || saveStatus !== 'idle') return undefined;
    const timer = window.setTimeout(() => {
      dispatch(saveMealPlan());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [dirty, revision, status, saveStatus, dispatch]);

  const slotLookup = useMemo(() => {
    const map = {};
    slots.forEach((slot) => {
      map[`${slot.day}-${slot.meal}`] = slot;
    });
    return map;
  }, [slots]);

  const openPicker = async (day, meal) => {
    const existing = slotLookup[`${day}-${meal}`];
    setPickerTarget({ day, meal });
    setSearchTerm('');
    setPickerServings(existing?.servings || existing?.recipe?.servings || 2);
    setSelectedRecipeId(existing?.recipe?._id || '');

    if (recipes.length === 0) {
      setRecipesLoading(true);
      setRecipesError('');
      try {
        const data = await recipeApi.getAll();
        const list = Array.isArray(data) ? data : data?.recipes || [];
        setRecipes(list);
        if (!existing?.recipe?._id && list.length > 0) {
          setSelectedRecipeId(list[0]._id);
          setPickerServings(list[0].servings || 2);
        }
      } catch (err) {
        setRecipesError(getErrorMessage(err));
      } finally {
        setRecipesLoading(false);
      }
    } else if (!existing?.recipe?._id && recipes.length > 0) {
      setSelectedRecipeId(recipes[0]._id);
      setPickerServings(recipes[0].servings || 2);
    }
  };

  const closePicker = () => {
    setPickerTarget(null);
  };

  const filteredRecipes = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return recipes;
    return recipes.filter((r) => {
      const matchTitle = r.title?.toLowerCase().includes(q);
      const matchIngredient = r.ingredients?.some((ing) =>
        ing.name?.toLowerCase().includes(q)
      );
      return matchTitle || matchIngredient;
    });
  }, [recipes, searchTerm]);

  const effectiveSelectedId = useMemo(() => {
    if (filteredRecipes.some((r) => r._id === selectedRecipeId)) {
      return selectedRecipeId;
    }
    return filteredRecipes[0]?._id || '';
  }, [filteredRecipes, selectedRecipeId]);

  const handleConfirmPicker = () => {
    if (!pickerTarget) return;
    const chosen = recipes.find((r) => r._id === effectiveSelectedId);
    if (!chosen) return;

    dispatch(
      setMeal({
        day: pickerTarget.day,
        meal: pickerTarget.meal,
        recipe: chosen,
        servings: pickerServings,
      })
    );
    dispatch(saveMealPlan());
    setSaveMessage('');
    closePicker();
  };

  const handleSaveToServer = async () => {
    setSaveMessage('');
    const action = await dispatch(saveMealPlan());
    if (saveMealPlan.fulfilled.match(action)) {
      setSaveMessage('Đã lưu thực đơn tuần lên máy chủ!');
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  const handleClearAll = () => {
    if (slots.length === 0) return;
    if (window.confirm('Bạn muốn xóa toàn bộ các món trong thực đơn tuần?')) {
      setSwapSource(null);
      dispatch(clearMealPlan());
      dispatch(saveMealPlan());
      setSaveMessage('');
    }
  };

  const handleSwapClick = (day, meal) => {
    if (!swapSource) {
      setSwapSource({ day, meal });
      return;
    }
    if (swapSource.day === day && swapSource.meal === meal) {
      setSwapSource(null);
      return;
    }
    dispatch(moveOrSwapMeal({ from: swapSource, to: { day, meal } }));
    dispatch(saveMealPlan());
    setSwapSource(null);
    setSaveMessage('');
  };

  if (status === 'loading') {
    return (
      <div className="container page">
        <Loading text="Đang tải thực đơn tuần..." />
      </div>
    );
  }

  return (
    <div className="container page">
      <div className="mp-header">
        <div>
          <h1 className="page-title" style={{ marginBottom: 6 }}>
            Thực đơn tuần (7 ngày × 3 bữa)
          </h1>
          <p className="text-muted" style={{ marginBottom: 0 }}>
            Lên lịch món ăn theo khẩu phần từng bữa, tự động lưu lên máy chủ và tổng hợp danh sách đi chợ.
            {saveStatus === 'saving' && (
              <strong className="text-primary"> • Đang lưu lên máy chủ...</strong>
            )}
            {saveStatus === 'succeeded' && !dirty && (
              <strong style={{ color: 'var(--color-success)' }}> • Đã lưu trên máy chủ</strong>
            )}
            {dirty && saveStatus !== 'saving' && (
              <strong className="text-primary"> • Chờ lưu thay đổi...</strong>
            )}
          </p>
        </div>

        <div className="mp-header__actions no-print">
          <button
            type="button"
            className="btn btn-primary"
            disabled={saveStatus === 'saving'}
            onClick={handleSaveToServer}
          >
            {saveStatus === 'saving'
              ? 'Đang lưu...'
              : dirty
              ? '💾 Lưu thực đơn *'
              : '💾 Lưu thực đơn'}
          </button>

          <Link to="/shopping-list" className="btn btn-outline">
            🛒 Danh sách đi chợ ({shoppingList.length})
          </Link>

          <button
            type="button"
            className="btn btn-light"
            onClick={() => window.print()}
          >
            🖨️ In / Xuất PDF
          </button>

          {slots.length > 0 && (
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={handleClearAll}
            >
              Xóa tất cả
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="alert alert-error no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <span>{error}</span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => dispatch(fetchMealPlan())}
          >
            Thử tải lại
          </button>
        </div>
      )}
      {saveMessage && <div className="alert alert-success no-print">{saveMessage}</div>}

      {/* Tổng quan bữa ăn & dinh dưỡng */}
      <div className="mp-summary-bar">
        <div className="mp-summary-item">
          <span>Số bữa đã lên lịch</span>
          <strong>{nutrition.totalMealsCount} / 21 bữa</strong>
        </div>
        <div className="mp-summary-item">
          <span>Tổng năng lượng cả tuần</span>
          <strong>{nutrition.totalCalories} kcal</strong>
        </div>
        <div className="mp-summary-item">
          <span>Trung bình / ngày có món</span>
          <strong>{nutrition.avgCaloriesPerDay} kcal</strong>
        </div>
        <div className="mp-summary-item">
          <span>Nguyên liệu cần mua (đã gộp)</span>
          <strong>{shoppingList.length} loại</strong>
        </div>
      </div>

      {swapSource && (
        <div className="mp-swap-banner no-print">
          <span>
            Đang chọn chuyển món từ{' '}
            <strong>
              {DAYS[swapSource.day]} —{' '}
              {MEALS.find((m) => m.key === swapSource.meal)?.label}
            </strong>
            . Hãy bấm vào ô đích để chuyển hoặc hoán đổi.
          </span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setSwapSource(null)}
          >
            Hủy chuyển
          </button>
        </div>
      )}

      {/* Lưới 7 ngày × 3 bữa */}
      <div className="card mp-grid-card">
        <div className="mp-grid-head">
          <div>Ngày</div>
          {MEALS.map((m) => (
            <div key={m.key}>{m.label}</div>
          ))}
        </div>

        {DAYS.map((dayLabel, dayIndex) => {
          const dayStats = nutrition.daily[dayIndex];
          return (
            <div key={dayLabel} className="mp-day-row">
              <div className="mp-day-label">
                <div>
                  <strong>{dayLabel}</strong>
                  <span className="mp-day-kcal">
                    {dayStats.mealCount} bữa • {dayStats.totalCalories} kcal
                  </span>
                </div>
                {dayStats.mealCount > 0 && (
                  <button
                    type="button"
                    className="mp-day-clear no-print"
                    onClick={() => {
                      setSwapSource(null);
                      dispatch(clearDayMeals(dayIndex));
                      dispatch(saveMealPlan());
                    }}
                  >
                    Xóa ngày
                  </button>
                )}
              </div>

              {MEALS.map((mealObj) => {
                const cellKey = `${dayIndex}-${mealObj.key}`;
                const slot = slotLookup[cellKey];
                const isSource =
                  swapSource?.day === dayIndex && swapSource?.meal === mealObj.key;
                const isDragOver = dragOverKey === cellKey;

                return (
                  <div
                    key={cellKey}
                    className={`mp-cell ${isSource ? 'is-swap-source' : ''} ${
                      isDragOver ? 'is-drag-over' : ''
                    }`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (dragOverKey !== cellKey) setDragOverKey(cellKey);
                    }}
                    onDragLeave={() => {
                      if (dragOverKey === cellKey) setDragOverKey('');
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOverKey('');
                      try {
                        const from = JSON.parse(e.dataTransfer.getData('application/json'));
                        if (from && from.day !== undefined && from.meal) {
                          dispatch(
                            moveOrSwapMeal({
                              from,
                              to: { day: dayIndex, meal: mealObj.key },
                            })
                          );
                          dispatch(saveMealPlan());
                          setSwapSource(null);
                        }
                      } catch {
                        // Bỏ qua nếu dữ liệu kéo thả không hợp lệ
                      }
                    }}
                  >
                    <div className="mp-cell__mobile-meal">{mealObj.label}</div>

                    {slot && slot.recipe ? (
                      <div
                        className="mp-slot"
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData(
                            'application/json',
                            JSON.stringify({ day: dayIndex, meal: mealObj.key })
                          );
                        }}
                      >
                        <div className="mp-slot__top">
                          <div className="mp-slot__thumb">
                            {getImageUrl(slot.recipe.image) ? (
                              <img
                                src={getImageUrl(slot.recipe.image)}
                                alt={slot.recipe.title}
                              />
                            ) : (
                              <span>🍲</span>
                            )}
                          </div>
                          <div className="mp-slot__info">
                            <Link
                              to={`/recipes/${slot.recipe._id}`}
                              className="mp-slot__title"
                            >
                              {slot.recipe.title}
                            </Link>
                            <div className="mp-slot__meta">
                              {slot.recipe.calories > 0 && (
                                <span>
                                  🔥 {slot.recipe.calories * slot.servings} kcal
                                </span>
                              )}
                              {slot.recipe.cookTime > 0 && (
                                <span>
                                  {slot.recipe.calories > 0 ? ' • ' : ''}⏱{' '}
                                  {slot.recipe.cookTime}p
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="mp-slot__controls no-print">
                          <div className="mp-servings-stepper">
                            <button
                              type="button"
                              aria-label="Giảm khẩu phần"
                              onClick={() =>
                                dispatch(
                                  changeServings({
                                    day: dayIndex,
                                    meal: mealObj.key,
                                    servings: Math.max(1, slot.servings - 1),
                                  })
                                )
                              }
                            >
                              −
                            </button>
                            <span>{slot.servings} phần</span>
                            <button
                              type="button"
                              aria-label="Tăng khẩu phần"
                              onClick={() =>
                                dispatch(
                                  changeServings({
                                    day: dayIndex,
                                    meal: mealObj.key,
                                    servings: Math.min(50, slot.servings + 1),
                                  })
                                )
                              }
                            >
                              +
                            </button>
                          </div>

                          <div className="mp-slot__btns">
                            <button
                              type="button"
                              className="mp-mini-btn"
                              onClick={() => openPicker(dayIndex, mealObj.key)}
                            >
                              Đổi
                            </button>
                            <button
                              type="button"
                              className="mp-mini-btn"
                              onClick={() => handleSwapClick(dayIndex, mealObj.key)}
                            >
                              {isSource ? 'Đang chọn' : swapSource ? 'Đặt đây' : 'Chuyển'}
                            </button>
                            <button
                              type="button"
                              className="mp-mini-btn is-danger"
                              aria-label="Xóa món"
                              onClick={() => {
                                setSwapSource(null);
                                dispatch(
                                  removeMeal({ day: dayIndex, meal: mealObj.key })
                                );
                                dispatch(saveMealPlan());
                              }}
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className={`mp-add-btn no-print ${swapSource ? 'is-target' : ''}`}
                        onClick={() =>
                          swapSource
                            ? handleSwapClick(dayIndex, mealObj.key)
                            : openPicker(dayIndex, mealObj.key)
                        }
                      >
                        {swapSource ? '⇄ Đặt món vào đây' : '+ Chọn món'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Tóm tắt danh sách đi chợ khi in PDF */}
      {shoppingList.length > 0 && (
        <section className="card mp-print-only">
          <h3>Danh sách đi chợ kèm theo ({shoppingList.length} nguyên liệu)</h3>
          <ul style={{ columns: 2, margin: 0 }}>
            {shoppingList.map((item) => (
              <li key={item.key}>
                ☐ <strong>{item.name}</strong>: {item.quantity} {item.unit}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Modal chọn công thức */}
      {pickerTarget && (
        <div
          className="mp-modal-backdrop no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Chọn món cho thực đơn"
        >
          <div className="mp-modal">
            <div className="mp-modal__head">
              <div>
                <h2 style={{ marginBottom: 4 }}>
                  Chọn món cho {DAYS[pickerTarget.day]} —{' '}
                  {MEALS.find((m) => m.key === pickerTarget.meal)?.label}
                </h2>
                <p className="text-muted text-small" style={{ marginBottom: 0 }}>
                  Tìm món ăn theo tên hoặc nguyên liệu, sau đó chọn số khẩu phần.
                </p>
              </div>
              <button
                type="button"
                className="mp-modal__close"
                aria-label="Đóng"
                onClick={closePicker}
              >
                ✕
              </button>
            </div>

            <input
              type="text"
              placeholder="Tìm nhanh theo tên món hoặc nguyên liệu..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
            />

            {recipesLoading ? (
              <Loading text="Đang tải danh sách công thức..." />
            ) : recipesError ? (
              <div className="alert alert-error" style={{ marginTop: 12 }}>
                {recipesError}
              </div>
            ) : filteredRecipes.length === 0 ? (
              <p className="text-muted" style={{ marginTop: 16 }}>
                Không tìm thấy công thức phù hợp.
              </p>
            ) : (
              <div className="mp-picker-grid">
                {filteredRecipes.map((r) => {
                  const isSelected = r._id === effectiveSelectedId;
                  return (
                    <button
                      key={r._id}
                      type="button"
                      className={`mp-picker-item ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => {
                        setSelectedRecipeId(r._id);
                        setPickerServings(r.servings || 2);
                      }}
                    >
                      <span className="mp-picker-item__title">{r.title}</span>
                      <span className="mp-picker-item__meta">
                        ⏱ {r.cookTime} phút • 🍽 Gốc {r.servings} phần
                        {r.calories > 0 ? ` • 🔥 ${r.calories} kcal/phần` : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mp-modal__foot">
              <div className="mp-modal__servings">
                <label htmlFor="picker-servings" style={{ fontWeight: 600 }}>
                  Số khẩu phần:
                </label>
                <input
                  id="picker-servings"
                  type="number"
                  min={1}
                  max={50}
                  value={pickerServings}
                  onChange={(e) =>
                    setPickerServings(Math.max(1, Math.min(50, Number(e.target.value) || 1)))
                  }
                />
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn btn-outline" onClick={closePicker}>
                  Hủy
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!effectiveSelectedId || recipesLoading}
                  onClick={handleConfirmPicker}
                >
                  Thêm vào thực đơn
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
