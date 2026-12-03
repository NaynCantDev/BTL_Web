import { useParams } from 'react-router-dom';
import TodoPage from '../../components/common/TodoPage';

// ===================== NGƯỜI 4 PHỤ TRÁCH =====================
// Dùng chung cho 2 route: /recipes/new (thêm) và /recipes/:id/edit (sửa)
export default function RecipeFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);

  return (
    <TodoPage
      title={isEdit ? 'Sửa công thức' : 'Đăng công thức mới'}
      owner="Người 4"
      tasks={[
        'Form: tên món, mô tả, loại món (categoryApi.getAll), thời gian, độ khó, khẩu phần, calo',
        'Danh sách nguyên liệu thêm/bớt động: mảng [{ name, quantity, unit }] + nút "+ Thêm" / "✕"',
        'Các bước thêm/bớt động: mảng [{ content, timer }]',
        'Chọn ảnh: kiểm tra đuôi & dung lượng ở client, xem trước ảnh (URL.createObjectURL)',
        'Gửi bằng FormData: ingredients/steps gửi dạng JSON.stringify',
        'Chế độ sửa: tải dữ liệu cũ bằng recipeApi.getById(id), không phải chủ món -> báo lỗi',
      ]}
    />
  );
}
