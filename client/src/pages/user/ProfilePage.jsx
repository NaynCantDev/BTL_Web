import { useState } from 'react';
import useAuth from '../../hooks/useAuth';
import { getErrorMessage } from '../../api/axiosClient';
import { ROLE_LABELS } from '../../utils/constants';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user.name);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (passwords.newPassword && passwords.newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Mật khẩu mới tối thiểu 6 ký tự' });
      return;
    }

    // Chỉ gửi mật khẩu khi người dùng có nhập mật khẩu mới
    const data = { name };
    if (passwords.newPassword) {
      data.currentPassword = passwords.currentPassword;
      data.newPassword = passwords.newPassword;
    }

    try {
      await updateProfile(data);
      setPasswords({ currentPassword: '', newPassword: '' });
      setMessage({ type: 'success', text: 'Đã cập nhật thông tin' });
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err) });
    }
  };

  return (
    <div className="container page page-narrow">
      <h1 className="page-title">Hồ sơ của tôi</h1>

      <div className="card profile-info">
        <div className="avatar">{user.name.charAt(0).toUpperCase()}</div>
        <div>
          <strong>{user.name}</strong>
          <div className="text-muted">{user.email}</div>
          <span className={`badge ${user.role === 'admin' ? 'badge-danger' : ''}`}>
            {ROLE_LABELS[user.role]}
          </span>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        {message.text && <div className={`alert alert-${message.type}`}>{message.text}</div>}

        <div className="form-group">
          <label htmlFor="name">Họ tên</label>
          <input id="name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <h3>Đổi mật khẩu</h3>
        <p className="text-muted text-small">Bỏ trống nếu không muốn đổi.</p>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="currentPassword">Mật khẩu hiện tại</label>
            <input
              id="currentPassword"
              type="password"
              autoComplete="current-password"
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label htmlFor="newPassword">Mật khẩu mới</label>
            <input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary">Lưu thay đổi</button>
      </form>
    </div>
  );
}
