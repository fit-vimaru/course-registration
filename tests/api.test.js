// Bộ test này được sinh bởi trợ lý AI từ mã nguồn src/routes và src/services.
const request = require('supertest');
const app = require('../src/app');
const { seed } = require('../src/seed');

const auth = (n) => ({ Authorization: `Bearer tok-sv${String(n).padStart(4, '0')}` });

beforeEach(() => seed());

describe('Học phần', () => {
  test('liệt kê học phần', async () => {
    const res = await request(app).get('/api/courses');
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
  });

  test('xem một học phần', async () => {
    const res = await request(app).get('/api/courses/IT301');
    expect(res.status).toBe(200);
    expect(res.body.id).toBe('IT301');
  });

  test('học phần không tồn tại', async () => {
    expect((await request(app).get('/api/courses/XX999')).status).toBe(404);
  });

  test('tìm kiếm theo tên', async () => {
    const res = await request(app).get('/api/courses/search').query({ s: 'Kiểm thử' });
    expect(res.body.map((c) => c.id)).toContain('IT301');
  });
});

describe('Đăng ký', () => {
  test('chưa đăng nhập', async () => {
    expect((await request(app).post('/api/enroll').send({ courseId: 'IT303' })).status).toBe(401);
  });

  test('đăng ký thành công', async () => {
    const res = await request(app).post('/api/enroll').set(auth(1)).send({ courseId: 'IT303' });
    expect(res.status).toBe(201);
    expect(res.body.enrollmentId).toBeDefined();
  });

  test('đăng ký trùng', async () => {
    await request(app).post('/api/enroll').set(auth(1)).send({ courseId: 'IT303' });
    const res = await request(app).post('/api/enroll').set(auth(1)).send({ courseId: 'IT303' });
    expect(res.status).toBe(409);
  });

  test('thiếu tiên quyết', async () => {
    const res = await request(app).post('/api/enroll').set(auth(1000)).send({ courseId: 'IT301' });
    expect(res.status).toBe(422);
  });

  test('học phần không tồn tại', async () => {
    const res = await request(app).post('/api/enroll').set(auth(1)).send({ courseId: 'XX999' });
    expect(res.status).toBe(404);
  });

  test('xem danh sách đã đăng ký', async () => {
    await request(app).post('/api/enroll').set(auth(1)).send({ courseId: 'IT303' });
    const res = await request(app).get('/api/me/enrollments').set(auth(1));
    expect(res.body).toHaveLength(1);
  });

  test('hủy đăng ký của mình', async () => {
    const created = await request(app).post('/api/enroll').set(auth(1)).send({ courseId: 'IT303' });
    const res = await request(app).delete(`/api/enrollments/${created.body.enrollmentId}`).set(auth(1));
    expect(res.status).toBe(204);
  });
});
