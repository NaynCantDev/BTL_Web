import TodoPage from '../../components/common/TodoPage';

// ===================== NGƯỜI 3 PHỤ TRÁCH =====================
export default function FavoritesPage() {
  return (
    <TodoPage
      title="Món yêu thích"
      owner="Người 3"
      tasks={[
        'Gọi favoriteApi.getAll() và hiển thị bằng <RecipeCard />',
        'Nút bỏ yêu thích ngay trên trang',
      ]}
    />
  );
}
