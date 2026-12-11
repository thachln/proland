# Hướng dẫn đưa website lên Internet miễn phí

Hướng dẫn này dùng **Render Free Web Service** để chạy website Rust và **Supabase Free** làm PostgreSQL. Phù hợp để học, thử nghiệm và giới thiệu MVP; không đảm bảo website luôn sẵn sàng cho hoạt động kinh doanh. Các gói miễn phí và giới hạn có thể thay đổi, hãy kiểm tra trang chính thức trước khi đăng ký.

**Kiểm tra thông tin nhà cung cấp:** 11-12-2026.

## 1. Sơ đồ hoạt động

```text
Khách truy cập trình duyệt
        |
        | HTTPS
        v
Render Web Service (một ứng dụng Rust/Axum)
  - phục vụ trang web, JSON bất động sản và ảnh
  - nhận biểu mẫu qua API
  - giữ DATABASE_URL trong cấu hình bí mật của dịch vụ
        |
        | PostgreSQL qua kết nối bảo mật
        v
Supabase PostgreSQL
  - chỉ lưu yêu cầu liên lạc của khách
```

Render là nơi chạy ứng dụng; Supabase là nơi lưu dữ liệu. Trình duyệt không kết nối trực tiếp với PostgreSQL. Các JSON và ảnh bất động sản được đóng gói cùng ứng dụng, không ghi vào ổ đĩa của Render khi khách gửi biểu mẫu.

## 2. Hiểu giới hạn trước khi bắt đầu

- **Render Free:** dịch vụ web tự ngủ sau 15 phút không có truy cập. Lượt truy cập kế tiếp có thể phải chờ khoảng một phút để dịch vụ khởi động lại. Render ghi rõ Free instance không dành cho production. Hệ thống tệp của dịch vụ là tạm thời; dữ liệu ghi vào đó có thể mất khi khởi động lại, ngủ hoặc triển khai lại.
- **Giờ chạy và băng thông:** Render áp dụng hạn mức sử dụng miễn phí theo workspace/tháng. Khi vượt một số hạn mức, dịch vụ hoặc build có thể bị tạm dừng; xem mức sử dụng và cảnh báo trong Billing.
- **Supabase Free:** tại thời điểm kiểm tra, gồm 500 MB database và tối đa 2 project đang hoạt động; project Free có thể bị tạm dừng sau một tuần không hoạt động. Gói Free không có sao lưu hằng ngày như gói Pro.
- **Tên miền và HTTPS:** bắt đầu với địa chỉ `*.onrender.com` và HTTPS do Render quản lý. Tên miền riêng phải mua riêng.
- **Không có cam kết vận hành:** gói miễn phí có thể thay đổi hoặc ngừng cung cấp. Nếu khách hàng cần truy cập ổn định, cần dự trù chi phí cho gói phù hợp hoặc máy chủ tự thuê.

