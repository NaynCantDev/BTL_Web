import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import useAuth from '../../hooks/useAuth';
import { resetMealPlan } from '../../store/mealPlanSlice';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    dispatch(resetMealPlan()); // xóa dữ liệu thực đơn của người vừa đăng xuất
    closeMenu();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__logo" onClick={closeMenu}>
          🍲 <span>Sổ tay nấu ăn</span>
        </Link>

        <button
          type="button"
          className="navbar__toggle"
          aria-label="Mở menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <nav className={`navbar__menu ${menuOpen ? 'is-open' : ''}`}>
          <div className="navbar__links">
            <NavLink to="/" end onClick={closeMenu}>Trang chủ</NavLink>
            <NavLink to="/recipes" end onClick={closeMenu}>Công thức</NavLink>

            {isAuthenticated && (
              <>
                <NavLink to="/recipes/new" onClick={closeMenu}>Đăng món</NavLink>
                <NavLink to="/my-recipes" onClick={closeMenu}>Món của tôi</NavLink>
                <NavLink to="/favorites" onClick={closeMenu}>Yêu thích</NavLink>
                <NavLink to="/meal-plan" onClick={closeMenu}>Thực đơn tuần</NavLink>
              </>
            )}

            {isAdmin && (
              <NavLink to="/admin" onClick={closeMenu} className="navbar__admin">
                Quản trị
              </NavLink>
            )}
          </div>

          <div className="navbar__auth">
            {isAuthenticated ? (
              <>
                <NavLink to="/profile" onClick={closeMenu} className="navbar__user">
                  👤 {user.name}
                </NavLink>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                  Đăng xuất
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline btn-sm" onClick={closeMenu}>
                  Đăng nhập
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
