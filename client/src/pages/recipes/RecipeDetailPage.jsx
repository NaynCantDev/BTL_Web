import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import recipeApi from '../../api/recipeApi';
import { getErrorMessage } from '../../api/axiosClient';
import useAuth from '../../hooks/useAuth';
import Loading from '../../components/common/Loading';
import getImageUrl from '../../utils/imageUrl';
import { DIFFICULTY_LABELS, STATUS_LABELS } from '../../utils/constants';

// Bản cơ bản (Lead): hiện thông tin, nguyên liệu, các bước.
// Người 3 thêm: nút Yêu thích + khu vực đánh giá (ReviewSection)
// Người 4 thêm: nút Sửa / Xóa khi user là chủ món
// Người 5 thêm: chỉnh khẩu phần tự tính lại nguyên liệu + chế độ nấu từng bước có hẹn giờ
export default function RecipeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    recipeApi
      .getById(id)
      .then(setRecipe)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loading />;
  if (error) {
    return (
      <div className="container page">
        <div className="alert alert-error">{error}</div>
        <Link to="/recipes">← Quay lại danh sách</Link>
      </div>
    );
  }

  const imageUrl = getImageUrl(recipe.image);
  const isOwner = user && recipe.author && user._id === recipe.author._id;

  const handleDelete = async () => {
    const confirmed = window.confirm(`Bạn chắc chắn muốn xóa món "${recipe.title}"?`);
    if (!confirmed) return;
    try {
      await recipeApi.remove(recipe._id);
      navigate('/my-recipes');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="container page">
      <Link to="/recipes" className="back-link">← Tất cả công thức</Link>

      <div className="detail">
        <div className="detail__image">
          {imageUrl ? <img src={imageUrl} alt={recipe.title} /> : <span>🍲</span>}
        </div>

        <div className="detail__info">
          {recipe.status !== 'approved' && (
            <span className="badge badge-warning">{STATUS_LABELS[recipe.status]}</span>
          )}
          {recipe.category && <span className="badge">{recipe.category.name}</span>}
          <h1>{recipe.title}</h1>
          <p className="text-muted">{recipe.description}</p>

          <div className="detail__stats">
            <div><strong>{recipe.cookTime}</strong><span>phút</span></div>
            <div><strong>{DIFFICULTY_LABELS[recipe.difficulty]}</strong><span>độ khó</span></div>
            <div><strong>{recipe.servings}</strong><span>khẩu phần</span></div>
            <div>
              <strong>{recipe.ratingCount > 0 ? `⭐ ${recipe.avgRating.toFixed(1)}` : '—'}</strong>
              <span>{recipe.ratingCount} đánh giá</span>
            </div>
          </div>

          <p className="text-small text-muted">
            Đăng bởi <strong>{recipe.author?.name}</strong>
            {isOwner && ' (bạn)'}
          </p>

          {/* TODO Người 3: nút ❤️ Yêu thích */}
          {isOwner && (
            <div style={{ display: 'flex', gap: '10px', marginTop: '12px', flexWrap: 'wrap' }}>
              <Link to={`/recipes/${recipe._id}/edit`} className="btn btn-outline btn-sm">
                Sửa công thức
              </Link>
              <button type="button" className="btn btn-danger btn-sm" onClick={handleDelete}>
                Xóa công thức
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="detail__body">
        <section className="card">
          <h2>Nguyên liệu</h2>
          {/* TODO Người 5: ô chỉnh khẩu phần -> quantity * (khẩu phần mới / recipe.servings) */}
          <ul className="ingredient-list">
            {recipe.ingredients.map((ing, index) => (
              <li key={index}>
                <span>{ing.name}</span>
                <strong>
                  {ing.quantity} {ing.unit}
                </strong>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2>Các bước thực hiện</h2>
          {/* TODO Người 5: nút "Bắt đầu nấu" -> chế độ từng bước có hẹn giờ (step.timer) */}
          <ol className="step-list">
            {recipe.steps.map((step, index) => (
              <li key={index}>
                <p>{step.content}</p>
                {step.timer > 0 && <span className="badge">⏱ {step.timer} phút</span>}
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="card placeholder-box">
        ⭐ Khu vực đánh giá & bình luận — <strong>Người 3</strong> làm tại đây
      </section>
    </div>
  );
}