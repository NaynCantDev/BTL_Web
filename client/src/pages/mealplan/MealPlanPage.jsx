import TodoPage from '../../components/common/TodoPage';

// ===================== NGƯỜI 5 PHỤ TRÁCH =====================
export default function MealPlanPage() {
  return (
    <TodoPage
      title="Thực đơn tuần"
      owner="Người 5"
      tasks={[
        'Lưới 7 ngày (DAYS) × 3 bữa (MEALS) trong utils/constants.js',
        'Chọn món cho từng ô, đọc/ghi bằng Redux (useSelector, useDispatch) - store/mealPlanSlice.js',
        'Tải & lưu lên server qua mealPlanApi (createAsyncThunk)',
        'Nút "Danh sách đi chợ" -> /shopping-list',
        'Nâng cao: in thực đơn ra PDF (window.print() + CSS @media print)',
      ]}
    />
  );
}
