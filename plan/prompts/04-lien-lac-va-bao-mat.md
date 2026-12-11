# Prompt 04 — Biểu mẫu và các kênh liên lạc

```text
Hãy nối giao diện bất động sản với API nhận yêu cầu liên lạc và thêm các liên kết liên lạc trực tiếp. Trước khi sửa, đọc code hiện có và thay đổi Git, giữ nguyên phần không liên quan.

Yêu cầu:
- Mọi nhãn, hướng dẫn, trạng thái và lỗi hiển thị bằng tiếng Việt phải dùng “liên lạc”, không dùng “liên hệ”.
- Thêm biểu mẫu gửi thông tin tối thiểu tới backend; có trạng thái đang gửi, thành công, lỗi và ngăn gửi lặp do bấm nhiều lần.
- Cho biết người dùng đồng ý được liên lạc; thêm liên kết tới thông báo quyền riêng tư. Không yêu cầu dữ liệu nhạy cảm.
- Thêm nút điện thoại (tel:) và chỗ cấu hình riêng cho Zalo, Facebook Messenger, WhatsApp, Viber. Không đoán username/số điện thoại; dùng cấu hình mẫu rõ ràng và chỉ bật nút khi chủ website điền giá trị thật.
- Giải thích: mở ứng dụng chat chỉ đưa khách sang nền tảng đó; nội dung hội thoại không tự động vào PostgreSQL. Biểu mẫu website mới là kênh được lưu vào CSDL.
- Kiểm tra cả máy tính và màn hình điện thoại, văn bản nhãn truy cập được, không lộ key hoặc cấu hình server vào client bundle.
- Chống spam ở backend bằng giới hạn tần suất/kích thước và xác thực đầu vào. Không ghi nội dung khách hàng hoặc bí mật vào log.

Thêm kiểm tra tập trung cho các trạng thái gửi form và các kênh không được cấu hình. Chạy lint/test/build phù hợp, rồi hướng dẫn tôi nơi điền URL/tài khoản liên lạc và cách thử mà không cần gửi dữ liệu khách hàng thật.
```
