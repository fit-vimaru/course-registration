# Đặc tả: Hệ thống đăng ký học phần

Đặc tả này là **cơ sở kiểm thử** cho các bài thực hành. Test phải được suy ra từ đây, không từ mã nguồn.

## Quy tắc nghiệp vụ

| Mã | Quy tắc |
|----|---------|
| R1 | Sinh viên chỉ đăng ký được khi lớp còn chỗ: số đã đăng ký **nhỏ hơn** sĩ số tối đa. |
| R2 | Không đăng ký hai lớp trùng lịch. Hai buổi trùng khi cùng thứ và khoảng thời gian giao nhau. Một buổi kết thúc lúc 9:30 và một buổi bắt đầu lúc 9:30 **không** tính là trùng. |
| R3 | Sinh viên phải hoàn thành mọi học phần tiên quyết. |
| R4 | Chỉ đăng ký hoặc hủy trong thời gian mở đăng ký (tính cả thời điểm mở và đóng). |
| R5 | Tổng số tín chỉ đã đăng ký trong học kỳ không vượt quá 24. |
| R6 | Sinh viên chỉ được xem và hủy đăng ký của chính mình. |

Ngoài ra: không đăng ký hai lần cùng một học phần. Khi bị từ chối, hệ thống không ghi dữ liệu.

## API

Xác thực bằng header `Authorization: Bearer <token>` (dữ liệu mẫu: `tok-sv0001` … `tok-sv1000`).

| Phương thức | Đường dẫn | Mô tả | Mã trả về |
|---|---|---|---|
| GET | `/api/courses` | Danh sách học phần kèm số đã đăng ký | 200 |
| GET | `/api/courses/:id` | Một học phần | 200, 404 |
| GET | `/api/courses/search?s=` | Tìm theo tên | 200 |
| GET | `/api/me/enrollments` | Học phần mình đã đăng ký | 200, 401 |
| POST | `/api/enroll` `{ courseId }` | Đăng ký | 201; 403 (R4); 404; 409 (R1, R2, đã đăng ký); 422 (R3, R5) |
| DELETE | `/api/enrollments/:id` | Hủy đăng ký | 204; 403 (R4, R6); 404 |
| POST | `/api/chat` `{ question }` | Hỏi chatbot quy chế | 200 |

## Tiêu chí chấp nhận mẫu

```
Given lớp IT301 có sĩ số tối đa 40 và đã có 39 sinh viên
When  sinh viên A đăng ký IT301
Then  đăng ký thành công và lớp có 40 sinh viên

Given lớp IT301 đã có 40/40 sinh viên
When  sinh viên B đăng ký IT301
Then  hệ thống trả lỗi 409 "Lớp đã đủ sĩ số"
And   không có bản ghi đăng ký mới
```
