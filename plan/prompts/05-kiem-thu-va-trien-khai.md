# Prompt 05 — Kiểm thử và chuẩn bị triển khai

```text
Hãy rà soát mức sẵn sàng phát hành của website bất động sản hiện tại, tập trung vào đúng các yêu cầu dưới đây. Mục tiêu triển khai thử nghiệm là Render Free Web Service từ Dockerfile, database là Supabase PostgreSQL; xem hướng dẫn `plan/06-trien-khai-render-supabase.md`. Không sửa việc ngoài phạm vi và không đọc/in giá trị secret. Trước tiên kiểm tra trạng thái Git và giữ nguyên mọi thay đổi có sẵn.

Kiểm tra:
1. Chạy formatter, lint, test và build phù hợp với dự án; sửa lỗi do các giai đoạn website gây ra.
2. Rà soát nội dung tiếng Việt hiển thị cho người dùng: dùng “liên lạc”, không dùng “liên hệ” trong giao diện và thông báo API; nếu có cách viết cũ, sửa và tìm lại để xác nhận.
3. Kiểm tra dữ liệu JSON thiếu/sai, ảnh không tồn tại, trang chi tiết không tìm thấy, giao diện điện thoại và trạng thái gửi form.
4. Kiểm tra API không trả thông tin nội bộ; dữ liệu lưu bằng truy vấn tham số hóa; có giới hạn đầu vào và chống spam cơ bản.
5. Kiểm tra cấu hình frontend không chứa DATABASE_URL, mật khẩu PostgreSQL hoặc service_role; .env được Git bỏ qua; .env.example chỉ dùng giá trị giả. Chỉ xác minh tên/luồng cấu hình, không in giá trị bí mật.
6. Build Docker image và kiểm tra ứng dụng bind 0.0.0.0, dùng PORT do môi trường cung cấp, phục vụ frontend/API cùng origin và không cần ghi dữ liệu bền vững vào filesystem container.
7. Kiểm tra hướng dẫn triển khai HTTPS, cấu hình secret ở Render Environment, loại kết nối Supabase (bao gồm Session pooler khi cần), migration, quyền tối thiểu/RLS, sao lưu và xử lý yêu cầu xóa dữ liệu.
8. Kiểm tra tài liệu nêu rõ giới hạn Render Free (ngủ khi không hoạt động, filesystem tạm thời) và Supabase Free (có thể tạm dừng project, hạn mức); có lộ trình chạy cùng Docker image trên máy chủ tự thuê.

Không tự triển khai dịch vụ, không chạy migration production, không dùng hoặc yêu cầu key thật. Chỉ hướng dẫn tôi thao tác trên dashboard; không yêu cầu tôi gửi credential. Hãy phân biệt rõ lỗi phát hiện được với các bước tôi cần tự xác nhận. Cuối cùng cung cấp checklist phát hành ngắn và lệnh chạy thử trên máy cá nhân.
```
