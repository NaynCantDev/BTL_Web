import { useEffect, useState } from 'react';
import reviewApi from '../../api/reviewApi';
import { getErrorMessage } from '../../api/axiosClient';
import Loading from '../../components/common/Loading';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () =>
    reviewApi
      .getAll()
      .then(setReviews)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const toggle = async (review) => {
    try {
      await reviewApi.setVisibility(review._id, !review.isHidden);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="container page">
      <h1>Kiểm duyệt bình luận</h1>
      {error && <div className="alert alert-error">{error}</div>}
      {reviews.length === 0 ? (
        <p>Chưa có đánh giá nào.</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Người dùng</th>
                <th>Món</th>
                <th>Sao</th>
                <th>Bình luận</th>
                <th>Trạng thái</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => (
                <tr key={r._id}>
                  <td>{r.user?.name}</td>
                  <td>{r.recipe?.title}</td>
                  <td>{r.rating} ★</td>
                  <td>{r.comment}</td>
                  <td>{r.isHidden ? 'Đã ẩn' : 'Hiển thị'}</td>
                  <td>
                    <button className="btn btn-outline btn-sm" onClick={() => toggle(r)}>
                      {r.isHidden ? 'Hiện' : 'Ẩn'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
