import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import recipeApi from '../../api/recipeApi';
import categoryApi from '../../api/categoryApi';
import useAuth from '../../hooks/useAuth';
import Loading from '../../components/common/Loading';
import imageUrl from '../../utils/imageUrl';
import './RecipeFormPage.css';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 2 * 1024 * 1024; // 2MB

export default function RecipeFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [categories, setCategories] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [cookTime, setCookTime] = useState(30);
  const [difficulty, setDifficulty] = useState('easy');
  const [servings, setServings] = useState(2);
  const [calories, setCalories] = useState(0);

  const [ingredients, setIngredients] = useState([{ name: '', quantity: '', unit: '' }]);
  const [steps, setSteps] = useState([{ content: '', timer: '' }]);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    categoryApi.getAll().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isEdit) return;

    const loadRecipe = async () => {
      try {
        const data = await recipeApi.getById(id);
        const authorId = data.author?._id || data.author;

        if (user && String(authorId) !== String(user._id)) {
          setError('Bạn không có quyền sửa công thức của người khác');
          setLoading(false);
          return;
        }

        setTitle(data.title || '');
        setDescription(data.description || '');
        setCategory(data.category?._id || data.category || '');
        setCookTime(data.cookTime || 30);
        setDifficulty(data.difficulty || 'easy');
        setServings(data.servings || 2);
        setCalories(data.calories || 0);
        setIngredients(
          data.ingredients?.length ? data.ingredients : [{ name: '', quantity: '', unit: '' }]
        );
        setSteps(data.steps?.length ? data.steps : [{ content: '', timer: '' }]);
        if (data.image) setPreview(imageUrl(data.image));
      } catch (err) {
        setError(err.response?.data?.message || 'Không tải được công thức');
      } finally {
        setLoading(false);
      }
    };

    loadRecipe();
  }, [id, isEdit, user]);

  useEffect(() => {
    return () => {
      if (preview && preview.startsWith('blob:')) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const addIngredient = () => {
    setIngredients([...ingredients, { name: '', quantity: '', unit: '' }]);
  };

  const removeIngredient = (index) => {
    if (ingredients.length <= 1) return;
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const updateIngredient = (index, field, value) => {
    setIngredients(
      ingredients.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const addStep = () => {
    setSteps([...steps, { content: '', timer: '' }]);
  };

  const removeStep = (index) => {
    if (steps.length <= 1) return;
    setSteps(steps.filter((_, i) => i !== index));
  };

  const updateStep = (index, field, value) => {
    setSteps(steps.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (!ALLOWED_TYPES.includes(selected.type)) {
      setError('Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP');
      e.target.value = '';
      return;
    }
    if (selected.size > MAX_SIZE) {
      setError('Dung lượng ảnh tối đa là 2MB');
      e.target.value = '';
      return;
    }

    setError('');
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      return setError('Vui lòng nhập tên món ăn');
    }

    const cleanIngredients = ingredients
      .filter((item) => item.name.trim() !== '')
      .map((item) => ({
        name: item.name.trim(),
        quantity: Number(item.quantity) || 0,
        unit: item.unit.trim(),
      }));

    const cleanSteps = steps
      .filter((item) => item.content.trim() !== '')
      .map((item) => ({
        content: item.content.trim(),
        timer: Number(item.timer) || 0,
      }));

    if (cleanIngredients.length === 0) {
      return setError('Vui lòng nhập ít nhất 1 nguyên liệu');
    }
    if (cleanSteps.length === 0) {
      return setError('Vui lòng nhập ít nhất 1 bước làm');
    }

    const fd = new FormData();
    fd.append('title', title.trim());
    fd.append('description', description.trim());
    if (category) fd.append('category', category);
    fd.append('cookTime', String(Number(cookTime) || 1));
    fd.append('difficulty', difficulty);
    fd.append('servings', String(Number(servings) || 2));
    fd.append('calories', String(Number(calories) || 0));
    fd.append('ingredients', JSON.stringify(cleanIngredients));
    fd.append('steps', JSON.stringify(cleanSteps));
    if (file) fd.append('image', file);

    try {
      setSubmitting(true);
      if (isEdit) {
        await recipeApi.update(id, fd);
      } else {
        await recipeApi.create(fd);
      }
      navigate('/my-recipes');
    } catch (err) {
      setError(err.response?.data?.message || 'Lưu công thức thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="container page page-narrow">
      <h1 className="page-title">{isEdit ? 'Sửa công thức' : 'Đăng công thức mới'}</h1>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="card">
        <div className="form-group">
          <label htmlFor="title">Tên món ăn *</label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="VD: Thịt kho tàu trứng vịt"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Mô tả ngắn</label>
          <textarea
            id="description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Giới thiệu ngắn về hương vị hoặc mẹo nấu món này..."
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="category">Loại món</label>
            <select id="category" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">-- Chọn loại món --</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="difficulty">Độ khó</label>
            <select
              id="difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option value="easy">Dễ</option>
              <option value="medium">Trung bình</option>
              <option value="hard">Khó</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="cookTime">Thời gian nấu (phút) *</label>
            <input
              id="cookTime"
              type="number"
              min="1"
              value={cookTime}
              onChange={(e) => setCookTime(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="servings">Khẩu phần (người)</label>
            <input
              id="servings"
              type="number"
              min="1"
              value={servings}
              onChange={(e) => setServings(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="calories">Calo (kcal / phần)</label>
            <input
              id="calories"
              type="number"
              min="0"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="image">Ảnh món ăn (JPG, PNG, WEBP · tối đa 2MB)</label>
          <input
            id="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
          />
          {preview && <img src={preview} alt="Xem trước món ăn" className="rf-preview" />}
        </div>

        <div className="rf-section-head">
          <label>Nguyên liệu *</label>
          <button type="button" className="btn btn-outline btn-sm" onClick={addIngredient}>
            + Thêm nguyên liệu
          </button>
        </div>

        {ingredients.map((item, index) => (
          <div key={index} className="rf-ing-row">
            <input
              type="text"
              className="rf-ing-name"
              placeholder={`Tên nguyên liệu ${index + 1}`}
              value={item.name}
              onChange={(e) => updateIngredient(index, 'name', e.target.value)}
            />
            <input
              type="number"
              min="0"
              step="any"
              placeholder="Số lượng"
              value={item.quantity}
              onChange={(e) => updateIngredient(index, 'quantity', e.target.value)}
            />
            <input
              type="text"
              placeholder="Đơn vị"
              value={item.unit}
              onChange={(e) => updateIngredient(index, 'unit', e.target.value)}
            />
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => removeIngredient(index)}
              disabled={ingredients.length <= 1}
              title="Xóa nguyên liệu"
            >
              ✕
            </button>
          </div>
        ))}

        <div className="rf-section-head">
          <label>Các bước làm *</label>
          <button type="button" className="btn btn-outline btn-sm" onClick={addStep}>
            + Thêm bước
          </button>
        </div>

        {steps.map((step, index) => (
          <div key={index} className="rf-step-box">
            <div className="rf-step-head">
              <span className="badge">Bước {index + 1}</span>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="number"
                  min="0"
                  className="rf-step-timer"
                  placeholder="Hẹn giờ (phút)"
                  value={step.timer}
                  onChange={(e) => updateStep(index, 'timer', e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => removeStep(index)}
                  disabled={steps.length <= 1}
                  title="Xóa bước"
                >
                  ✕
                </button>
              </div>
            </div>
            <textarea
              rows={2}
              placeholder={`Mô tả chi tiết bước ${index + 1}...`}
              value={step.content}
              onChange={(e) => updateStep(index, 'content', e.target.value)}
            />
          </div>
        ))}

        <div className="rf-actions">
          <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>
            Hủy
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Đăng công thức'}
          </button>
        </div>
      </form>
    </div>
  );
}
