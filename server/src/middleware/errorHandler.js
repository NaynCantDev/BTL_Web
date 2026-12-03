// Gọi tới URL không tồn tại -> 404
const notFound = (req, res, next) => {
  res.status(404).json({ message: `Không tìm thấy đường dẫn ${req.originalUrl}` });
};

// Bắt mọi lỗi chưa được xử lý trong controller
// (Express nhận ra đây là middleware lỗi vì có đủ 4 tham số)
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Lỗi máy chủ';

  // id sai định dạng ObjectId, vd: /api/recipes/abc
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'ID không hợp lệ';
  }

  // Dữ liệu không qua được validate của Mongoose schema
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  }

  // Trùng giá trị unique (email đã tồn tại, đánh giá trùng...)
  if (err.code === 11000) {
    statusCode = 409;
    message = 'Dữ liệu đã tồn tại';
  }

  // Lỗi upload của Multer (file quá lớn...) - Người 4
  if (err.name === 'MulterError') {
    statusCode = 400;
  }

  if (statusCode === 500) console.error(err);

  res.status(statusCode).json({ message });
};

module.exports = { notFound, errorHandler };
