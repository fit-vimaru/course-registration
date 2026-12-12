'use strict';

const db = require('../db');
const { checkEnrollment } = require('./rules');

function enrollmentWindow() {
  return {
    open: new Date(process.env.ENROLL_OPEN || '2000-01-01T00:00:00+07:00'),
    close: new Date(process.env.ENROLL_CLOSE || '2100-01-01T00:00:00+07:00'),
  };
}

/**
 * Đăng ký một học phần cho sinh viên.
 * Trả về { ok: true, enrollmentId } hoặc { ok: false, code, reason }.
 */
async function enroll(student, courseId, now = new Date()) {
  const course = await db.getCourse(courseId);
  if (!course) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy học phần' };

  const enrolledCourses = await db.listEnrollmentsOfStudent(student.id);
  const result = checkEnrollment({ course, student, enrolledCourses, now, window: enrollmentWindow() });
  if (!result.ok) return result;

  const enrollmentId = await db.insertEnrollment(student.id, course.id);
  return { ok: true, enrollmentId };
}

/** Hủy một đăng ký. */
async function cancel(student, enrollmentId, now = new Date()) {
  const w = enrollmentWindow();
  if (now < w.open || now > w.close) {
    return { ok: false, code: 'OUTSIDE_WINDOW', reason: 'Ngoài thời gian đăng ký' };
  }
  const enrollment = await db.getEnrollment(enrollmentId);
  if (!enrollment) return { ok: false, code: 'NOT_FOUND', reason: 'Không tìm thấy đăng ký' };

  await db.deleteEnrollment(enrollmentId);
  return { ok: true };
}

module.exports = { enroll, cancel, enrollmentWindow };
