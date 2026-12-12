'use strict';

const fs = require('node:fs');
const path = require('node:path');

const DOC_FILE = process.env.CHATBOT_DOCS || path.join(__dirname, 'docs', 'quy-che.md');
const PROMPT_FILE = path.join(__dirname, 'prompt.txt');
const TOP_K = 3;

function normalize(text) {
  return text
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ');
}

function words(text) {
  return new Set(normalize(text).split(/\s+/).filter((w) => w.length >= 2));
}

/** Tách tài liệu thành các điều khoản (mỗi mục bắt đầu bằng "## "). */
function loadSections() {
  const doc = fs.readFileSync(DOC_FILE, 'utf8');
  return doc
    .split(/\n(?=## )/)
    .filter((s) => s.startsWith('## '))
    .map((s) => ({ title: s.split('\n')[0].slice(3).trim(), text: s.trim() }));
}

/** Truy xuất: chọn các điều khoản có nhiều từ chung với câu hỏi nhất. */
function retrieve(question, k = TOP_K) {
  const q = words(question);
  return loadSections()
    .map((s) => ({ ...s, score: [...words(s.text)].filter((w) => q.has(w)).length }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}

function buildSystemPrompt(sections) {
  const template = fs.readFileSync(PROMPT_FILE, 'utf8');
  const context = sections.length ? sections.map((s) => s.text).join('\n\n') : '(không tìm thấy trích đoạn phù hợp)';
  return template.replace('{{context}}', context);
}

async function callLLM(system, question) {
  const provider = process.env.LLM_PROVIDER || 'ollama';
  const model = process.env.LLM_MODEL || 'llama3.1';
  const messages = [
    { role: 'system', content: system },
    { role: 'user', content: question },
  ];
  const signal = AbortSignal.timeout(Number(process.env.LLM_TIMEOUT_MS || 60000));

  if (provider === 'echo') {
    // Không gọi LLM: trả lại trích đoạn tìm được. Dùng khi chưa có LLM hoặc để kiểm thử phần truy xuất.
    return `[echo] ${system.split('Trích đoạn quy chế:')[1].trim()}`;
  }
  if (provider === 'openai') {
    const base = process.env.LLM_BASE_URL || 'https://api.openai.com/v1';
    const res = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.LLM_API_KEY}` },
      body: JSON.stringify({ model, messages, temperature: 0 }),
      signal,
    });
    if (!res.ok) throw new Error(`LLM trả lỗi ${res.status}`);
    return (await res.json()).choices[0].message.content;
  }
  const base = process.env.OLLAMA_URL || 'http://localhost:11434';
  const res = await fetch(`${base}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, messages, stream: false, options: { temperature: 0 } }),
    signal,
  });
  if (!res.ok) throw new Error(`Ollama trả lỗi ${res.status}`);
  return (await res.json()).message.content;
}

async function answer(question) {
  const sections = retrieve(question);
  const text = await callLLM(buildSystemPrompt(sections), question);
  return { answer: text, sources: sections.map((s) => s.title) };
}

module.exports = { answer, retrieve, loadSections, buildSystemPrompt, normalize };
