import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

// Custom hook: lấy thông tin đăng nhập ở bất kỳ component nào
// Ví dụ: const { user, isAdmin, logout } = useAuth();
export default function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth phải được dùng bên trong <AuthProvider>');
  }
  return context;
}
