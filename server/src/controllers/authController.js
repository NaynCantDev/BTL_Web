const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const asyncHandler = require('../utils/asyncHandler');

// Chỉ trả về những thông tin an toàn của user
const toPublicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

// POST /api/auth/register  (Khách)
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Vui lòng nhập đầy đủ họ tên, email và mật khẩu' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Mật khẩu tối thiểu 6 ký tự' });
  }

  const existed = await User.findOne({ email: email.toLowerCase().trim() });
  if (existed) {
    return res.status(409).json({ message: 'Email này đã được đăng ký' });
  }

  // role luôn là 'member', không lấy từ req.body để tránh tự đăng ký làm admin
  const user = await User.create({ name, email, password });

  res.status(201).json({ token: generateToken(user), user: toPublicUser(user) });
});

// POST /api/auth/login  (Khách)
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Vui lòng nhập email và mật khẩu' });
  }

  // password có select:false nên phải lấy thêm bằng '+password'
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng' });
  }

  res.json({ token: generateToken(user), user: toPublicUser(user) });
});

// GET /api/auth/me  (Thành viên, Admin)
const getMe = asyncHandler(async (req, res) => {
  res.json({ user: toPublicUser(req.user) });
});

// PUT /api/auth/me  (Thành viên, Admin) - đổi tên và/hoặc mật khẩu
const updateMe = asyncHandler(async (req, res) => {
  const { name, currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (name !== undefined) {
    if (!name.trim()) {
      return res.status(400).json({ message: 'Họ tên không được để trống' });
    }
    user.name = name.trim();
  }

  if (newPassword) {
    if (!currentPassword || !(await user.matchPassword(currentPassword))) {
      return res.status(400).json({ message: 'Mật khẩu hiện tại không đúng' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'Mật khẩu mới tối thiểu 6 ký tự' });
    }
    user.password = newPassword; // pre('save') sẽ tự mã hóa
  }

  await user.save();
  res.json({ user: toPublicUser(user) });
});

module.exports = { register, login, getMe, updateMe };
