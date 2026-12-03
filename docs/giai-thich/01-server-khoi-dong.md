# 01. Server – khởi động ứng dụng

## `server/package.json`

```json
"main": "src/server.js",
"scripts": {
  "start": "node src/server.js",
  "dev": "node --watch src/server.js",
  "seed": "node src/seed/seed.js"
},
"engines": { "node": ">=20" },
"dependencies": { ... }
```

| Dòng | Ý nghĩa |
|------|---------|
| `"main": "src/server.js"` | File chạy đầu tiên của server. |
| `"start"` | `npm start` → chạy server bình thường (dùng khi deploy lên Render/Railway). |
| `"dev"` | `npm run dev` → chạy với `--watch`: sửa file là Node tự khởi động lại (thay cho nodemon, không cần cài thêm). |
| `"seed"` | `npm run seed` → chạy script tạo dữ liệu mẫu. |
| `"engines"` | Ghi chú cần Node.js 20 trở lên. |
| `express` | Framework tạo web server/API. |
| `mongoose` | Thư viện làm việc với MongoDB theo dạng Model/Schema. |
| `jsonwebtoken` | Tạo và kiểm tra JWT (token đăng nhập). |
| `bcryptjs` | Mã hóa (hash) mật khẩu một chiều. |
| `cors` | Cho phép client ở domain khác (localhost:5173, Vercel) gọi API. |
| `dotenv` | Đọc file `.env` vào `process.env`. |
| `multer` | Nhận file upload (Người 4 dùng). |
| `morgan` | In log mỗi request ra terminal (`GET /api/recipes 200 3ms`) để dễ debug. |

## `server/.env.example`

File mẫu biến môi trường. Mỗi người **copy thành `.env`** rồi sửa. File `.env` nằm trong `.gitignore` nên không bị đẩy lên GitHub (vì chứa mật khẩu DB, khóa bí mật).

| Biến | Ý nghĩa |
|------|---------|
| `PORT` | Cổng server lắng nghe (mặc định 5000). |
| `MONGO_URI` | Chuỗi kết nối MongoDB (local hoặc Atlas). |
| `JWT_SECRET` | Khóa bí mật để ký token. Ai có khóa này có thể giả token → phải giữ bí mật. |
| `JWT_EXPIRES_IN` | Thời hạn token, `7d` = 7 ngày. |
| `CLIENT_URL` | Địa chỉ client được phép gọi API (CORS). |

## `server/src/server.js`

```js
require('dotenv').config({ quiet: true });   // (1)
const app = require('./app');                 // (2)
const connectDB = require('./config/db');     // (3)

const PORT = process.env.PORT || 5000;        // (4)

connectDB().then(() => {                      // (5)
  app.listen(PORT, () => {                    // (6)
    console.log(`Server đang chạy tại http://localhost:${PORT}`);
  });
});
```

1. Đọc file `.env` và đưa các biến vào `process.env`. Phải chạy **đầu tiên**, trước khi file khác dùng `process.env`. `quiet: true` để tắt dòng log quảng cáo của dotenv.
2. Lấy đối tượng `app` (Express) đã cấu hình ở `app.js`.
3. Lấy hàm kết nối MongoDB.
4. Cổng lắng nghe: lấy từ `.env`, không có thì dùng 5000. (Render tự đặt `PORT`.)
5. Kết nối DB trước; `.then` = chỉ khi kết nối xong mới chạy tiếp.
6. Mở cổng, bắt đầu nhận request.

> Tách `server.js` và `app.js` để `app.js` chỉ lo cấu hình Express (dễ test), `server.js` lo khởi động.

## `server/src/config/db.js`

```js
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);   // (1)
    console.log(`Đã kết nối MongoDB: ${conn.connection.host}`);   // (2)
  } catch (error) {
    console.error('Lỗi kết nối MongoDB:', error.message);         // (3)
    process.exit(1);                                              // (4)
  }
};

module.exports = connectDB;
```

1. Kết nối tới MongoDB theo chuỗi trong `.env`. `await` = đợi kết nối xong.
2. In ra host đã kết nối để biết đang dùng DB nào (local hay Atlas).
3. Kết nối lỗi (sai URI, chưa bật MongoDB...) → in lỗi.
4. Dừng chương trình với mã lỗi 1 – không có DB thì server chạy cũng vô ích.

## `server/src/app.js`

```js
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
```
Nạp thư viện. `path` là module có sẵn của Node để ghép đường dẫn thư mục đúng trên cả Windows/Linux.

```js
const authRoutes = require('./routes/authRoutes');
... (các routes khác)
const { notFound, errorHandler } = require('./middleware/errorHandler');
```
Nạp các nhóm route (mỗi người phụ trách file route của mình) và middleware xử lý lỗi.

```js
const app = express();
```
Tạo ứng dụng Express.

```js
const allowedOrigins = process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : '*';
app.use(cors({ origin: allowedOrigins }));
```
- Nếu có `CLIENT_URL` (vd `http://localhost:5173,https://abc.vercel.app`) → tách theo dấu phẩy thành mảng các địa chỉ được phép.
- Không có → `'*'` cho phép mọi nơi (tiện khi dev).
- Vì dùng token trong header (không dùng cookie) nên CORS cấu hình đơn giản như vậy là đủ.

```js
app.use(express.json());
```
Đọc body dạng JSON của request → có `req.body`. Thiếu dòng này `req.body` sẽ là `undefined`.

```js
app.use(morgan('dev'));
```
In log từng request ra terminal.

```js
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));
```
Biến thư mục `server/uploads` thành thư mục public: file `server/uploads/a.jpg` xem được ở `http://localhost:5000/uploads/a.jpg`. `__dirname` là thư mục chứa `app.js` (`src`), `'..'` đi ra `server`.

```js
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
```
API kiểm tra server còn sống (dùng khi deploy hoặc test nhanh).

```js
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
...
```
Gắn từng nhóm route vào tiền tố URL. Ví dụ trong `authRoutes` có `router.post('/login')` → URL thật là `POST /api/auth/login`.

```js
app.use(notFound);
app.use(errorHandler);
```
Đặt **cuối cùng**: request nào không khớp route nào ở trên sẽ rơi vào `notFound` (404); lỗi phát sinh ở bất kỳ controller nào sẽ được `errorHandler` trả về JSON thống nhất.

```js
module.exports = app;
```
Xuất `app` để `server.js` dùng.
