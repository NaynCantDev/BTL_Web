import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import recipeApi from '../../api/recipeApi';
import { getErrorMessage } from '../../api/axiosClient';

// Trang chủ khu quản trị (Lead). Mỗi thẻ dẫn tới trang chức năng của từng người.
const ADMIN_MENU = [
  { to: '/admin/recipes', icon: '📝', title: 'Duyệt công thức', text: 'Duyệt / từ chối công thức mới', owner: 'Người 4' },
  { to: '/admin/reviews', icon: '💬', title: 'Kiểm duyệt bình luận', text: 'Ẩn bình luận vi phạm', owner: 'Người 3' },
  { to: '/admin/categories', icon: '🗂️', title: 'Loại món', text: 'Thêm / sửa / xóa loại món', owner: 'Người 2' },
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [topRecipes, setTopRecipes] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    recipeApi
      .getTopRated()
      .then(setTopRecipes)
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  return (
    <div className="container page">
      <h1 className="page-title">Khu vực quản trị</h1>
      <p className="text-muted">Xin chào {user.name}, chọn chức năng cần quản lý.</p>

      <div className="grid">
        {ADMIN_MENU.map((item) => (
          <Link key={item.to} to={item.to} className="card admin-card">
            <div className="feature__icon">{item.icon}</div>
            <h3>{item.title}</h3>
            <p className="text-muted">{item.text}</p>
            <span className="badge badge-warning">{item.owner}</span>
          </Link>
        ))}
      </div>

      <section className="card">
        <h2>🏆 Món được đánh giá cao nhất</h2>
        {error && <div className="alert alert-error">{error}</div>}
        {topRecipes.length === 0 ? (
          <p className="text-muted">Chưa có món nào được đánh giá.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Món</th>
                <th>Điểm TB</th>
                <th>Lượt đánh giá</th>
              </tr>
            </thead>
            <tbody>
              {topRecipes.map((r, i) => (
                <tr key={r._id}>
                  <td>{i + 1}</td>
                  <td>
                    <Link to={`/recipes/${r._id}`}>{r.title}</Link>
                  </td>
                  <td>⭐ {r.avgRating.toFixed(1)}</td>
                  <td>{r.ratingCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
