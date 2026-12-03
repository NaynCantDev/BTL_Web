import TodoPage from '../../components/common/TodoPage';

// ===================== NGƯỜI 5 PHỤ TRÁCH =====================
export default function ShoppingListPage() {
  return (
    <TodoPage
      title="Danh sách đi chợ"
      owner="Người 5"
      tasks={[
        'Lấy các món trong thực đơn từ Redux',
        'Dùng reduce gộp nguyên liệu cùng tên + cùng đơn vị, cộng dồn số lượng',
        'Checkbox đánh dấu đã mua',
      ]}
    />
  );
}
