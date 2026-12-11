# Prompt 01 — Khảo sát dự án và dựng khung

```text
Tôi là người mới học lập trình và muốn làm website giới thiệu nhà/đất để bán. Hãy làm việc ngay trong thư mục dự án đang mở.

Trước tiên, chỉ khảo sát README, cấu trúc tệp, trạng thái Git và công cụ đã cài; không ghi đè hoặc xóa thay đổi có sẵn. Đề xuất cấu trúc MVP gồm:
- Front-end hiển thị danh sách và chi tiết bất động sản.
- Nội dung bất động sản đọc từ các tệp JSON và ảnh trong thư mục, không cần CSDL cho danh sách tin.
- Backend Rust (ưu tiên Axum) nhận biểu mẫu liên lạc; PostgreSQL/Supabase sẽ làm ở giai đoạn riêng.
- Định hướng triển khai là một Docker image có thể chạy trên Render Free để thử nghiệm hoặc trên máy chủ tự thuê; ứng dụng phải đọc `PORT` và `DATABASE_URL` từ môi trường, bind `0.0.0.0`, không phụ thuộc API riêng của nhà cung cấp hosting.

Mọi nội dung tiếng Việt hiển thị cho người dùng phải dùng “liên lạc”, không dùng “liên hệ” (kể cả nhãn, giá, thông báo và lỗi); giữ nguyên tên trường/mã định danh kỹ thuật nếu cần.

Hãy giải thích ngắn gọn lựa chọn công nghệ bằng tiếng Việt, liệt kê file dự định tạo/sửa và các lệnh cần cài/chạy. Sau khi xác định được cách phù hợp với dự án hiện tại, hãy tạo khung tối thiểu, hướng dẫn chạy trên máy cá nhân và chạy kiểm tra/build.

Không thêm key, mật khẩu hoặc chuỗi kết nối thật. Không tạo tính năng ngoài phạm vi này. Nếu cần cài công cụ hoặc thay đổi có rủi ro, hãy hỏi tôi trước. Cuối cùng báo cáo các file đã thay đổi, cách chạy và kết quả kiểm tra. Chưa triển khai lên Internet ở giai đoạn này; hướng dẫn Render Free/Supabase và các giới hạn nằm trong `plan/06-trien-khai-render-supabase.md`.
```
