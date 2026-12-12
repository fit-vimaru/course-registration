'use strict';

const db = require('./db');

// Lịch học: day 2 = Thứ Hai … 7 = Thứ Bảy; giờ tính bằng phút từ 0:00.
const COURSES = [
  { id: 'IT201', name: 'Cấu trúc dữ liệu và giải thuật', credits: 3, capacity: 40, day: 2, start: 420, end: 570, prerequisites: [] },
  { id: 'IT301', name: 'Kiểm thử phần mềm', credits: 3, capacity: 40, day: 2, start: 570, end: 720, prerequisites: ['IT201'] },
  { id: 'IT302', name: 'Công nghệ phần mềm', credits: 3, capacity: 40, day: 2, start: 540, end: 690, prerequisites: ['IT201'] },
  { id: 'IT303', name: 'Cơ sở dữ liệu', credits: 4, capacity: 50, day: 3, start: 420, end: 620, prerequisites: [] },
  { id: 'IT304', name: 'Mạng máy tính', credits: 3, capacity: 50, day: 4, start: 420, end: 570, prerequisites: [] },
  { id: 'IT305', name: 'Lập trình web', credits: 3, capacity: 45, day: 5, start: 420, end: 570, prerequisites: ['IT201'] },
  { id: 'IT306', name: 'An toàn thông tin', credits: 3, capacity: 45, day: 6, start: 420, end: 570, prerequisites: ['IT304'] },
  { id: 'IT307', name: 'Trí tuệ nhân tạo', credits: 3, capacity: 45, day: 7, start: 420, end: 570, prerequisites: ['IT201'] },
  { id: 'IT308', name: 'Đồ án phần mềm', credits: 4, capacity: 30, day: 3, start: 780, end: 960, prerequisites: ['IT301'] },
];

const STUDENT_COUNT = 1000;

function pad(n) {
  return String(n).padStart(4, '0');
}

/** Xóa dữ liệu cũ và nạp dữ liệu mẫu. Dữ liệu hoàn toàn giả lập. */
function seed() {
  const conn = db.connection();
  conn.exec('DELETE FROM enrollments; DELETE FROM students; DELETE FROM courses;');
  conn.exec("DELETE FROM sqlite_sequence WHERE name = 'enrollments';");

  const insertCourse = conn.prepare(
    'INSERT INTO courses (id, name, credits, capacity, day, start_min, end_min, prerequisites) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );
  for (const c of COURSES) {
    insertCourse.run(c.id, c.name, c.credits, c.capacity, c.day, c.start, c.end, JSON.stringify(c.prerequisites));
  }

  const insertStudent = conn.prepare('INSERT INTO students (id, name, token, completed) VALUES (?, ?, ?, ?)');
  conn.exec('BEGIN');
  for (let i = 1; i <= STUDENT_COUNT; i++) {
    // Sinh viên 1000 chưa hoàn thành học phần nào, dùng để thử R3.
    const completed = i === STUDENT_COUNT ? [] : ['IT201', 'IT304'];
    insertStudent.run(`SV${pad(i)}`, `Sinh viên ${pad(i)}`, `tok-sv${pad(i)}`, JSON.stringify(completed));
  }
  conn.exec('COMMIT');
}

if (require.main === module) {
  seed();
  console.log(`Đã nạp ${COURSES.length} học phần và ${STUDENT_COUNT} sinh viên giả lập.`);
}

module.exports = { seed, COURSES, STUDENT_COUNT };
