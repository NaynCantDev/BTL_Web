import TodoPage from '../../components/common/TodoPage';

// ===================== NGƯỜI 3 PHỤ TRÁCH =====================
export default function AdminReviewsPage() {
  return (
    <TodoPage
      title="Kiểm duyệt bình luận"
      owner="Người 3"
      tasks={[
        'Bảng tất cả đánh giá: reviewApi.getAll()',
        'Nút Ẩn / Hiện: reviewApi.setVisibility(id, true | false)',
        'Ẩn xong phải tính lại điểm trung bình của món (ở server)',
      ]}
    />
  );
}
