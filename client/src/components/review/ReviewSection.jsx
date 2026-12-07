import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import reviewApi from '../../api/reviewApi';
import { getErrorMessage } from '../../api/axiosClient';
import useAuth from '../../hooks/useAuth';
import Loading from '../common/Loading';
import StarRating from './StarRating';

// Khu vực đánh giá & bình luận của 1 món
// onChanged: gọi sau khi tạo/sửa/xóa để trang cha tải lại điểm trung bình
export default function ReviewSection({ recipeId, onChanged }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [hiddenByAdmin, setHiddenByAdmin] = useState(false);

  const loadReviews = useCallback(
    () =>
      reviewApi
        .getByRecipe(recipeId)
        .then(setReviews)
        .catch((err) => setError(getErrorMessage(err))),
    [recipeId]
  );

  useEffect(() => {
    setLoading(true);
    loadReviews().finally(() => setLoading(false));
  }, [loadReviews]);

  const myReview = user ? reviews.find((r) => r.user && r.user._id === user._id) : null;

  const startEdit = () => {
    setRating(myReview.rating);
    setComment(myReview.comment || '');
    setEditing(true);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating < 1) {
      setError('Vui lòng chọn số sao');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      if (editing && myReview) {
        await reviewApi.update(myReview._id, { rating, comment });
      } else {
        await reviewApi.create(recipeId, { rating, comment });
      }
      setEditing(false);
      setRating(0);
      setComment('');
      await loadReviews();
      if (onChanged) onChanged();
    } catch (err) {
      // 409: đã có đánh giá nhưng không hiện trong danh sách -> đã bị admin ẩn
      if (err.response && err.response.status === 409) {
        setHiddenByAdmin(true);
      } else {
        setError(getErrorMessage(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Bạn chắc chắn muốn xóa đánh giá này?')) return;
    setError('');
    try {
      await reviewApi.remove(myReview._id);
      await loadReviews();
      if (onChanged) onChanged();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const showForm = user && !hiddenByAdmin && (!myReview || editing);

  return (
    <section className="card">
      <h2>Đánh giá & bình luận</h2>

      {error && <div className="alert alert-error">{error}</div>}

      {!user && (
        <p>
          <Link to="/login">Đăng nhập để đánh giá</Link>
        </p>
      )}

      {user && hiddenByAdmin && (
        <div className="alert alert-error">
          Bạn đã đánh giá món này, và đánh giá của bạn đã bị quản trị viên ẩn.
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Chấm điểm của bạn</label>
            <div>
              <StarRating value={rating} onChange={setRating} />
            </div>
          </div>
          <div className="form-group">
            <label>Bình luận</label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Chia sẻ cảm nhận của bạn về món này..."
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Đang gửi...' : editing ? 'Lưu thay đổi' : 'Gửi đánh giá'}
          </button>{' '}
          {editing && (
            <button type="button" className="btn btn-outline" onClick={() => setEditing(false)}>
              Hủy
            </button>
          )}
        </form>
      )}

      {user && myReview && !editing && (
        <div>
          <p>
            <strong>Đánh giá của bạn:</strong> <StarRating value={myReview.rating} readOnly />
          </p>
          {myReview.comment && <p>{myReview.comment}</p>}
          <button className="btn btn-outline btn-sm" onClick={startEdit}>Sửa</button>{' '}
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>Xóa</button>
        </div>
      )}

      <hr />

      {loading ? (
        <Loading />
      ) : reviews.length === 0 ? (
        <p className="text-muted">Chưa có đánh giá nào. Hãy là người đầu tiên!</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {reviews.map((r) => (
            <li key={r._id} style={{ marginBottom: 16 }}>
              <strong>{r.user?.name || 'Ẩn danh'}</strong>{' '}
              <StarRating value={r.rating} readOnly />
              <span className="text-small text-muted">
                {' '}
                {new Date(r.createdAt).toLocaleDateString('vi-VN')}
              </span>
              {r.comment && <p>{r.comment}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
