import { Link } from 'react-router-dom';

export default function ForbiddenPage() {
  return (
    <div className="container page status-page">
      <div className="status-page__code">403</div>
      <h1>Bạn không có quyền truy cập trang này</h1>
      <p className="text-muted">Trang này chỉ dành cho quản trị viên.</p>
      <Link to="/" className="btn btn-primary">Về trang chủ</Link>
    </div>
  );
}
