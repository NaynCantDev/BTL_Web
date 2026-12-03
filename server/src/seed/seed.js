// Chạy: npm run seed  (trong thư mục server)
// XÓA SẠCH dữ liệu cũ rồi tạo dữ liệu mẫu: tài khoản demo, loại món, công thức.
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const User = require('../models/User');
const Category = require('../models/Category');
const Recipe = require('../models/Recipe');
const Review = require('../models/Review');
const MealPlan = require('../models/MealPlan');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Đã kết nối MongoDB, bắt đầu seed...');

  await Promise.all([
    User.deleteMany(),
    Category.deleteMany(),
    Recipe.deleteMany(),
    Review.deleteMany(),
    MealPlan.deleteMany(),
  ]);

  // Dùng create (không dùng insertMany) để pre('save') mã hóa mật khẩu
  const [admin, member1, member2] = await User.create([
    { name: 'Quản trị viên', email: 'admin@demo.com', password: '123456', role: 'admin' },
    { name: 'Nguyễn Văn An', email: 'an@demo.com', password: '123456' },
    { name: 'Trần Thị Bình', email: 'binh@demo.com', password: '123456' },
  ]);

  const categories = await Category.insertMany([
    { name: 'Món chính' },
    { name: 'Món canh' },
    { name: 'Món xào' },
    { name: 'Ăn sáng' },
    { name: 'Tráng miệng' },
    { name: 'Đồ uống' },
  ]);
  const cat = Object.fromEntries(categories.map((c) => [c.name, c._id]));

  await Recipe.insertMany([
    {
      title: 'Trứng chiên cà chua',
      description: 'Món ăn nhanh, đơn giản cho bữa cơm gia đình.',
      category: cat['Món xào'],
      cookTime: 15,
      difficulty: 'easy',
      servings: 2,
      calories: 220,
      ingredients: [
        { name: 'trứng gà', quantity: 3, unit: 'quả' },
        { name: 'cà chua', quantity: 2, unit: 'quả' },
        { name: 'hành lá', quantity: 1, unit: 'nhánh' },
        { name: 'nước mắm', quantity: 1, unit: 'thìa' },
      ],
      steps: [
        { content: 'Cà chua rửa sạch, thái múi cau. Hành lá thái nhỏ.' },
        { content: 'Đập trứng ra bát, thêm nước mắm và hành lá, đánh tan.' },
        { content: 'Xào cà chua với chút dầu cho mềm.', timer: 3 },
        { content: 'Đổ trứng vào, đảo nhẹ đến khi trứng chín.', timer: 2 },
      ],
      author: member1._id,
      status: 'approved',
      avgRating: 4.5,
      ratingCount: 2,
    },
    {
      title: 'Canh chua cá lóc',
      description: 'Canh chua miền Tây chua ngọt, thanh mát.',
      category: cat['Món canh'],
      cookTime: 40,
      difficulty: 'medium',
      servings: 4,
      calories: 180,
      ingredients: [
        { name: 'cá lóc', quantity: 500, unit: 'g' },
        { name: 'cà chua', quantity: 2, unit: 'quả' },
        { name: 'dứa', quantity: 0.5, unit: 'quả' },
        { name: 'đậu bắp', quantity: 100, unit: 'g' },
        { name: 'me chua', quantity: 30, unit: 'g' },
      ],
      steps: [
        { content: 'Cá làm sạch, cắt khúc, ướp chút muối.' },
        { content: 'Nấu nước me, lọc lấy nước chua.', timer: 10 },
        { content: 'Cho cá vào nấu chín.', timer: 10 },
        { content: 'Thêm dứa, cà chua, đậu bắp, nêm nếm vừa ăn.', timer: 5 },
      ],
      author: member2._id,
      status: 'approved',
      avgRating: 5,
      ratingCount: 1,
    },
    {
      title: 'Thịt kho trứng',
      description: 'Món ăn truyền thống ngày Tết, đậm đà đưa cơm.',
      category: cat['Món chính'],
      cookTime: 90,
      difficulty: 'medium',
      servings: 4,
      calories: 450,
      ingredients: [
        { name: 'thịt ba chỉ', quantity: 500, unit: 'g' },
        { name: 'trứng gà', quantity: 5, unit: 'quả' },
        { name: 'nước dừa', quantity: 500, unit: 'ml' },
        { name: 'nước mắm', quantity: 3, unit: 'thìa' },
      ],
      steps: [
        { content: 'Luộc trứng, bóc vỏ.', timer: 10 },
        { content: 'Thịt cắt miếng vuông, ướp nước mắm, đường.', timer: 30 },
        { content: 'Thắng đường, cho thịt vào đảo săn.' },
        { content: 'Đổ nước dừa, cho trứng vào, kho lửa nhỏ.', timer: 45 },
      ],
      author: member1._id,
      status: 'approved',
    },
    {
      title: 'Bánh mì ốp la',
      description: 'Bữa sáng nhanh gọn trong 10 phút.',
      category: cat['Ăn sáng'],
      cookTime: 10,
      difficulty: 'easy',
      servings: 1,
      calories: 350,
      ingredients: [
        { name: 'bánh mì', quantity: 1, unit: 'ổ' },
        { name: 'trứng gà', quantity: 2, unit: 'quả' },
        { name: 'dưa leo', quantity: 0.5, unit: 'quả' },
      ],
      steps: [
        { content: 'Chiên trứng ốp la lòng đào.', timer: 3 },
        { content: 'Nướng bánh mì cho giòn, kẹp trứng và dưa leo.' },
      ],
      author: member2._id,
      status: 'approved',
    },
    {
      title: 'Chè đậu xanh',
      description: 'Món tráng miệng mát lành ngày hè.',
      category: cat['Tráng miệng'],
      cookTime: 60,
      difficulty: 'easy',
      servings: 4,
      calories: 250,
      ingredients: [
        { name: 'đậu xanh', quantity: 200, unit: 'g' },
        { name: 'đường', quantity: 150, unit: 'g' },
        { name: 'nước cốt dừa', quantity: 200, unit: 'ml' },
      ],
      steps: [
        { content: 'Ngâm đậu xanh 2 tiếng.' },
        { content: 'Nấu đậu với nước đến khi mềm nhừ.', timer: 40 },
        { content: 'Thêm đường, khuấy tan. Ăn kèm nước cốt dừa.' },
      ],
      author: member1._id,
      status: 'approved',
    },
    {
      title: 'Rau muống xào tỏi',
      description: 'Món rau quen thuộc, xanh giòn.',
      category: cat['Món xào'],
      cookTime: 10,
      difficulty: 'easy',
      servings: 2,
      calories: 120,
      ingredients: [
        { name: 'rau muống', quantity: 1, unit: 'bó' },
        { name: 'tỏi', quantity: 5, unit: 'tép' },
        { name: 'nước mắm', quantity: 1, unit: 'thìa' },
      ],
      steps: [
        { content: 'Rau muống nhặt, rửa sạch, chần qua nước sôi.' },
        { content: 'Phi thơm tỏi, cho rau vào xào lửa lớn.', timer: 3 },
      ],
      author: member2._id,
      status: 'pending', // để admin test chức năng duyệt
    },
  ]);

  console.log('Seed xong!');
  console.log('Tài khoản demo (mật khẩu đều là 123456):');
  console.log(`  Admin:      ${admin.email}`);
  console.log(`  Thành viên: ${member1.email}, ${member2.email}`);
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seed lỗi:', err);
  process.exit(1);
});
