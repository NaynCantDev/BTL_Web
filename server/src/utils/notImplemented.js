// Controller tạm cho chức năng CHƯA làm: trả về 501 để biết là chưa xong.
// Khi làm xong chức năng, hãy XÓA chỗ dùng hàm này và thay bằng code thật.
const notImplemented = (owner, feature) => (req, res) => {
  res.status(501).json({ message: `[${owner}] Chức năng "${feature}" chưa được làm` });
};

module.exports = notImplemented;
