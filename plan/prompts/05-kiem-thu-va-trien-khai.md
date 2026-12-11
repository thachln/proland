# Prompt 05 — Kiểm thử và chuẩn bị triển khai

```text
Hãy rà soát mức sẵn sàng phát hành của website bất động sản hiện tại, tập trung vào đúng các yêu cầu dưới đây. Không sửa việc ngoài phạm vi và không đọc/in giá trị secret. Trước tiên kiểm tra trạng thái Git và giữ nguyên mọi thay đổi có sẵn.

Kiểm tra:
1. Chạy formatter, lint, test và build phù hợp với dự án; sửa lỗi do các giai đoạn website gây ra.
2. Kiểm tra dữ liệu JSON thiếu/sai, ảnh không tồn tại, trang chi tiết không tìm thấy, giao diện điện thoại và trạng thái gửi form.
3. Kiểm tra API không trả thông tin nội bộ; dữ liệu lưu bằng truy vấn tham số hóa; có giới hạn đầu vào và chống spam cơ bản.
4. Kiểm tra cấu hình frontend không chứa DATABASE_URL, mật khẩu PostgreSQL hoặc service_role; .env được Git bỏ qua; .env.example chỉ dùng giá trị giả. Chỉ xác minh tên/luồng cấu hình, không in giá trị bí mật.
5. Kiểm tra hướng dẫn triển khai HTTPS, cấu hình secret ở hosting, migration, quyền tối thiểu/RLS, sao lưu và xử lý yêu cầu xóa dữ liệu.

Không triển khai production, không chạy migration production, không dùng hoặc yêu cầu key thật. Hãy phân biệt rõ lỗi phát hiện được với các bước tôi cần tự xác nhận. Cuối cùng cung cấp checklist phát hành ngắn và lệnh chạy thử trên máy cá nhân.
```
