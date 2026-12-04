import { useEffect, useState } from 'react';
import categoryApi from '../../api/categoryApi';
import { getErrorMessage } from '../../api/axiosClient';
import Loading from '../../components/common/Loading';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await categoryApi.getAll();
      setCategories(Array.isArray(data) ? data : data.categories || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSubmitting(true);
    setError('');
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
      };
      if (editingId) {
        await categoryApi.update(editingId, payload);
      } else {
        await categoryApi.create(payload);
      }
      setName('');
      setDescription('');
      setEditingId(null);
      await fetchCategories();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (category) => {
    setEditingId(category._id);
    setName(category.name);
    setDescription(category.description || '');
    setError('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setError('');
  };

  const handleDelete = async (category) => {
    if (!window.confirm(`Bạn có chắc muốn xóa loại món "${category.name}"?`)) {
      return;
    }

    setError('');
    try {
      await categoryApi.remove(category._id);
      if (editingId === category._id) {
        handleCancelEdit();
      }
      await fetchCategories();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="container page">
      <h1 className="page-title">Quản lý loại món</h1>

      <div className="card" style={{ marginBottom: '20px' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <input
            type="text"
            className="form-control"
            placeholder="Tên loại món (VD: Món chính, Món canh)..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{ flex: '1 1 220px' }}
            required
          />
          <input
            type="text"
            className="form-control"
            placeholder="Mô tả ngắn (không bắt buộc)..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{ flex: '2 1 260px' }}
          />
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {editingId ? 'Cập nhật' : 'Thêm loại món'}
          </button>
          {editingId && (
            <button type="button" className="btn btn-outline" onClick={handleCancelEdit}>
              Hủy
            </button>
          )}
        </form>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loading />
      ) : categories.length === 0 ? (
        <p className="text-muted">Chưa có loại món nào.</p>
      ) : (
        <div className="card">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e0e0e0', textAlign: 'left' }}>
                <th style={{ padding: '10px', width: '60px' }}>STT</th>
                <th style={{ padding: '10px' }}>Tên loại món</th>
                <th style={{ padding: '10px' }}>Mô tả</th>
                <th style={{ padding: '10px', width: '160px' }}>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat, index) => (
                <tr key={cat._id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: '10px' }}>{index + 1}</td>
                  <td style={{ padding: '10px' }}>{cat.name}</td>
                  <td style={{ padding: '10px' }}>{cat.description || '-'}</td>
                  <td style={{ padding: '10px', display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => handleEdit(cat)}
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => handleDelete(cat)}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}