import { API_ORIGIN } from '../api/axiosClient';

// Ảnh lưu trên server dạng "/uploads/abc.jpg" -> ghép thêm địa chỉ server.
// Ảnh là link đầy đủ (Cloudinary, http...) thì giữ nguyên. Không có ảnh -> null.
export default function getImageUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${API_ORIGIN}${path}`;
}
