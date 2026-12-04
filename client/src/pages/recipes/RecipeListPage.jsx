import { useEffect, useState } from 'react';
import recipeApi from '../../api/recipeApi';
import categoryApi from '../../api/categoryApi';
import { getErrorMessage } from '../../api/axiosClient';
import useDebounce from '../../hooks/useDebounce';
import RecipeCard from '../../components/common/RecipeCard';
import Loading from '../../components/common/Loading';

export default function RecipeListPage() {
  const [recipes, setRecipes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [mode, setMode] = useState('filter');

  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [maxTime, setMaxTime] = useState('');

  const [ingText, setIngText] = useState('');
  const [ingredientTags, setIngredientTags] = useState([]);

  const debouncedQ = useDebounce(q, 500);

  useEffect(() => {
    categoryApi
      .getAll()
      .then((data) => setCategories(Array.isArray(data) ? data : data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (mode !== 'filter') return;

    setLoading(true);
    setError('');

    const params = {};
    if (debouncedQ.trim()) params.q = debouncedQ.trim();
    if (category) params.category = category;
    if (difficulty) params.difficulty = difficulty;
    if (maxTime) params.maxTime = maxTime;

    recipeApi
      .getAll(params)
      .then((data) => setRecipes(Array.isArray(data) ? data : data.recipes || []))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [mode, debouncedQ, category, difficulty, maxTime]);

  useEffect(() => {
    if (mode !== 'ingredients') return;

    if (ingredientTags.length === 0) {
      setRecipes([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    recipeApi
      .searchByIngredients(ingredientTags)
      .then((data) => setRecipes(Array.isArray(data) ? data : data.recipes || []))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [mode, ingredientTags]);

  const handleAddTag = (e) => {
    e.preventDefault();
    const cleaned = ingText.trim().toLowerCase();
    if (!cleaned) return;
    if (!ingredientTags.includes(cleaned)) {
      setIngredientTags([...ingredientTags, cleaned]);
    }
    setIngText('');
  };

  const handleIngKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const cleaned = ingText.trim().toLowerCase();
      if (cleaned && !ingredientTags.includes(cleaned)) {
        setIngredientTags([...ingredientTags, cleaned]);
      }
      setIngText('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setIngredientTags(ingredientTags.filter((tag) => tag !== tagToRemove));
  };

  const handleReset = () => {
    setQ('');
    setCategory('');
    setDifficulty('');
    setMaxTime('');
    setIngText('');
    setIngredientTags([]);
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    setError('');
  };

  return (
    <div className="container page">
      <h1 className="page-title">Tất cả công thức</h1>

      <div className="card filter-bar" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
          <button
            type="button"
            className={`btn ${mode === 'filter' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => switchMode('filter')}
          >
            Tìm theo tên & Bộ lọc
          </button>
          <button
            type="button"
            className={`btn ${mode === 'ingredients' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => switchMode('ingredients')}
          >
            Tìm theo nguyên liệu đang có
          </button>
        </div>

        {mode === 'filter' ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
            <input
              type="text"
              className="form-control"
              placeholder="Tìm tên món ăn..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              style={{ flex: '1 1 220px' }}
            />

            <select
              className="form-control"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{ flex: '1 1 160px' }}
            >
              <option value="">Tất cả loại món</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <select
              className="form-control"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              style={{ flex: '1 1 140px' }}
            >
              <option value="">Tất cả độ khó</option>
              <option value="easy">Dễ</option>
              <option value="medium">Trung bình</option>
              <option value="hard">Khó</option>
            </select>

            <select
              className="form-control"
              value={maxTime}
              onChange={(e) => setMaxTime(e.target.value)}
              style={{ flex: '1 1 150px' }}
            >
              <option value="">Thời gian nấu</option>
              <option value="15">Dưới 15 phút</option>
              <option value="30">Dưới 30 phút</option>
              <option value="60">Dưới 60 phút</option>
            </select>

            <button type="button" className="btn btn-outline" onClick={handleReset}>
              Xóa lọc
            </button>
          </div>
        ) : (
          <div>
            <form onSubmit={handleAddTag} style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
              <input
                type="text"
                className="form-control"
                placeholder="Nhập nguyên liệu rồi nhấn Enter (VD: trứng gà, cà chua)..."
                value={ingText}
                onChange={(e) => setIngText(e.target.value)}
                onKeyDown={handleIngKeyDown}
              />
              <button type="submit" className="btn btn-primary">
                Thêm
              </button>
              {ingredientTags.length > 0 && (
                <button type="button" className="btn btn-outline" onClick={handleReset}>
                  Xóa hết
                </button>
              )}
            </form>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {ingredientTags.map((tag) => (
                <span
                  key={tag}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: '#fff3e0',
                    color: '#e65100',
                    border: '1px solid #ffcc80',
                    padding: '4px 10px',
                    borderRadius: '16px',
                    fontSize: '14px',
                  }}
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      color: '#e65100',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                    }}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {loading && <Loading />}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && mode === 'ingredients' && ingredientTags.length === 0 && (
        <p className="text-muted">Nhập các nguyên liệu bạn đang có ở trên để tìm món phù hợp.</p>
      )}

      {!loading && !error && recipes.length === 0 && (mode === 'filter' || ingredientTags.length > 0) && (
        <p className="text-muted">Không có công thức nào phù hợp.</p>
      )}

      <div className="grid">
        {recipes.map((r) => (
          <div key={r._id}>
            {mode === 'ingredients' && r.matchCount !== undefined && (
              <div
                style={{
                  background: '#e8f5e9',
                  color: '#2e7d32',
                  padding: '4px 10px',
                  borderRadius: '6px 6px 0 0',
                  fontSize: '13px',
                  fontWeight: '600',
                }}
              >
                Khớp {r.matchCount}/{ingredientTags.length} nguyên liệu đang có (tổng {r.totalIngredients} nguyên liệu)
              </div>
            )}
            <RecipeCard recipe={r} />
          </div>
        ))}
      </div>
    </div>
  );
}
