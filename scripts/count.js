'use strict';
// Đếm số sinh viên đã đăng ký một học phần: npm run count -- IT301
const db = require('../src/db');

const courseId = process.argv[2] || 'IT301';
const row = db
  .connection()
  .prepare(
    'SELECT c.capacity AS capacity, (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS enrolled FROM courses c WHERE c.id = ?'
  )
  .get(courseId);
if (!row) {
  console.log(`Không tìm thấy học phần ${courseId}`);
} else {
  console.log(`${courseId}: ${row.enrolled}/${row.capacity} sinh viên${row.enrolled > row.capacity ? '  ← VƯỢT SĨ SỐ' : ''}`);
}
