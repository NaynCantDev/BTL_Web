import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import Loading from '../components/common/Loading';

// Bảo vệ route cần ĐĂNG NHẬP. Truyền roles để giới hạn vai trò, vd roles={['admin']}
export function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loading text="Đang kiểm tra đăng nhập..." />;

  // Chưa đăng nhập -> sang trang login, nhớ trang đang muốn vào để quay lại sau
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Đã đăng nhập nhưng sai vai trò -> trang 403
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}

// Route chỉ dành cho KHÁCH (login, register). Đã đăng nhập thì chuyển đi chỗ khác
export function GuestRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loading />;

  if (user) {
    const defaultPage = user.role === 'admin' ? '/admin' : '/';
    const from = location.state?.from?.pathname || defaultPage;
    return <Navigate to={from} replace />;
  }

  return <Outlet />;
}
