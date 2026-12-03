// ===================== NGƯỜI 4 PHỤ TRÁCH =====================
// Cấu hình Multer để upload ảnh món ăn.
// TODO (Người 4):
//   1. Cấu hình multer.diskStorage: lưu vào thư mục server/uploads,
//      đặt tên file = Date.now() + '-' + tên gốc (bỏ dấu cách).
//   2. fileFilter: chỉ nhận image/jpeg, image/png, image/webp
//      -> sai định dạng thì cb(new Error('Chỉ chấp nhận ảnh JPG, PNG, WEBP')).
//   3. limits: { fileSize: 2 * 1024 * 1024 } (2MB).
//   4. export: const upload = multer({ storage, fileFilter, limits });
//
// Cách dùng trong route:  router.post('/', protect, upload.single('image'), createRecipe)
// =============================================================

// Tạm thời: middleware rỗng để server vẫn chạy được khi chưa làm
const upload = {
  single: () => (req, res, next) => next(),
};

module.exports = upload;
