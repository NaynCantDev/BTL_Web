import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import recipeApi from '../../api/recipeApi';
import favoriteApi from '../../api/favoriteApi';
import { getErrorMessage } from '../../api/axiosClient';
import useAuth from '../../hooks/useAuth';
import ReviewSection from '../../components/review/ReviewSection';
import CookingModeModal from '../../components/recipe/CookingModeModal';
import Loading from '../../components/common/Loading';
import getImageUrl from '../../utils/imageUrl';
import { DIFFICULTY_LABELS, STATUS_LABELS } from '../../utils/constants';
import { roundQuantity } from '../../store/mealPlanSlice';
import './RecipeDetailPage.css';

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
  const [isFav, setIsFav] = useState(false);
  const [servings, setServings] = useState(1);
  const [cookingOpen, setCookingOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    setCookingOpen(false);
    recipeApi
      .getById(id)
      .then((data) => {
        setRecipe(data);
        setServings(data.servings || 1);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  // Kiểm tra món này đã nằm trong danh sách yêu thích chưa
  useEffect(() => {
    if (!user) {
      setIsFav(false);
      return;
    }
    favoriteApi
      .getAll()
      .then((list) => setIsFav(list.some((r) => r._id === id)))
      .catch(() => {});
  }, [user, id]);

  // Tải lại món (để cập nhật điểm trung bình) mà không hiện màn hình Loading
  const reloadRecipe = () =>
    recipeApi.getById(id).then(setRecipe).catch(() => {});

  const toggleFavorite = async () => {
    try {
      if (isFav) await favoriteApi.remove(id);
      else await favoriteApi.add(id);
      setIsFav(!isFav);
    } catch (err) {
      window.alert(getErrorMessage(err));
    }
  };

  if (loading) return <Loading />;
  if (error) {
    return (
      <div className="container page">
        <div className="alert alert-error">{error}</div>
        <Link to="/recipes">← Quay lại danh sách</Link>
      </div>
    );
  }
  if (!recipe) return null;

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
            {recipe.calories > 0 && (
              <>
                {' '}
                • 🔥 <strong>{recipe.calories} kcal</strong>/khẩu phần
              </>
            )}
          </p>

          <div style={{ display: 'flex', gap: '10px', marginTop: '12px', flexWrap: 'wrap' }}>
            {recipe.steps?.length > 0 && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setCookingOpen(true)}
              >
                🍳 Bắt đầu nấu
              </button>
            )}
            {user && (
              <button type="button" className="btn btn-outline btn-sm" onClick={toggleFavorite}>
                {isFav ? '❤️ Đã yêu thích' : '🤍 Yêu thích'}
              </button>
            )}
            {isOwner && (
              <>
                <Link to={`/recipes/${recipe._id}/edit`} className="btn btn-outline btn-sm">
                  Sửa công thức
                </Link>
                <button type="button" className="btn btn-danger btn-sm" onClick={handleDelete}>
                  Xóa công thức
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="detail__body">
        <section className="card">
          <div className="rd-card-head">
            <h2>Nguyên liệu</h2>
            <div className="rd-servings-box">
              <span className="text-small text-muted">Khẩu phần:</span>
              <div className="rd-servings-stepper">
                <button
                  type="button"
                  aria-label="Giảm khẩu phần"
                  onClick={() => setServings((s) => Math.max(1, s - 1))}
                >
                  −
                </button>
                <input
                  type="number"
                  min={1}
                  max={50}
                  aria-label="Số khẩu phần"
                  value={servings}
                  onChange={(e) =>
                    setServings(Math.max(1, Math.min(50, Number(e.target.value) || 1)))
                  }
                />
                <button
                  type="button"
                  aria-label="Tăng khẩu phần"
                  onClick={() => setServings((s) => Math.min(50, s + 1))}
                >
                  +
                </button>
              </div>
              {servings !== recipe.servings && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setServings(recipe.servings || 1)}
                >
                  Gốc ({recipe.servings})
                </button>
              )}
            </div>
          </div>

          {(servings !== recipe.servings || recipe.calories > 0) && (
            <p className="rd-servings-note">
              {servings !== recipe.servings && (
                <>
                  Đang quy đổi từ <strong>{recipe.servings}</strong> lên{' '}
                  <strong>{servings}</strong> khẩu phần.{' '}
                </>
              )}
              {recipe.calories > 0 && (
                <>
                  Tổng calo: <strong>{recipe.calories * servings} kcal</strong>
                </>
              )}
            </p>
          )}

          <ul className="ingredient-list">
            {(recipe.ingredients || []).map((ing, index) => {
              const baseServings = recipe.servings > 0 ? recipe.servings : 1;
              const scaledQty =
                Number(ing.quantity) > 0
                  ? roundQuantity((Number(ing.quantity) * servings) / baseServings)
                  : 0;
              return (
                <li key={index}>
                  <span>{ing.name}</span>
                  <strong>
                    {scaledQty > 0 ? `${scaledQty} ${ing.unit}`.trim() : ing.unit || 'vừa đủ'}
                  </strong>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="card">
          <div className="rd-card-head">
            <h2>Các bước thực hiện</h2>
            {recipe.steps?.length > 0 && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setCookingOpen(true)}
              >
                ⏱ Chế độ nấu từng bước
              </button>
            )}
          </div>
          <ol className="step-list">
            {(recipe.steps || []).map((step, index) => (
              <li key={index}>
                <p>{step.content}</p>
                {step.timer > 0 && <span className="badge">⏱ {step.timer} phút</span>}
              </li>
            ))}
          </ol>
        </section>
      </div>

      <CookingModeModal
        isOpen={cookingOpen}
        recipe={recipe}
        servings={servings}
        onClose={() => setCookingOpen(false)}
      />

      <ReviewSection recipeId={recipe._id} onChanged={reloadRecipe} />
    </div>
  );
}