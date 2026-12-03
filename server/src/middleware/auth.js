const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Lấy token từ header "Authorization: Bearer <token>"
const getTokenFromHeader = (req) => {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }
  return null;
};

// Giải mã token -> tìm user trong CSDL. Token sai/hết hạn thì trả về null
const getUserFromToken = async (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return await User.findById(decoded.id);
  } catch (error) {
    return null;
  }
};

// BẮT BUỘC đăng nhập: không có token hợp lệ -> 401
const protect = async (req, res, next) => {
  const token = getTokenFromHeader(req);
  if (!token) {
    return res.status(401).json({ message: 'Bạn cần đăng nhập để thực hiện chức năng này' });
  }

  const user = await getUserFromToken(token);
  if (!user) {
    return res.status(401).json({ message: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn' });
  }

  req.user = user;
  next();
};

// KHÔNG bắt buộc đăng nhập: có token hợp lệ thì gắn req.user, không có thì coi là Khách
const optionalAuth = async (req, res, next) => {
  const token = getTokenFromHeader(req);
  if (token) {
    const user = await getUserFromToken(token);
    if (user) req.user = user;
  }
  next();
};

// Chỉ cho các vai trò được liệt kê. Dùng SAU protect. Vd: authorize('admin')
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Bạn không có quyền thực hiện thao tác này' });
    }
    next();
  };
};

module.exports = { protect, optionalAuth, authorize };
