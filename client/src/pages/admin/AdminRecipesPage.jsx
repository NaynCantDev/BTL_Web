import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import recipeApi from '../../api/recipeApi';
import { getErrorMessage } from '../../api/axiosClient';
import Loading from '../../components/common/Loading';
import getImageUrl from '../../utils/imageUrl';

const STATUS_MAP = {
  pending: { label: 'Chờ duyệt', className: 'badge badge-warning' },
  approved: { label: 'Đã duyệt', className: 'badge badge-success' },
  rejected: { label: 'Bị từ chối', className: 'badge badge-danger' },
};

export default function AdminRecipesPage() {
  const [statusFilter, setStatusFilter] = useState('pending');
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchRecipes = async (status) => {
    setLoading(true);
    setError('');
    try {
      const data = await recipeApi.getAllForAdmin(status || undefined);
      setRecipes(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipes(statusFilter);
  }, [statusFilter]);

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await recipeApi.updateStatus(id, newStatus);
      fetchRecipes(statusFilter);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="container page">
      <div className="section__head">
        <h1 className="page-title" style={{ marginBottom: 0 }}>
          Duyệt công thức ({recipes.length})
        </h1>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ width: 'auto', minWidth: '170px' }}
        >
          <option value="pending">Chờ duyệt</option>
          <option value="approved">Đã duyệt</option>
          <option value="rejected">Bị từ chối</option>
          <option value="">Tất cả trạng thái</option>
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loading />
      ) : recipes.length === 0 ? (
        <div className="card text-center">
          <p className="text-muted" style={{ marginBottom: 0 }}>
            Không có công thức nào trong mục này.
          </p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Món ăn</th>
                <th>Tác giả</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {recipes.map((recipe) => {
                const statusInfo = STATUS_MAP[recipe.status] || STATUS_MAP.pending;
                const img = getImageUrl(recipe.image);
                return (
                  <tr key={recipe._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {img ? (
                          <img
                            src={img}
                            alt={recipe.title}
                            style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover' }}
                          />
                        ) : (
                          <span style={{ fontSize: '1.5rem' }}>🍲</span>
                        )}
                        <div>
                          <Link to={`/recipes/${recipe._id}`} style={{ fontWeight: 600 }}>
                            {recipe.title}
                          </Link>
                          <div className="text-small text-muted">
                            {recipe.category?.name || 'Chưa phân loại'} · {recipe.cookTime} phút
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div>{recipe.author?.name || 'Ẩn danh'}</div>
                      <div className="text-small text-muted">{recipe.author?.email}</div>
                    </td>
                    <td>
                      <span className={statusInfo.className}>{statusInfo.label}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {recipe.status !== 'approved' && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => handleUpdateStatus(recipe._id, 'approved')}
                          >
                            Duyệt
                          </button>
                        )}
                        {recipe.status !== 'rejected' && (
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleUpdateStatus(recipe._id, 'rejected')}
                          >
                            Từ chối
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}