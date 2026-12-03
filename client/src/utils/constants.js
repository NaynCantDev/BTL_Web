// Các nhãn tiếng Việt dùng chung cho cả nhóm

export const DIFFICULTY_LABELS = {
  easy: 'Dễ',
  medium: 'Trung bình',
  hard: 'Khó',
};

export const ROLE_LABELS = {
  member: 'Thành viên',
  admin: 'Quản trị viên',
};

export const STATUS_LABELS = {
  pending: 'Chờ duyệt',
  approved: 'Đã duyệt',
  rejected: 'Bị từ chối',
};

// Thứ tự ngày trong tuần: index 0 = Thứ 2 (khớp với MealPlan.day ở server)
export const DAYS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];

export const MEALS = [
  { key: 'breakfast', label: 'Bữa sáng' },
  { key: 'lunch', label: 'Bữa trưa' },
  { key: 'dinner', label: 'Bữa tối' },
];
