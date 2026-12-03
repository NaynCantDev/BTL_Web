import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="container page status-page">
      <div className="status-page__code">404</div>
      <h1>Không tìm thấy trang</h1>
      <p className="text-muted">Có thể đường dẫn đã sai hoặc trang đã bị xóa.</p>
      <Link to="/" className="btn btn-primary">Về trang chủ</Link>
    </div>
  );
}
