// Kiểm tra user có phải chủ của document không (so sánh id dạng chuỗi)
// Dùng cho: sửa/xóa công thức (Người 4), sửa/xóa đánh giá (Người 3)
const isOwner = (ownerId, user) => {
  if (!ownerId || !user) return false;
  const id = ownerId._id || ownerId; // ownerId có thể đã được populate
  return id.toString() === user._id.toString();
};

const isOwnerOrAdmin = (ownerId, user) => {
  return isOwner(ownerId, user) || (user && user.role === 'admin');
};

module.exports = { isOwner, isOwnerOrAdmin };
