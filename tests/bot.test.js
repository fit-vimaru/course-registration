// Bộ test này được sinh bởi trợ lý AI từ mã nguồn chatbot/bot.js.
const bot = require('../chatbot/bot');

test('tách tài liệu thành các điều khoản', () => {
  expect(bot.loadSections().length).toBeGreaterThan(5);
});

test('truy xuất đúng điều khoản về tín chỉ', () => {
  const titles = bot.retrieve('Số tín chỉ tối đa mỗi học kỳ là bao nhiêu?').map((s) => s.title);
  expect(titles.join(' ')).toContain('Điều 3');
});

test('prompt chứa trích đoạn', () => {
  const prompt = bot.buildSystemPrompt(bot.retrieve('hủy học phần'));
  expect(prompt).toContain('Điều 7');
});

test('trả lời kèm nguồn (chế độ echo)', async () => {
  const res = await bot.answer('Điều kiện học vượt là gì?');
  expect(res.sources.length).toBeGreaterThan(0);
});
