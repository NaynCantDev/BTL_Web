// Bọc hàm async của controller: nếu có lỗi thì chuyển sang errorHandler,
// nhờ vậy không cần viết try/catch trong mọi controller.
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
