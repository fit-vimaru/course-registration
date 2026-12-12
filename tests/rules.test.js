// Bộ test này được sinh bởi trợ lý AI từ mã nguồn src/services/rules.js.
const rules = require('../src/services/rules');

describe('canEnroll', () => {
  test('cho đăng ký khi lớp còn nhiều chỗ', () => {
    expect(rules.canEnroll({ enrolled: 10, capacity: 40 })).toBe(true);
  });

  test('cho đăng ký khi lớp đã đủ', () => {
    expect(rules.canEnroll({ enrolled: 40, capacity: 40 })).toBe(true);
  });

  test('từ chối khi lớp vượt quá sĩ số', () => {
    expect(rules.canEnroll({ enrolled: 50, capacity: 40 })).toBe(false);
  });
});

describe('overlaps', () => {
  test('hai buổi cùng thứ giao nhau thì trùng', () => {
    expect(rules.overlaps({ day: 2, start: 420, end: 570 }, { day: 2, start: 480, end: 600 })).toBe(true);
  });

  test('khác thứ thì không trùng', () => {
    expect(rules.overlaps({ day: 2, start: 420, end: 570 }, { day: 3, start: 420, end: 570 })).toBe(false);
  });

  test('cách xa nhau thì không trùng', () => {
    expect(rules.overlaps({ day: 2, start: 420, end: 500 }, { day: 2, start: 600, end: 700 })).toBe(false);
  });
});

describe('hasScheduleConflict', () => {
  test('phát hiện xung đột với một lớp đã đăng ký', () => {
    const a = { schedule: { day: 2, start: 420, end: 570 } };
    const b = { schedule: { day: 2, start: 500, end: 650 } };
    expect(rules.hasScheduleConflict(a, [b])).toBe(true);
  });
});

describe('hasPrerequisites', () => {
  test('đủ học phần tiên quyết', () => {
    expect(rules.hasPrerequisites({ prerequisites: ['IT201'] }, ['IT201', 'IT304'])).toBe(true);
  });

  test('thiếu học phần tiên quyết', () => {
    expect(rules.hasPrerequisites({ prerequisites: ['IT201'] }, [])).toBe(false);
  });
});

describe('withinWindow', () => {
  const window = { open: new Date('2026-08-01'), close: new Date('2026-08-15') };

  test('trong thời gian đăng ký', () => {
    expect(rules.withinWindow(new Date('2026-08-07'), window)).toBe(true);
  });

  test('trước thời gian đăng ký', () => {
    expect(rules.withinWindow(new Date('2026-07-01'), window)).toBe(false);
  });
});

describe('creditsOk', () => {
  test('dưới mức tối đa', () => {
    expect(rules.creditsOk(12, 3)).toBe(true);
  });

  test('vượt mức tối đa', () => {
    expect(rules.creditsOk(30, 3)).toBe(false);
  });
});

describe('checkEnrollment', () => {
  const window = { open: new Date('2026-08-01'), close: new Date('2026-08-15') };
  const now = new Date('2026-08-07');
  const student = { completed: ['IT201'] };
  const course = {
    id: 'IT301', credits: 3, capacity: 40, enrolled: 10,
    schedule: { day: 2, start: 570, end: 720 }, prerequisites: ['IT201'],
  };

  test('hợp lệ', () => {
    expect(rules.checkEnrollment({ course, student, enrolledCourses: [], now, window }).ok).toBe(true);
  });

  test('ngoài thời gian', () => {
    const r = rules.checkEnrollment({ course, student, enrolledCourses: [], now: new Date('2026-09-01'), window });
    expect(r.ok).toBe(false);
  });

  test('thiếu tiên quyết', () => {
    const r = rules.checkEnrollment({ course, student: { completed: [] }, enrolledCourses: [], now, window });
    expect(r.ok).toBe(false);
  });

  test('lớp vượt sĩ số', () => {
    const r = rules.checkEnrollment({ course: { ...course, enrolled: 45 }, student, enrolledCourses: [], now, window });
    expect(r.ok).toBe(false);
  });

  test('đã đăng ký', () => {
    const r = rules.checkEnrollment({ course, student, enrolledCourses: [course], now, window });
    expect(r.ok).toBe(false);
  });

  test('trùng lịch', () => {
    const other = { id: 'IT302', credits: 3, schedule: { day: 2, start: 600, end: 690 } };
    const r = rules.checkEnrollment({ course, student, enrolledCourses: [other], now, window });
    expect(r.ok).toBe(false);
  });

  test('vượt tín chỉ', () => {
    const big = { id: 'X', credits: 30, schedule: { day: 7, start: 0, end: 10 } };
    const r = rules.checkEnrollment({ course, student, enrolledCourses: [big], now, window });
    expect(r.ok).toBe(false);
  });
});
