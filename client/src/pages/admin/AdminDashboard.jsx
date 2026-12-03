import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

// Trang chủ khu quản trị (Lead). Mỗi thẻ dẫn tới trang chức năng của từng người.
const ADMIN_MENU = [
  { to: '/admin/recipes', icon: '📝', title: 'Duyệt công thức', text: 'Duyệt / từ chối công thức mới', owner: 'Người 4' },
  { to: '/admin/reviews', icon: '💬', title: 'Kiểm duyệt bình luận', text: 'Ẩn bình luận vi phạm', owner: 'Người 3' },
  { to: '/admin/categories', icon: '🗂️', title: 'Loại món', text: 'Thêm / sửa / xóa loại món', owner: 'Người 2' },
];

export default function AdminDashboard() {
  const { user } = useAuth();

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

      <section className="card placeholder-box">
        🏆 Bảng món được đánh giá cao nhất (recipeApi.getTopRated) — <strong>Người 3</strong> làm tại đây
      </section>
    </div>
  );
}
