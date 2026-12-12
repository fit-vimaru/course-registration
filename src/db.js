'use strict';

// node:sqlite (có sẵn trong Node.js 22) in cảnh báo "experimental" khi nạp; ẩn riêng cảnh báo này cho gọn.
const originalEmitWarning = process.emitWarning;
process.emitWarning = function (warning, ...args) {
  if (String(warning).includes('SQLite')) return;
  return originalEmitWarning.call(process, warning, ...args);
};
const { DatabaseSync } = require('node:sqlite');
process.emitWarning = originalEmitWarning;

const fs = require('node:fs');
const path = require('node:path');

const DB_FILE = process.env.DB_FILE || path.join(__dirname, '..', 'data', 'app.db');
// Mỗi truy vấn tới CSDL thật đều mất một khoảng thời gian (mạng, đĩa). Giả lập độ trễ đó.
const LATENCY_MS = Number(process.env.DB_LATENCY_MS ?? 5);

let db;

function connection() {
  if (!db) {
    if (DB_FILE !== ':memory:') fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
    db = new DatabaseSync(DB_FILE);
    db.exec('PRAGMA journal_mode = WAL;');
    createSchema(db);
  }
  return db;
}

function createSchema(conn) {
  conn.exec(`
    CREATE TABLE IF NOT EXISTS students (
      id        TEXT PRIMARY KEY,
      name      TEXT NOT NULL,
      token     TEXT NOT NULL UNIQUE,
      completed TEXT NOT NULL DEFAULT '[]'
    );
    CREATE TABLE IF NOT EXISTS courses (
      id            TEXT PRIMARY KEY,
      name          TEXT NOT NULL,
      credits       INTEGER NOT NULL,
      capacity      INTEGER NOT NULL,
      day           INTEGER NOT NULL,
      start_min     INTEGER NOT NULL,
      end_min       INTEGER NOT NULL,
      prerequisites TEXT NOT NULL DEFAULT '[]'
    );
    CREATE TABLE IF NOT EXISTS enrollments (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT NOT NULL REFERENCES students(id),
      course_id  TEXT NOT NULL REFERENCES courses(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function latency() {
  return LATENCY_MS > 0 ? new Promise((r) => setTimeout(r, LATENCY_MS)) : Promise.resolve();
}

function toCourse(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    credits: row.credits,
    capacity: row.capacity,
    enrolled: row.enrolled ?? 0,
    schedule: { day: row.day, start: row.start_min, end: row.end_min },
    prerequisites: JSON.parse(row.prerequisites),
  };
}

const COURSE_SELECT = `
  SELECT c.*, (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS enrolled
  FROM courses c`;

async function getStudentByToken(token) {
  await latency();
  const row = connection().prepare('SELECT * FROM students WHERE token = ?').get(token);
  return row ? { id: row.id, name: row.name, completed: JSON.parse(row.completed) } : null;
}

async function listCourses() {
  await latency();
  return connection().prepare(COURSE_SELECT + ' ORDER BY c.id').all().map(toCourse);
}

async function getCourse(id) {
  await latency();
  return toCourse(connection().prepare(COURSE_SELECT + ' WHERE c.id = ?').get(id));
}

async function searchCourses(text) {
  await latency();
  return connection()
    .prepare(COURSE_SELECT + ' WHERE c.name LIKE ? ORDER BY c.id')
    .all(`%${text}%`)
    .map(toCourse);
}

async function listEnrollmentsOfStudent(studentId) {
  await latency();
  return connection()
    .prepare(
      `SELECT e.id AS enrollment_id, c.*, 0 AS enrolled
       FROM enrollments e JOIN courses c ON c.id = e.course_id
       WHERE e.student_id = ? ORDER BY e.id`
    )
    .all(studentId)
    .map((row) => ({ enrollmentId: row.enrollment_id, ...toCourse(row) }));
}

async function insertEnrollment(studentId, courseId) {
  await latency();
  const info = connection()
    .prepare('INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)')
    .run(studentId, courseId);
  return Number(info.lastInsertRowid);
}

async function getEnrollment(id) {
  await latency();
  const row = connection().prepare('SELECT * FROM enrollments WHERE id = ?').get(id);
  return row ? { id: row.id, studentId: row.student_id, courseId: row.course_id } : null;
}

async function deleteEnrollment(id) {
  await latency();
  return connection().prepare('DELETE FROM enrollments WHERE id = ?').run(id).changes;
}

module.exports = {
  connection,
  createSchema,
  getStudentByToken,
  listCourses,
  getCourse,
  searchCourses,
  listEnrollmentsOfStudent,
  insertEnrollment,
  getEnrollment,
  deleteEnrollment,
};
