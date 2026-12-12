// Môi trường cho bộ test: CSDL trong bộ nhớ, không giả lập độ trễ, không gọi LLM thật.
process.env.DB_FILE = ':memory:';
process.env.DB_LATENCY_MS = '0';
process.env.LLM_PROVIDER = 'echo';
