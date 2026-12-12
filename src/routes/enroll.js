'use strict';

const express = require('express');
const db = require('../db');
const { requireStudent } = require('../auth');
const enrollment = require('../services/enrollment');

const STATUS = {
  NOT_FOUND: 404,
  OUTSIDE_WINDOW: 403,
  MISSING_PREREQUISITE: 422,
  CREDIT_LIMIT: 422,
  COURSE_FULL: 409,
  ALREADY_ENROLLED: 409,
  SCHEDULE_CONFLICT: 409,
};

const router = express.Router();
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

router.get('/courses', wrap(async (req, res) => {
  res.json(await db.listCourses());
}));

router.get('/courses/search', wrap(async (req, res) => {
  res.json(await db.searchCourses(String(req.query.s || '')));
}));

router.get('/courses/:id', wrap(async (req, res) => {
  const course = await db.getCourse(req.params.id);
  if (!course) return res.status(404).json({ error: 'Không tìm thấy học phần' });
  res.json(course);
}));

router.get('/me/enrollments', requireStudent, wrap(async (req, res) => {
  res.json(await db.listEnrollmentsOfStudent(req.student.id));
}));

router.post('/enroll', requireStudent, wrap(async (req, res) => {
  const result = await enrollment.enroll(req.student, String(req.body.courseId || ''));
  if (!result.ok) return res.status(STATUS[result.code] || 400).json({ error: result.reason, code: result.code });
  res.status(201).json({ enrollmentId: result.enrollmentId });
}));

router.delete('/enrollments/:id', requireStudent, wrap(async (req, res) => {
  const result = await enrollment.cancel(req.student, Number(req.params.id));
  if (!result.ok) return res.status(STATUS[result.code] || 400).json({ error: result.reason, code: result.code });
  res.status(204).end();
}));

module.exports = router;
