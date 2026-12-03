import TodoPage from '../../components/common/TodoPage';

// ===================== NGƯỜI 2 PHỤ TRÁCH =====================
export default function AdminCategoriesPage() {
  return (
    <TodoPage
      title="Quản lý loại món"
      owner="Người 2"
      tasks={[
        'Bảng loại món: categoryApi.getAll()',
        'Form thêm / sửa tên loại món, nút xóa (hỏi xác nhận)',
      ]}
    />
  );
}
