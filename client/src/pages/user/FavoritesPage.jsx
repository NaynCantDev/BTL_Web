import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import favoriteApi from '../../api/favoriteApi';
import { getErrorMessage } from '../../api/axiosClient';
import Loading from '../../components/common/Loading';
import RecipeCard from '../../components/common/RecipeCard';

// ===================== NGƯỜI 3 PHỤ TRÁCH =====================
// Trang "Món yêu thích": danh sách món đã lưu + nút bỏ yêu thích
export default function FavoritesPage() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    favoriteApi
      .getAll()
      .then(setRecipes)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (recipeId) => {
    setError('');
    try {
      await favoriteApi.remove(recipeId);
      // Bỏ món vừa xóa khỏi danh sách ngay trên trang
      setRecipes((list) => list.filter((r) => r._id !== recipeId));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="container page">
      <h1>Món yêu thích</h1>

      {error && <div className="alert alert-error">{error}</div>}

      {recipes.length === 0 ? (
        <p className="text-muted">
          Bạn chưa có món yêu thích nào. <Link to="/recipes">Khám phá công thức</Link>
        </p>
      ) : (
        <div className="grid">
          {recipes.map((recipe) => (
            <div key={recipe._id}>
              <RecipeCard recipe={recipe} />
              <button className="btn btn-outline btn-sm" onClick={() => handleRemove(r._id)}>Bỏ yêu thích</button>
                💔 Bỏ yêu thích
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
