# Prompt 03 — Backend Rust và Supabase PostgreSQL

```text
Hãy thêm API backend Rust để lưu yêu cầu liên lạc của khách vào Supabase PostgreSQL. Trước khi sửa, đọc hướng dẫn dự án, cấu trúc hiện tại và trạng thái Git; không ghi đè thay đổi có sẵn.

Yêu cầu:
- Dùng framework/pattern hiện có; nếu chưa có, ưu tiên Axum và SQLx.
- Tạo migration có kiểm soát phiên bản cho bảng yêu cầu liên lạc. Chỉ lưu dữ liệu tối thiểu: mã bất động sản (có thể để trống nếu liên lạc chung), tên (không bắt buộc), phương thức/thông tin liên lạc, nội dung ngắn, thời điểm và trạng thái đồng ý được liên lạc.
- API kiểm tra trường bắt buộc, độ dài và định dạng; giới hạn kích thước request; dùng truy vấn tham số hóa. Trả lỗi thân thiện cho người dùng, không trả SQL, stack trace, host DB hay thông tin bí mật.
- Nội dung tiếng Việt mà API trả về cho người dùng phải dùng “liên lạc”, không dùng “liên hệ”.
- Backend Rust lấy DATABASE_URL từ biến môi trường. Tạo .env.example chỉ có giá trị giả; đảm bảo .env và các file secret bị .gitignore. Ứng dụng phải đọc PORT từ môi trường và bind 0.0.0.0 để có thể chạy trong Render hoặc máy chủ tự thuê.
- Không đặt service_role key, mật khẩu DB hoặc DATABASE_URL vào JavaScript, HTML, JSON công khai, biến môi trường build front-end hay mã nguồn. Không yêu cầu tôi gửi key thật.
- Nêu cách tạo project Supabase, lấy chuỗi kết nối một cách an toàn, cấu hình secret trên máy cá nhân và trên hosting. Bật RLS và giải thích rõ API server là đường ghi duy nhất; không cấp quyền ghi anon trực tiếp. Rust kết nối PostgreSQL trực tiếp nên không cần nhúng Supabase service_role key.
- Không mặc định rằng RLS có hiệu lực khi kết nối bằng vai trò postgres/chủ bảng hoặc vai trò BYPASSRLS. Đề xuất vai trò runtime riêng, không sở hữu bảng, không có BYPASSRLS và chỉ có quyền cần thiết; nêu cách xác minh quyền thực tế. Tách credential migration có quyền cao hơn khỏi credential runtime, không dùng credential migration khi chạy web.
- Nếu các bước tạo vai trò/thiết lập policy cần quyền cao hơn, giải thích SQL và nguy cơ bằng tiếng Việt; không chạy trên production mà chưa được tôi yêu cầu/xác nhận.
- Ghi rõ cách cấu hình DATABASE_URL an toàn khi chạy cục bộ và trong Render Environment; không đưa secret vào Dockerfile hay frontend. Nếu hosting không hỗ trợ kết nối IPv6 trực tiếp, chỉ dẫn kiểm tra Supabase Session pooler và yêu cầu kết nối chính thức thay vì đoán/sửa URI.
- Giữ backend độc lập với Render: không dùng SDK/API riêng của hosting để ghi dữ liệu, không lưu dữ liệu bền vững trên filesystem container, và để PostgreSQL/migration dùng giao diện tiêu chuẩn.

Thêm test cho dữ liệu hợp lệ, dữ liệu sai và lỗi DB có thể mô phỏng; không cần thông tin đăng nhập thật để chạy test. Chạy formatter, kiểm tra/build/test phù hợp. Báo rõ bước nào tôi phải tự làm trên Supabase và kết quả kiểm tra.
```
