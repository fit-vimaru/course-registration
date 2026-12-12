'use strict';

const db = require('./db');

/** Xác thực đơn giản bằng token: header "Authorization: Bearer tok-sv0001". */
async function requireStudent(req, res, next) {
  try {
    const header = req.get('Authorization') || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : header;
    const student = token ? await db.getStudentByToken(token) : null;
    if (!student) return res.status(401).json({ error: 'Chưa đăng nhập' });
    req.student = student;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { requireStudent };
