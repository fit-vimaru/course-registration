'use strict';

const app = require('./app');
const db = require('./db');
const { seed } = require('./seed');

const PORT = Number(process.env.PORT || 3000);

// Lần chạy đầu chưa có dữ liệu thì tự nạp dữ liệu mẫu.
const count = db.connection().prepare('SELECT COUNT(*) AS n FROM courses').get().n;
if (count === 0) seed();

app.listen(PORT, () => {
  console.log(`Hệ thống đăng ký học phần chạy tại http://localhost:${PORT}`);
});
