import { Link } from 'react-router-dom';
import getImageUrl from '../../utils/imageUrl';
import { DIFFICULTY_LABELS } from '../../utils/constants';
import './RecipeCard.css';

// Thẻ hiển thị 1 công thức trong danh sách. Dùng chung cho cả nhóm.
export default function RecipeCard({ recipe }) {
  const imageUrl = getImageUrl(recipe.image);

  return (
    <Link to={`/recipes/${recipe._id}`} className="recipe-card">
      <div className="recipe-card__image">
        {imageUrl ? <img src={imageUrl} alt={recipe.title} loading="lazy" /> : <span>🍲</span>}
        {recipe.category && (
          <span className="badge recipe-card__badge">{recipe.category.name}</span>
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
