import TodoPage from '../../components/common/TodoPage';

// ===================== NGƯỜI 4 PHỤ TRÁCH =====================
export default function AdminRecipesPage() {
  return (
    <TodoPage
      title="Duyệt công thức"
      owner="Người 4"
      tasks={[
        'Bảng công thức lọc theo trạng thái: recipeApi.getAllForAdmin("pending")',
        'Nút Duyệt / Từ chối: recipeApi.updateStatus(id, "approved" | "rejected")',
        'Link xem chi tiết món trước khi duyệt',
      ]}
    />
  );
}
