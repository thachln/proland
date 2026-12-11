# Prompt 02 — Dữ liệu bất động sản và giao diện

```text
Hãy triển khai giai đoạn dữ liệu và giao diện cho website bất động sản trong dự án hiện tại. Trước khi sửa, đọc cấu trúc hiện có, hướng dẫn trong README và kiểm tra thay đổi Git; giữ nguyên mọi thay đổi không thuộc yêu cầu.

Yêu cầu:
1. Đọc danh sách bất động sản từ `data/properties/*.json`; ảnh đã được duyệt lấy từ `public/images/<id>/`. Không dùng CSDL cho nội dung tin và tuyệt đối không đọc/đóng gói `docs/data-samples/` vào website.
2. Theo cấu trúc được mô tả trong `data/README.md`: mã tin duy nhất, tiêu đề, loại, trạng thái, `is_sample`, giá VND có thể null, diện tích thửa đất, khu vực công khai, mô tả, điểm nổi bật, chi tiết riêng của đất/nhà và danh sách ảnh.
3. Chỉ hiển thị tin có `status` là `available`, `reserved` hoặc `sold` và `is_sample` là false. Bỏ qua tin `draft`, dữ liệu giả/mẫu hoặc JSON không hợp lệ; không tự biến dữ liệu nháp thành nội dung công khai. Có trang danh sách, trang chi tiết, ảnh bìa, trạng thái còn bán/đã bán và lọc/tìm kiếm đơn giản nếu phù hợp.
4. Giao diện tiếng Việt, dễ đọc trên điện thoại, có văn bản thay thế cho ảnh và thông báo khi dữ liệu rỗng hoặc sai. Trong toàn bộ nội dung hiển thị cho người dùng, dùng “liên lạc”, không dùng “liên hệ” (bao gồm cả nhãn, giá và thông báo).
5. Dùng hai JSON mẫu hiện có để kiểm tra tải dữ liệu nhưng không hiển thị chúng ở website công khai. Ghi rõ cách tạo tin thật bằng cách sao chép JSON, thay toàn bộ dữ liệu giả, kiểm chứng nội dung và thêm ảnh được phép công khai.

Ảnh/chứng từ trong `docs/data-samples/` có thể chứa thông tin chủ sở hữu, vị trí hoặc pháp lý/tài chính. Không sao chép bất kỳ thông tin thật nào từ đó vào JSON mẫu, HTML, public assets hoặc log; không đưa nguồn mẫu vào git/build. Hãy dùng pattern/dependency đang có, chỉ thêm dependency nếu thật sự cần. Đưa ra kế hoạch ngắn rồi thực hiện; chạy formatter, test hoặc build phù hợp. Không tự tạo URL liên lạc giả như thể đó là tài khoản thật. Kết thúc bằng hướng dẫn tôi tự thêm tin và báo cáo kết quả kiểm tra.
```
