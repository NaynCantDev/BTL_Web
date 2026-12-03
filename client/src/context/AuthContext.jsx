import { createContext, useEffect, useState } from 'react';
import authApi from '../api/authApi';
import { TOKEN_KEY } from '../api/axiosClient';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // loading = true trong lúc đang hỏi server xem token cũ còn dùng được không
  const [loading, setLoading] = useState(true);

  // 1. Khi mở/tải lại trang: nếu còn token thì gọi /auth/me để lấy lại thông tin user
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return;
    }
    authApi
      .getMe()
      .then((data) => setUser(data.user))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  // 2. Khi axiosClient phát hiện token hết hạn (401) -> đăng xuất trên giao diện
  useEffect(() => {
    const handleForceLogout = () => setUser(null);
    window.addEventListener('auth:logout', handleForceLogout);
    return () => window.removeEventListener('auth:logout', handleForceLogout);
  }, []);

  // Lưu token + user sau khi đăng nhập / đăng ký thành công
  const saveSession = (data) => {
    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
    return data.user;
  };

  const login = async (email, password) => {
    const data = await authApi.login({ email, password });
    return saveSession(data);
  };

  const register = async (name, email, password) => {
    const data = await authApi.register({ name, email, password });
    return saveSession(data);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  const updateProfile = async (formValues) => {
    const data = await authApi.updateMe(formValues);
    setUser(data.user);
    return data.user;
  };

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
