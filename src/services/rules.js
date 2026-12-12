'use strict';

/**
 * Các quy tắc nghiệp vụ đăng ký học phần (xem SPEC.md, R1–R6).
 * Thời gian trong ngày tính bằng phút kể từ 0:00 (ví dụ 7:00 = 420).
 */

const MAX_CREDITS = 24;

/** R1 · Lớp còn chỗ hay không. `enrolled` là số đã đăng ký trước khi thêm người mới. */
function canEnroll(course) {
  return course.enrolled <= course.capacity;
}

/** R2 · Hai buổi học có trùng nhau không (cùng thứ và giao nhau về thời gian). */
function overlaps(a, b) {
  if (a.day !== b.day) return false;
  return a.start <= b.end && b.start <= a.end;
}

/** R2 · Lớp mới có trùng với bất kỳ lớp nào đã đăng ký không. */
function hasScheduleConflict(newCourse, enrolledCourses) {
  return enrolledCourses.some((c) => overlaps(newCourse.schedule, c.schedule));
}

/** R3 · Sinh viên đã hoàn thành mọi học phần tiên quyết chưa. */
function hasPrerequisites(course, completedCourseIds) {
  return (course.prerequisites || []).every((p) => completedCourseIds.includes(p));
}

/** R4 · Thời điểm hiện tại có nằm trong thời gian mở đăng ký không. */
function withinWindow(now, window) {
  return now >= window.open && now <= window.close;
}

/** R5 · Tổng tín chỉ sau khi đăng ký có vượt mức tối đa không. */
function creditsOk(currentCredits, addedCredits, max = MAX_CREDITS) {
  return currentCredits + addedCredits <= max;
}

/**
 * Kiểm tra một yêu cầu đăng ký theo thứ tự: R4, R3, R1, trùng đăng ký, R2, R5.
 * Trả về { ok: true } hoặc { ok: false, code, reason }.
 */
function checkEnrollment({ course, student, enrolledCourses, now, window }) {
  if (!withinWindow(now, window)) {
    return { ok: false, code: 'OUTSIDE_WINDOW', reason: 'Ngoài thời gian đăng ký' };
  }
  if (!hasPrerequisites(course, student.completed)) {
    return { ok: false, code: 'MISSING_PREREQUISITE', reason: 'Chưa hoàn thành học phần tiên quyết' };
  }
  if (!canEnroll(course)) {
    return { ok: false, code: 'COURSE_FULL', reason: 'Lớp đã đủ sĩ số' };
  }
  if (enrolledCourses.some((c) => c.id === course.id)) {
    return { ok: false, code: 'ALREADY_ENROLLED', reason: 'Đã đăng ký học phần này' };
  }
  if (hasScheduleConflict(course, enrolledCourses)) {
    return { ok: false, code: 'SCHEDULE_CONFLICT', reason: 'Trùng lịch học' };
  }
  const current = enrolledCourses.reduce((sum, c) => sum + c.credits, 0);
  if (!creditsOk(current, course.credits)) {
    return { ok: false, code: 'CREDIT_LIMIT', reason: 'Vượt số tín chỉ tối đa' };
  }
  return { ok: true };
}

module.exports = {
  MAX_CREDITS,
  canEnroll,
  overlaps,
  hasScheduleConflict,
  hasPrerequisites,
  withinWindow,
  creditsOk,
  checkEnrollment,
};
