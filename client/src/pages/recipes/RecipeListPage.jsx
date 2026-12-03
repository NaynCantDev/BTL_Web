import { useEffect, useState } from 'react';
import recipeApi from '../../api/recipeApi';
import { getErrorMessage } from '../../api/axiosClient';
import RecipeCard from '../../components/common/RecipeCard';
import Loading from '../../components/common/Loading';

// Bản cơ bản (Lead): hiện tất cả công thức đã duyệt.
// ===================== NGƯỜI 2 MỞ RỘNG =====================
// TODO (Người 2):
//  - Ô tìm theo tên dùng useDebounce -> gọi recipeApi.getAll({ q, category, difficulty, maxTime })
//  - Bộ lọc: loại món (categoryApi.getAll), độ khó, thời gian nấu
//  - Tab/ô "Tìm theo nguyên liệu": nhập nhiều nguyên liệu (dạng tag) -> recipeApi.searchByIngredients
//    hiển thị thêm "Khớp 2/3 nguyên liệu" cho mỗi món
export default function RecipeListPage() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    recipeApi
      .getAll()
      .then(setRecipes)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container page">
      <h1 className="page-title">Tất cả công thức</h1>

      <div className="card filter-bar placeholder-box">
        🔎 Khu vực tìm kiếm & bộ lọc — <strong>Người 2</strong> làm tại đây
      </div>

      {loading && <Loading />}
      {error && <div className="alert alert-error">{error}</div>}
      {!loading && !error && recipes.length === 0 && (
        <p className="text-muted">Không có công thức nào.</p>
      )}

      <div className="grid">
        {recipes.map((r) => (
          <RecipeCard key={r._id} recipe={r} />
        ))}
      </div>
    </div>
  );
}
