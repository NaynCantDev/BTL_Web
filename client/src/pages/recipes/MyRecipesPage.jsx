import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import recipeApi from '../../api/recipeApi';
import Loading from '../../components/common/Loading';
import imageUrl from '../../utils/imageUrl';

const STATUS_MAP = {
  pending: { label: 'Chờ duyệt', className: 'badge badge-warning' },
  approved: { label: 'Đã duyệt', className: 'badge badge-success' },
  rejected: { label: 'Bị từ chối', className: 'badge badge-danger' },
};

export default function MyRecipesPage() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMyRecipes = async () => {
      try {
        const data = await recipeApi.getMine();
        setRecipes(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Không tải được danh sách công thức');
      } finally {
        setLoading(false);
      }
    };

    fetchMyRecipes();
  }, []);

  const handleDelete = async (id, title) => {
    const confirmed = window.confirm(`Bạn chắc chắn muốn xóa món "${title}"?`);
    if (!confirmed) return;

    try {
      await recipeApi.remove(id);
      setRecipes((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Xóa công thức thất bại');
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="container page">
      <div className="section__head">
        <h1 className="page-title" style={{ marginBottom: 0 }}>
          Công thức của tôi ({recipes.length})
        </h1>
        <Link to="/recipes/new" className="btn btn-primary btn-sm">
          + Đăng công thức mới
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {recipes.length === 0 ? (
        <div className="card text-center">
          <p className="text-muted">Bạn chưa đăng công thức nào.</p>
          <Link to="/recipes/new" className="btn btn-primary">
            Đăng món đầu tiên
          </Link>
        </div>
      ) : (
        <div className="grid">
          {recipes.map((recipe) => {
            const statusInfo = STATUS_MAP[recipe.status] || STATUS_MAP.pending;
            return (
              <div key={recipe._id} className="recipe-card">
                <Link to={`/recipes/${recipe._id}`} className="recipe-card__image">
                  {recipe.image ? (
                    <img src={imageUrl(recipe.image)} alt={recipe.title} />
                  ) : (
                    <span>🍲</span>
                  )}
                </Link>

                <div className="recipe-card__body">
                  <div>
                    <span className={statusInfo.className}>{statusInfo.label}</span>
                    {recipe.category?.name && <span className="badge">{recipe.category.name}</span>}
                  </div>

                  <h3 className="recipe-card__title">
                    <Link to={`/recipes/${recipe._id}`} style={{ color: 'inherit' }}>
                      {recipe.title}
                    </Link>
                  </h3>

                  <div className="recipe-card__meta">
                    <span>⏱ {recipe.cookTime} phút</span>
                    <span>🍽 {recipe.servings} người</span>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
                    <Link
                      to={`/recipes/${recipe._id}/edit`}
                      className="btn btn-outline btn-sm"
                      style={{ flex: 1 }}
                    >
                      Sửa
                    </Link>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => handleDelete(recipe._id, recipe.title)}
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}