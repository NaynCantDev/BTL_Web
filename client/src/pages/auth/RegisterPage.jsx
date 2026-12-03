import { useState } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { getErrorMessage } from '../../api/axiosClient';

// Kiểm tra dữ liệu ở client trước khi gửi (server vẫn kiểm tra lại)
const validate = ({ name, email, password, confirmPassword }) => {
  if (!name.trim()) return 'Vui lòng nhập họ tên';
  if (!/^\S+@\S+\.\S+$/.test(email)) return 'Email không hợp lệ';
  if (password.length < 6) return 'Mật khẩu tối thiểu 6 ký tự';
  if (password !== confirmPassword) return 'Mật khẩu nhập lại không khớp';
  return '';
};

export default function RegisterPage() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const message = validate(form);
    if (message) {
      setError(message);
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await register(form.name.trim(), form.email.trim(), form.password);
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={handleSubmit} noValidate>
        <h1>Tạo tài khoản</h1>
        <p className="text-muted">Chia sẻ công thức và lập thực đơn cho cả tuần</p>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-group">
          <label htmlFor="name">Họ tên</label>
          <input id="name" name="name" value={form.name} onChange={handleChange} placeholder="Nguyễn Văn A" />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            placeholder="ban@vidu.com"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="password">Mật khẩu</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="confirmPassword">Nhập lại mật khẩu</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={handleChange}
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Đang tạo tài khoản...' : 'Đăng ký'}
        </button>

        <p className="auth-card__footer">
          Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
        </p>
      </form>
    </div>
  );
}
