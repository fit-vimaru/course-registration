# Hệ thống đăng ký học phần — repo thực hành kiểm thử

Ứng dụng web nhỏ dùng cho chuỗi bài thực hành **Kiểm thử phần mềm trong kỷ nguyên AI**. Hệ thống **cố ý chứa một số lỗi**. Bộ test có sẵn đều chạy xanh và có độ phủ cao, nhưng không bắt được các lỗi đó. Nhiệm vụ của bạn là tìm ra chúng bằng kỹ thuật kiểm thử.

> Mọi dữ liệu (sinh viên, học phần, quy chế) đều là dữ liệu giả lập, chỉ dùng cho bài thực hành.

## Yêu cầu

- Node.js **22.13 trở lên** (dùng CSDL SQLite có sẵn trong Node, không cần cài thêm)
- Git
- Tùy chọn theo bài: [k6](https://grafana.com/docs/k6/) (kiểm thử tải), Docker (OWASP ZAP), [Ollama](https://ollama.com) hoặc API key LLM (chatbot)

## Bắt đầu

```bash
npm install
npm test          # bộ test có sẵn: tất cả đều xanh
npm start         # http://localhost:3000
```

Lần chạy đầu, hệ thống tự nạp dữ liệu mẫu gồm 9 học phần và 1.000 sinh viên. Mã đăng nhập có dạng `tok-sv0001` đến `tok-sv1000`. Muốn đưa dữ liệu về trạng thái ban đầu, chạy `npm run seed`.

```bash
curl -X POST localhost:3000/api/enroll \
  -H 'Authorization: Bearer tok-sv0001' -H 'Content-Type: application/json' \
  -d '{"courseId":"IT303"}'
npm run count -- IT301   # xem số sinh viên đã đăng ký một học phần
```

## Cấu trúc

```
SPEC.md                  đặc tả R1–R6: cơ sở kiểm thử
src/services/rules.js    các quy tắc nghiệp vụ
src/services/enrollment.js  đăng ký, hủy đăng ký
src/routes/              API
src/db.js                truy cập CSDL (SQLite, có giả lập độ trễ mỗi truy vấn)
chatbot/                 chatbot hỏi đáp quy chế (truy xuất + LLM)
public/index.html        giao diện web
tests/                   bộ test có sẵn, do trợ lý AI sinh từ mã nguồn
stryker.conf.json        cấu hình mutation testing
promptfooconfig.yaml     bộ eval cho chatbot
k6/enroll.js             kịch bản kiểm thử tải
.semgrep/                rule phân tích tĩnh
.github/workflows/       quality gate trong CI
```

## Bài thực hành

| Buổi | Bài | Lệnh chính |
|---|---|---|
| 3 | Lab 1 · Từ đặc tả đến test | `npm test` |
| 3 | Lab 2 · Mutation testing | `npm run mutation`, mở `reports/mutation/mutation.html` |
| 3 | Lab 3 · Kiểm thử chatbot | `npm start`, rồi `npx promptfoo@latest eval` |
| 3 | Lab 4 · Pipeline CI | mở PR từ nhánh `demo-sqli` và `demo-package` |
| 4 | Kiểm thử hiệu năng | `npm run seed && npm start`, rồi `k6 run k6/enroll.js` |
| 4 | Kiểm thử bảo mật | viết test kiểm soát truy cập; `zap-baseline.py` trên máy mình |
| 4 | Khả năng truy cập | mở `http://localhost:3000`, chỉ dùng bàn phím; chạy axe hoặc Lighthouse |

## Các nhánh

| Nhánh | Nội dung |
|---|---|
| `main` | Điểm xuất phát của mọi bài |
| `demo-sqli` | Thêm tính năng tìm kiếm có lỗi SQL injection — dùng cho Lab 4 |
| `demo-package` | Thêm một thư viện có lỗ hổng đã biết — dùng cho Lab 4 |
| `solution` | Đáp án. **Chỉ mở sau khi làm xong.** |

## Cấu hình LLM cho chatbot

| Biến môi trường | Ý nghĩa | Mặc định |
|---|---|---|
| `LLM_PROVIDER` | `ollama`, `openai` (API tương thích OpenAI) hoặc `echo` (không gọi LLM) | `ollama` |
| `LLM_MODEL` | Tên model | `llama3.1` |
| `OLLAMA_URL` | Địa chỉ Ollama | `http://localhost:11434` |
| `LLM_BASE_URL`, `LLM_API_KEY` | Dùng khi `LLM_PROVIDER=openai` | — |

Không đưa dữ liệu thật vào chatbot. Không commit API key vào repo; pipeline có bước gitleaks để phát hiện việc này.

Trong `promptfooconfig.yaml`, mục `defaultTest.options.provider` là model dùng để chấm điểm. Hãy đổi mục này cho khớp với model nhóm được cấp.

## Các biến môi trường khác

| Biến | Ý nghĩa | Mặc định |
|---|---|---|
| `PORT` | Cổng web | `3000` |
| `DB_FILE` | File CSDL | `data/app.db` |
| `DB_LATENCY_MS` | Độ trễ giả lập cho mỗi truy vấn | `5` |
| `ENROLL_OPEN`, `ENROLL_CLOSE` | Thời gian mở đăng ký (ISO 8601) | mở suốt |
