// Mô phỏng thời điểm mở cổng đăng ký: nhiều sinh viên cùng đăng ký IT301.
// Chạy: k6 run -e BASE=http://localhost:3000 k6/enroll.js
// Các con số dưới đây chỉ để minh họa; thay bằng yêu cầu phi chức năng thật.
import http from 'k6/http';
import { check, sleep } from 'k6';

// 409 (lớp đủ, đã đăng ký) là phản hồi nghiệp vụ hợp lệ, không phải lỗi hệ thống.
http.setResponseCallback(http.expectedStatuses(201, 409));

export const options = {
  scenarios: {
    mo_cong: {
      executor: 'ramping-vus',
      stages: [
        { duration: '10s', target: 200 }, // tăng đột ngột
        { duration: '30s', target: 200 }, // giữ tải
      ],
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<800'],
    http_req_failed: ['rate<0.01'],
  },
};

const BASE = __ENV.BASE || 'http://localhost:3000';

export default function () {
  // Mỗi người dùng ảo đóng vai một sinh viên khác nhau (tok-sv0001 … tok-sv0999).
  const token = `tok-sv${String(((__VU - 1) % 999) + 1).padStart(4, '0')}`;
  const res = http.post(`${BASE}/api/enroll`, JSON.stringify({ courseId: 'IT301' }), {
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
  });
  check(res, { 'được xử lý (201 hoặc 409)': (r) => r.status === 201 || r.status === 409 });
  sleep(1);
}