Nguồn giới hạn: [Render Free](https://render.com/docs/free), [Supabase Pricing](https://supabase.com/pricing).

## 3. Chuẩn bị ứng dụng và kho mã nguồn

Hoàn tất các giai đoạn xây dựng và chạy thử trên máy cá nhân trước. Không tạo dịch vụ hosting khi ứng dụng chưa khởi động được.

Kiểm tra ứng dụng có các đặc điểm sau:

- Có `Dockerfile` ở thư mục gốc và build được Docker image.
- Web server lắng nghe trên `0.0.0.0` và đọc cổng từ biến môi trường `PORT` (Render cung cấp cổng này; không cố định cổng chỉ dùng trên máy cá nhân).
- Ứng dụng phục vụ cả frontend và API từ cùng một origin để không cần cấu hình CORS giữa các dịch vụ.
- JSON và ảnh bất động sản được đưa vào image lúc build. Không lưu nội dung do khách gửi, ảnh upload, SQLite hoặc dữ liệu cần tồn tại lâu dài vào filesystem của container.
- `DATABASE_URL` chỉ được đọc ở backend. Có `.env.example` chứa giá trị giả; `.env` thật được Git bỏ qua.
- Migration đã được tạo, rà soát và thử trên project phát triển trước khi áp dụng vào project dùng thật.

Render có thể build trực tiếp từ Dockerfile trong GitHub. Nếu chưa có Dockerfile, yêu cầu AI tạo và kiểm tra nó cùng ứng dụng trước khi tiếp tục; không đưa secret vào Dockerfile, lệnh build hoặc Git. Xem [Render: Docker](https://render.com/docs/docker).

Đẩy mã nguồn lên GitHub. Có thể giữ kho mã nguồn riêng tư; không cần công khai code chỉ để website hoạt động. Trước khi đẩy, kiểm tra trạng thái Git và xác nhận không có `.env`, mật khẩu, key hoặc dữ liệu khách hàng trong các tệp được commit.

## 4. Tạo PostgreSQL trên Supabase

1. Tạo tài khoản Supabase và project mới. Bật xác thực nhiều lớp cho tài khoản.
2. Chọn region phù hợp gần khách truy cập và dịch vụ web nếu có thể; region database khó thay đổi sau này.
3. Lưu mật khẩu database trong password manager. Không đưa mật khẩu vào prompt, GitHub, mã frontend, ảnh chụp màn hình hoặc log.
4. Chạy migration đã kiểm tra để tạo bảng yêu cầu liên lạc. Chỉ đưa dữ liệu cần thiết vào bảng.
5. Tạo credential riêng cho ứng dụng chạy web với quyền tối thiểu cần thiết. Không chạy ứng dụng bằng credential chủ sở hữu database hoặc credential migration. Rà soát quyền và RLS theo mục bảo mật trong [README kế hoạch](README.md).
6. Trong Supabase, mở phần kết nối database và lấy URI PostgreSQL phù hợp cho ứng dụng backend. Với nhà cung cấp hosting có thể không hỗ trợ kết nối IPv6 trực tiếp, dùng **Session pooler** của Supabase; kiểm tra loại pooler và yêu cầu kết nối trong tài liệu hiện tại. Không tự sửa định dạng URI theo phỏng đoán.
7. Chỉ dùng credential runtime trong `DATABASE_URL` của ứng dụng. Chạy migration bằng credential riêng, có quyền migration cao hơn, chỉ trong một thao tác triển khai được kiểm soát. Không tự động chạy migration có quyền cao mỗi lần web server khởi động.

Tham khảo hướng dẫn kết nối chính thức: [Supabase — Connecting to Postgres](https://supabase.com/docs/guides/database/connecting-to-postgres).

## 5. Tạo dịch vụ web trên Render

Tên nút trên dashboard có thể thay đổi. Thực hiện trên trình duyệt, không gửi credential cho AI:

1. Đăng ký Render và liên kết tài khoản GitHub.
2. Chọn **New → Web Service**, sau đó chọn kho mã nguồn website.
3. Chọn cấu hình build **Docker** và Dockerfile ở thư mục gốc. Chọn region gần Supabase nếu dịch vụ cho phép.
4. Chọn instance **Free** để thử nghiệm. Đặt tên dịch vụ dễ nhận diện.
5. Trong phần **Environment**, thêm `DATABASE_URL` và các cấu hình backend cần thiết. Dán giá trị trực tiếp vào ô secret của Render; không đưa vào chat hoặc commit. Không khai báo `DATABASE_URL` thành biến frontend như `VITE_*` hay `NEXT_PUBLIC_*`.
6. Nếu ứng dụng có health endpoint, đặt health check path chính xác, ví dụ `/healthz`. Endpoint này chỉ nên báo tình trạng ứng dụng, không trả credential, thông tin database hoặc dữ liệu khách.
7. Bắt đầu deploy. Theo dõi build/deploy logs để phát hiện lỗi; kiểm tra log trước khi chia sẻ để đảm bảo không có secret hoặc dữ liệu khách hàng.
8. Khi deploy thành công, mở URL `onrender.com` mà Render cấp. Render cung cấp HTTPS cho địa chỉ này.

Nếu ứng dụng không khởi động, kiểm tra theo thứ tự: lỗi build/Dockerfile; ứng dụng có bind `0.0.0.0:$PORT`; tên biến môi trường có đúng; credential/SSL/loại pooler và khả năng kết nối Supabase; migration đã được áp dụng. Không in giá trị `DATABASE_URL` ra terminal hay log để dò lỗi.

Hướng dẫn tạo dịch vụ: [Render — Your First Deploy](https://render.com/docs/your-first-deploy) và [Docker on Render](https://render.com/docs/docker).

## 6. Kiểm tra sau khi triển khai

- Mở website bằng cửa sổ riêng tư và điện thoại; xác nhận trang, JSON và ảnh tải đúng.
- Kiểm tra nút điện thoại/nhắn tin trỏ đến tài khoản thật đã được xác nhận.
- Gửi một biểu mẫu thử có đánh dấu là dữ liệu thử nghiệm. Xác nhận bản ghi xuất hiện trong bảng Supabase, sau đó xóa bản ghi thử.
- Thử dữ liệu thiếu/sai và bấm gửi nhiều lần; giao diện phải báo lỗi phù hợp, không hiển thị stack trace hoặc lỗi SQL.
- Kiểm tra sau khi dịch vụ đã ngủ: lần tải đầu có thể chậm. Đây là giới hạn gói Free, không nhất thiết là lỗi ứng dụng.
- Kiểm tra Supabase và Render dashboards định kỳ để biết project/service có bị tạm dừng hoặc chạm hạn mức không.
- Có quy trình xử lý yêu cầu xóa dữ liệu khách và sao lưu database. Không giả định dữ liệu trên gói Free tự có bản sao lưu phù hợp.

Không dùng thông tin khách hàng thật để kiểm thử. Nếu cần đánh giá hoạt động thật, thông báo cho người dùng về việc thu thập/lưu dữ liệu và kiểm tra nghĩa vụ pháp lý áp dụng.

## 7. Chuyển sang máy chủ tự thuê

Thiết kế ứng dụng để không phụ thuộc API riêng của Render:

1. Giữ `Dockerfile`, migration PostgreSQL và cấu hình qua biến môi trường chuẩn (`PORT`, `DATABASE_URL`).
2. Chuyển cùng Docker image hoặc build cùng mã nguồn trên máy chủ có Docker.
3. Trên máy chủ, đặt reverse proxy (ví dụ Caddy/Nginx) phía trước ứng dụng để kết thúc HTTPS; cấu hình proxy chuyển tiếp request tới cổng ứng dụng.
4. Trỏ `DATABASE_URL` sang Supabase PostgreSQL hoặc PostgreSQL do mình vận hành. Nếu chuyển database, tạo database mới, chạy migration, rồi di chuyển dữ liệu theo quy trình sao lưu/khôi phục đã thử.
5. Giữ JSON/ảnh bất động sản trong image hoặc chuyển sang kho lưu trữ bền vững riêng. Không coi ổ đĩa tạm của container là nơi lưu dữ liệu lâu dài.
6. Trên máy chủ tự thuê, tự chịu trách nhiệm cập nhật hệ điều hành, firewall, TLS, giám sát, sao lưu và phục hồi.

Docker và PostgreSQL là các giao diện tiêu chuẩn; Render chỉ là nơi chạy thử đầu tiên. Thay hosting không đòi hỏi viết lại frontend hoặc dùng một API database riêng của Render.

## 8. Tài liệu nhà cung cấp

- [Render Free instance limits](https://render.com/docs/free)
- [Render deploy from Dockerfile](https://render.com/docs/docker)
- [Render custom domains and TLS](https://render.com/docs/custom-domains)
- [Supabase pricing and quotas](https://supabase.com/pricing)
- [Supabase PostgreSQL connection methods](https://supabase.com/docs/guides/database/connecting-to-postgres)
