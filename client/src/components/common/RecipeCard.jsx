import { Link } from 'react-router-dom';
import getImageUrl from '../../utils/imageUrl';
import { DIFFICULTY_LABELS } from '../../utils/constants';

// Thẻ hiển thị 1 công thức trong danh sách. Dùng chung cho cả nhóm.
export default function RecipeCard({ recipe }) {
  const imageUrl = getImageUrl(recipe.image);

  return (
    <Link to={`/recipes/${recipe._id}`} className="recipe-card">
      <div className="recipe-card__image" style={{ position: 'relative', overflow: 'hidden' }}>
        {imageUrl ? <img src={imageUrl} alt={recipe.title} loading="lazy" /> : <span>🍲</span>}
        {recipe.category && (
          <span
            className="badge"
            style={{
              position: 'absolute',
              top: '10px',
              left: '10px',
              zIndex: 2,
              background: 'rgba(255, 255, 255, 0.95)',
              color: 'var(--color-text)',
              boxShadow: 'var(--shadow)',
              marginRight: 0,
            }}
          >
            {recipe.category.name}
          </span>
        )}
      </div>
      <div className="recipe-card__body">
        <h3 className="recipe-card__title">{recipe.title}</h3>
        <div className="recipe-card__meta">
          <span>⏱ {recipe.cookTime} phút</span>
          <span>📊 {DIFFICULTY_LABELS[recipe.difficulty]}</span>
          <span>⭐ {recipe.ratingCount > 0 ? recipe.avgRating.toFixed(1) : 'Chưa có'}</span>
        </div>
      </div>
    </Link>
  );
}