# Chuẩn bị dữ liệu bất động sản

## Nhận xét về dữ liệu nguồn

`docs/data-samples/` có một thư mục ảnh nhà và một thư mục tư liệu lô đất. Đây là nguồn để chủ sở hữu tham khảo, không phải thư mục để website đọc trực tiếp:

- Mẫu nhà có ảnh mặt tiền/khu vực và ảnh quét giấy tờ nhà đất. Giấy tờ chứa thông tin nhận dạng, chữ ký/con dấu và chi tiết thửa; một số ảnh chụp còn có chữ tọa độ/vị trí hiển thị trực tiếp trên ảnh.
- Mẫu đất có ảnh hiện trạng, sơ đồ thửa, ảnh chụp ứng dụng bản đồ/đường đi, ghi chú lân cận và ảnh tài liệu pháp lý có thông tin lịch sử thế chấp. Các nguồn này có thể lộ vị trí chính xác, thông tin của bên thứ ba hoặc nội dung pháp lý/tài chính.
- Ghi chú bản đồ còn có đường dẫn vị trí và khoảng cách tới một địa điểm. Những dữ kiện vị trí/khoảng cách cần được chủ sở hữu xác nhận và cho phép công khai trước khi dùng trong tin đăng.

Kết luận: chỉ trích xuất các dữ kiện cần thiết sau khi đối chiếu và được phép công khai. Không đưa ảnh giấy chứng nhận, giấy tờ cá nhân, sơ đồ thửa có thể nhận diện chính xác, lịch sử vay/thế chấp, ghi chú riêng, URL ghim vị trí hoặc nội dung chưa xác minh lên website. Hai JSON bên dưới dùng dữ liệu hư cấu hoàn toàn, không chép số liệu từ nguồn.

Thư mục `docs/data-samples/` đã được thêm vào `.gitignore` để hạn chế vô tình đưa tư liệu nguồn lên GitHub. Giữ bản gốc ở nơi an toàn; `.gitignore` không thay thế sao lưu hay kiểm soát quyền truy cập.

## Cấu trúc thư mục

```text
data/
  README.md
  properties/
    dat-mau-001.json
    nha-mau-001.json
public/
  images/
    README.md
    dat-mau-001/   # Tạo khi có ảnh đất đã duyệt
    nha-mau-001/   # Tạo khi có ảnh nhà đã duyệt
docs/
  data-samples/    # Tư liệu nguồn nội bộ, không đưa vào website/Git
```

Mỗi bất động sản có một JSON trong `data/properties/`. Ảnh dùng đường dẫn web như `/images/dat-mau-001/cover.webp`, không dùng đường dẫn ổ đĩa Windows. `images` được để rỗng trong JSON mẫu để tránh ảnh chưa duyệt bị đăng nhầm.

## Ý nghĩa trường dữ liệu

- `id`: mã duy nhất, chữ thường không dấu, dùng làm tên thư mục ảnh.
- `title`, `description`, `highlights`: nội dung quảng cáo đã được kiểm tra và cho phép công khai.
- `type`: `land` hoặc `house`.
- `status`: `draft` (ẩn, chưa duyệt), `available`, `reserved` hoặc `sold`. Website chỉ hiển thị ba trạng thái sau `draft`.
- `is_sample`: true với dữ liệu hư cấu; website phải loại bỏ dữ liệu mẫu khỏi mọi trang công khai.
- `price_vnd`: giá bằng đồng Việt Nam; dùng `null` nếu chưa công bố giá, không dùng số 0 để biểu thị chưa biết.
- `land_area_m2`: diện tích thửa đất. Với nhà ở, đây là diện tích thửa; diện tích sàn ghi riêng trong `house_details`.
- `location.public_label`: khu vực ở mức được phép công khai. `map_url` để `null` cho tới khi chủ sở hữu xác nhận có thể chia sẻ vị trí ghim.
- `land_details` / `house_details`: thông số có liên quan, chỉ điền dữ kiện đã xác minh. `legal_summary` ở cấp tin chỉ dùng thông tin pháp lý ngắn gọn, có căn cứ và được phép công khai; không ghi số giấy chứng nhận, thông tin chủ sở hữu hoặc lịch sử giao dịch.
- `images`: danh sách ảnh đã duyệt, mỗi ảnh có `src`, `alt` và cờ `cover`. Không đưa giấy tờ pháp lý hoặc bản đồ nội bộ vào đây.

## Cách thay dữ liệu mẫu bằng thông tin thật

1. Sao lưu bản JSON mẫu, rồi đổi `id` thành mã tin mới không dấu và duy nhất.
2. Thay toàn bộ tiêu đề, giá, diện tích, khu vực, mô tả và thông số giả bằng dữ kiện được kiểm chứng. Chưa biết hoặc chưa được phép công khai thì để `null`/mảng rỗng hoặc giữ `status: "draft"`; không đoán.
3. Chỉ sau khi nội dung được duyệt, đặt `is_sample` thành `false` và đổi `status` sang `available`, `reserved` hoặc `sold`.
4. Chọn ảnh quảng cáo được phép sử dụng. Kiểm tra ảnh không chứa người/biển số/địa chỉ/giấy tờ không cần thiết, chữ tọa độ dán trên ảnh hoặc metadata định vị (EXIF). Xóa metadata định vị và che/cắt thông tin nhạy cảm trước khi đưa ảnh đã duyệt vào `public/images/<id>/`.
5. Thêm đường dẫn ảnh tương ứng vào JSON và viết `alt` mô tả nội dung ảnh. Đặt `cover: true` cho duy nhất ảnh bìa nếu có.
6. Đọc lại JSON và xem thử trên website trước khi công khai. Không đưa thư mục `docs/data-samples/` vào Git, Docker build context hoặc thư mục public.

Các giá trị trong JSON mẫu đều là số liệu minh họa, không mô tả tài sản có thật và không dùng để định giá.
