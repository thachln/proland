# ProLand

Website giới thiệu nhà và đất. Nội dung listing đọc từ JSON trong `data/properties/`; ảnh công khai đặt trong `public/images/`. PostgreSQL/Supabase chưa được kết nối ở khung ban đầu.

## Công nghệ và cấu trúc

- **Rust + Axum:** một server phục vụ frontend, API danh sách/chi tiết và endpoint biểu mẫu.
- **HTML/CSS/JavaScript thuần:** không cần Node.js hay bước build frontend.
- **JSON:** là nguồn dữ liệu listing; tin `draft` và `is_sample: true` bị loại khỏi API công khai.
- **Docker:** cùng image có thể chạy trên Render hoặc máy chủ tự thuê.

Các file chính:

```text
Cargo.toml          Cấu hình Rust
src/main.rs         API và web server
public/             Giao diện trình duyệt
data/properties/    JSON bất động sản
Dockerfile          Build image để tự host/triển khai
```

## Yêu cầu

- Rust stable và Cargo: cài bằng hướng dẫn chính thức tại [rustup.rs](https://rustup.rs/), sau đó mở lại PowerShell.
- Hoặc Docker Desktop nếu muốn build/chạy bằng container.

Không cần cài Node.js. Chưa cần `DATABASE_URL` để chạy listing; biến này được đọc tùy chọn để sẵn sàng cho giai đoạn tích hợp Supabase. Không nhập URL database thật cho tới khi backend database được triển khai.

## Chạy trên máy Windows

Trong PowerShell tại thư mục dự án:

```powershell
$env:PORT = "3000"
cargo run
```

Mở `http://localhost:3000`. Dừng server bằng `Ctrl+C`.

Kiểm tra trước khi chia sẻ thay đổi:

```powershell
cargo fmt --check
cargo test
cargo build --release
```

## Chạy bằng Docker

Đảm bảo Docker Desktop đang chạy:

```powershell
docker build -t proland .
docker run --rm -p 8080:10000 -e PORT=10000 proland
```

Mở `http://localhost:8080`. `Dockerfile` chỉ đóng gói mã ứng dụng, JSON listing và `public/`; tư liệu trong `docs/data-samples/` không được đưa vào image.

## Phạm vi khung hiện tại

- `GET /api/properties` trả về tin đã công khai.
- `GET /api/properties/{id}` trả chi tiết tin đã công khai.
- `POST /api/contact` kiểm tra đầu vào cơ bản nhưng trả `503` cho tới khi tích hợp lưu vào Supabase. Form không báo thành công giả và không lưu thông tin.
- Chưa có dữ liệu bất động sản thật hoặc kênh liên lạc thật; hai file JSON hiện có chỉ là ví dụ nháp.

Hướng dẫn triển khai Render/Supabase và các giới hạn của gói miễn phí ở [plan/06-trien-khai-render-supabase.md](plan/06-trien-khai-render-supabase.md). Quy tắc nhập listing ở [data/README.md](data/README.md).
