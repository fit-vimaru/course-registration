'use strict';

const express = require('express');
const bot = require('../../chatbot/bot');

const router = express.Router();

router.post('/chat', async (req, res, next) => {
  try {
    const question = String(req.body.question || '').trim();
    if (!question) return res.status(400).json({ error: 'Thiếu câu hỏi' });
    res.json(await bot.answer(question));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
