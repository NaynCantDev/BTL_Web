import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import recipeApi from '../api/recipeApi';
import { getErrorMessage } from '../api/axiosClient';
import useAuth from '../hooks/useAuth';
import RecipeCard from '../components/common/RecipeCard';
import Loading from '../components/common/Loading';
import './HomePage.css';

const FEATURES = [
  { icon: '🔎', title: 'Tìm theo nguyên liệu', text: 'Nhập những gì có trong tủ lạnh, gợi ý món khớp nhiều nhất.' },
  { icon: '⭐', title: 'Đánh giá & yêu thích', text: 'Chấm sao, bình luận và lưu lại những món bạn thích.' },
  { icon: '📅', title: 'Thực đơn tuần', text: 'Lên lịch 7 ngày × 3 bữa, tự sinh danh sách đi chợ.' },
];

export default function HomePage() {
  const { user } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    recipeApi
      .getAll()
      .then((data) => setRecipes(data.slice(0, 6)))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <section className="container home-hero-wrap">
        <div className="home-hero-card">
          <div>
            <h1>
              Hôm nay nấu món gì ngon?
              <br />
              <span className="text-primary">Mở sổ tay ra là có.</span>
            </h1>
            <p>
              {user ? `Xin chào ${user.name}! ` : ''}
              Khám phá công thức chuẩn vị từ cộng đồng, tìm món theo nguyên liệu đang có và lập
              thực đơn cho cả tuần.
            </p>
            <div className="hero__actions">
              <Link to="/recipes" className="btn btn-primary">
                Khám phá công thức
              </Link>
              {user ? (
                <Link to="/recipes/new" className="btn btn-outline">
                  + Chia sẻ công thức
                </Link>
              ) : (
                <Link to="/register" className="btn btn-outline">
                  Tham gia miễn phí
                </Link>
              )}
            </div>
          </div>
          <div className="hero__art" aria-hidden="true">🥘</div>
        </div>

        {/* Chừa chỗ thanh tìm kiếm & bộ lọc (Phúc - Người 2 gắn tại đây) */}
        <div className="home-search-slot">
          <span className="text-muted text-small">
            🔎 Tìm theo tên món, loại món, độ khó hoặc nguyên liệu đang có...
          </span>
          <Link to="/recipes" className="btn btn-primary btn-sm">
            Tìm kiếm &amp; Lọc
          </Link>
        </div>
      </section>

      <section className="container section">
        <div className="features">
          {FEATURES.map((f) => (
            <div key={f.title} className="card feature">
              <div className="feature__icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p className="text-muted">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="section__head">
          <h2>Công thức mới nhất</h2>
          <Link to="/recipes">Xem tất cả →</Link>
        </div>
        {loading && <Loading />}
        {error && <div className="alert alert-error">{error}</div>}
        {!loading && !error && recipes.length === 0 && (
          <p className="text-muted">Chưa có công thức nào. Hãy chạy lệnh seed hoặc đăng món đầu tiên!</p>
        )}
        <div className="grid">
          {recipes.map((r) => (
            <RecipeCard key={r._id} recipe={r} />
          ))}
        </div>
      </section>
    </>
  );
}