import { API_ORIGIN } from '../api/axiosClient';

// Ảnh upload lên server dạng "/uploads/abc.jpg" -> ghép thêm địa chỉ server.
// Ảnh tĩnh trong client/public (vd "/images/...") hoặc link http... -> giữ nguyên.
export default function getImageUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  if (path.startsWith('/uploads/')) return `${API_ORIGIN}${path}`;
  return path;
}