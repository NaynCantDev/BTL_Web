import TodoPage from '../../components/common/TodoPage';

// ===================== NGƯỜI 4 PHỤ TRÁCH =====================
export default function MyRecipesPage() {
  return (
    <TodoPage
      title="Công thức của tôi"
      owner="Người 4"
      tasks={[
        'Gọi recipeApi.getMine() để lấy món của tôi (mọi trạng thái)',
        'Hiện trạng thái: Chờ duyệt / Đã duyệt / Bị từ chối (STATUS_LABELS)',
        'Nút Sửa -> /recipes/:id/edit, nút Xóa -> hỏi xác nhận rồi recipeApi.remove(id)',
      ]}
    />
  );
}
