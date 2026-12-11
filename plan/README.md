# Kế hoạch làm website giới thiệu bất động sản

Tài liệu này dành cho người mới lập trình. Hãy làm từng giai đoạn, chạy thử sau mỗi giai đoạn và lưu lại thay đổi trước khi chuyển tiếp. Các prompt mẫu để giao việc cho AI nằm trong thư mục `plan/prompts/`. Hướng dẫn triển khai từng bước lên Internet và các giới hạn của gói miễn phí nằm ở [06-trien-khai-render-supabase.md](06-trien-khai-render-supabase.md).

## 1. Đề xuất cách làm

- **Dữ liệu bất động sản:** lưu thành các tệp JSON và ảnh trong dự án. Không cần nhập danh sách bất động sản vào cơ sở dữ liệu.
- **Front-end:** giao diện web hiển thị danh sách, trang chi tiết, ảnh và các nút liên lạc.
- **Back-end:** Rust với Axum cung cấp trang web/tệp tĩnh và API nhận yêu cầu liên lạc. Ứng dụng đọc `PORT` từ môi trường và lắng nghe trên `0.0.0.0` để chạy được trên nhiều dịch vụ.
- **Cơ sở dữ liệu:** Supabase PostgreSQL để lưu khách hàng gửi biểu mẫu. Rust dùng SQLx và biến môi trường `DATABASE_URL` kết nối PostgreSQL.
- **Triển khai đề xuất:** Render Free Web Service, nối với GitHub để tự build/deploy từ Dockerfile. Đây là lựa chọn miễn phí để thử nghiệm/MVP, không phải cam kết vận hành kinh doanh liên tục. Xem giới hạn và hướng dẫn tại [06-trien-khai-render-supabase.md](06-trien-khai-render-supabase.md).
- **Khả năng tự host:** đóng gói ứng dụng bằng Docker, cấu hình qua biến môi trường chuẩn và giữ PostgreSQL là dịch vụ độc lập. Có thể chạy cùng image trên máy chủ tự thuê hoặc đổi `DATABASE_URL` sang PostgreSQL tự quản lý mà không phụ thuộc API riêng của Render.
- **Thông tin bí mật:** chỉ đặt chuỗi kết nối trong biến môi trường của máy chủ. Không đưa key hoặc chuỗi kết nối vào JavaScript, HTML, JSON công khai, Git hay ảnh chụp màn hình.

Đây là phương án để trải nghiệm Rust mà vẫn giữ phần nội dung dễ sửa. Nếu ưu tiên ra mắt nhanh hơn là học Rust, có thể thay backend Rust bằng một dịch vụ backend được quản lý; không nên trộn nhiều lựa chọn trong lần làm đầu.

**Quy ước nội dung:** mọi chữ tiếng Việt hiển thị cho người dùng phải dùng “liên lạc”, không dùng “liên hệ” (bao gồm tiêu đề, biểu mẫu, thông báo, giá và lỗi API). Giữ nguyên tên trường, mã định danh và thuật ngữ kỹ thuật cần thiết; sau khi sửa giao diện, tìm lại trong mã nguồn để xác nhận không còn cách viết cũ ở nội dung hiển thị.

## 2. Cần chuẩn bị trước

1. Tạo một bản sao lưu ảnh và thông tin gốc; không dùng bản duy nhất để chỉnh sửa.
2. Tập hợp thông tin cho từng căn/miếng đất:
   - Mã tin duy nhất, tiêu đề, loại bất động sản, giá và đơn vị tiền.
   - Diện tích, địa chỉ/khu vực, mô tả, tình trạng còn bán/đã bán.
   - Điểm nổi bật và thông tin nào được phép công khai.
   - Tên các ảnh, ảnh bìa và thứ tự hiển thị.
3. Chọn thông tin liên lạc sẽ công khai: số điện thoại, Zalo, Facebook Messenger, WhatsApp, Viber.
4. Chạy ứng dụng được trên máy cá nhân trước. Khi sẵn sàng đưa lên Internet, dùng tên miền `onrender.com` miễn phí trước; tên miền riêng phải mua riêng.
5. Tạo tài khoản Supabase khi sẵn sàng làm phần lưu yêu cầu liên lạc. Bật xác thực nhiều lớp cho tài khoản quản trị.

Không đưa giấy tờ tùy thân, số điện thoại của chủ nhà, tọa độ/chỉ dẫn riêng hoặc dữ liệu cá nhân chưa được phép công bố vào nội dung công khai.

## 3. Cấu trúc dữ liệu khởi đầu

Đã xem các mẫu trong `docs/data-samples`: chúng trộn ảnh giới thiệu/vị trí với giấy tờ nhà đất, sơ đồ thửa, ảnh chụp bản đồ và ghi chú giao dịch. Một số ảnh/tài liệu có thể để lộ thông tin chủ sở hữu, tọa độ hoặc tình trạng pháp lý/tài chính. Vì vậy không dùng trực tiếp thư mục mẫu làm dữ liệu website và không chép số liệu thật từ đó vào JSON. Xem [data/README.md](../data/README.md) để biết phân tích, cấu trúc và cách nhập tin.

Giữ tài liệu nguồn ở ngoài thư mục public; chỉ đưa ảnh đã được phép công khai và đã kiểm tra thông tin định vị vào `public/images/`. JSON mẫu trong `data/properties/` dùng giá trị giả, `is_sample: true` và `status: "draft"`; giao diện công khai phải bỏ qua tin nháp và tin mẫu.

```text
proland/
  data/
    README.md
    properties/
      dat-mau-001.json
      nha-mau-001.json
  public/
    images/
      README.md
      dat-mau-001/
      nha-mau-001/
  docs/
    data-samples/  # Tư liệu nguồn riêng tư; không commit/đưa vào website
  src/
  migrations/
  .env.example
  .gitignore
```

Mỗi JSON là một tin với mã duy nhất. `land_area_m2` là diện tích thửa đất; nhà ở có thể thêm `house_details` như số tầng/phòng và tổng diện tích sàn. Dùng `price_vnd: null` nếu chưa muốn hiển thị giá. `location.public_label` là khu vực được phép công khai; không dùng địa chỉ/tọa độ chính xác nếu chưa được duyệt. `legal_summary` chỉ chứa thông tin đã đối chiếu và được phép công khai. Xem hai JSON mẫu trong `data/properties/` để biết hình dạng đầy đủ.

Trạng thái tin: `draft` (không công khai), `available`, `reserved`, `sold`. Dùng mã tin và tên tệp ảnh không dấu, ngắn gọn; chỉ thêm ảnh vào `public/images/<id>/` sau khi kiểm tra quyền sử dụng và loại bỏ metadata/văn bản định vị không định đăng. Không đưa đường dẫn máy tính cá nhân, giấy chứng nhận, giấy tờ tùy thân, sơ đồ có thông tin riêng hoặc ảnh chụp lịch sử vay/thế chấp vào JSON hay thư mục public.

## 4. Lộ trình thực hiện

### Giai đoạn 1 — Khảo sát và dựng khung

- Cho AI đọc README, mã nguồn hiện tại và trạng thái Git trước khi thay đổi.
- Chốt cấu trúc dự án, phiên bản công cụ, lệnh chạy và phạm vi MVP.
- Tạo khung Rust, kiểm tra chạy được trên máy cá nhân.

**Hoàn tất khi:** có hướng dẫn chạy rõ ràng, ứng dụng khởi động được và không ghi đè các thay đổi có sẵn.

### Giai đoạn 2 — Chuẩn bị dữ liệu và giao diện

- Dùng hai JSON giả có sẵn trong `data/properties/` làm mẫu cấu trúc; thay bằng thông tin đã xác minh trước khi đăng. Tin `draft` hoặc `is_sample: true` không được xuất hiện trên website công khai.
- Chỉ thêm ảnh quảng cáo đã được cho phép và kiểm tra; không dùng giấy tờ pháp lý, ảnh có tọa độ/địa chỉ nhúng hoặc ảnh bản đồ nội bộ làm ảnh listing.
- Xây danh sách, trang chi tiết, lọc cơ bản và trạng thái còn bán/đã bán.
- Làm giao diện dùng được trên điện thoại; mô tả ảnh có văn bản thay thế.

**Hoàn tất khi:** có thể thêm một tin mới bằng cách thêm JSON/ảnh đã duyệt, không cần sửa cơ sở dữ liệu hay mã nguồn giao diện; tin nháp/mẫu không bị công khai.

### Giai đoạn 3 — Nhận yêu cầu liên lạc và lưu PostgreSQL

- Tạo bảng yêu cầu liên lạc bằng migration có thể chạy lặp/kiểm soát phiên bản.
- Rust API kiểm tra dữ liệu, ghi vào PostgreSQL bằng truy vấn tham số hóa.
- Chỉ lưu thông tin tối thiểu cần thiết, ví dụ tên (không bắt buộc), phương thức liên lạc, nội dung, mã bất động sản, thời điểm và đồng ý được liên lạc.
- Có thông báo thành công/lỗi phù hợp; không trả lỗi nội bộ hoặc thông tin kết nối cho khách truy cập.

**Hoàn tất khi:** biểu mẫu hợp lệ được lưu, dữ liệu sai bị từ chối, lỗi DB không làm lộ bí mật và có thể kiểm tra bản ghi trong Supabase.

### Giai đoạn 4 — Kênh liên lạc, quyền riêng tư và chống spam

- Tạo liên kết `tel:` cho điện thoại; liên kết Zalo, Messenger, WhatsApp và Viber bằng thông tin/tên tài khoản chính xác do chủ sở hữu cung cấp.
- Cung cấp biểu mẫu trên website để nội dung được ghi nhận vào PostgreSQL. Nút mở ứng dụng chat không tự động lưu nội dung hội thoại vào CSDL.
- Thêm kiểm tra đầu vào ở máy chủ, giới hạn tần suất gửi và biện pháp chống spam phù hợp.
- Viết thông báo quyền riêng tư ngắn, nói rõ dữ liệu nào được thu thập, mục đích và cách liên lạc để yêu cầu xóa.

**Hoàn tất khi:** kiểm tra từng liên kết trên điện thoại và máy tính; biểu mẫu hoạt động kể cả khi khách không dùng ứng dụng nhắn tin.

### Giai đoạn 5 — Kiểm thử, triển khai và vận hành

- Kiểm tra dữ liệu thiếu/sai, ảnh hỏng, trang không tìm thấy, màn hình nhỏ, gửi biểu mẫu nhiều lần và lỗi kết nối DB.
- Đóng gói ứng dụng trong Docker và kiểm tra container tại máy cá nhân. Triển khai lên Render Free theo [hướng dẫn triển khai](06-trien-khai-render-supabase.md); cấu hình biến môi trường bí mật trên dashboard, không ghi vào Dockerfile.
- Dùng HTTPS do Render cấp tự động. Tên miền `onrender.com` miễn phí; tên miền riêng không miễn phí.
- Hiểu giới hạn trước khi công khai: Render Free có thể ngủ sau 15 phút không có truy cập và mất khoảng một phút để thức; Supabase Free có thể tạm dừng project sau một tuần không hoạt động. Không xem hai dịch vụ Free là nơi lưu trữ có SLA hoặc sao lưu đảm bảo.
- Có quy trình xuất/sao lưu PostgreSQL và kiểm tra khôi phục. Gói Supabase Free không bao gồm sao lưu hằng ngày như Pro; giữ bản sao dữ liệu khách hàng an toàn, hạn chế quyền truy cập và kiểm tra log không chứa thông tin nhạy cảm.
- Sau khi phát hành, kiểm tra trang và gửi thử một yêu cầu thật có nội dung nhận biết là thử nghiệm rồi xóa theo quy trình.

**Hoàn tất khi:** website dùng HTTPS, nội dung đúng, các kênh liên lạc trỏ tới đúng tài khoản, dữ liệu thử được lưu và không có bí mật trong mã nguồn công khai. Chủ website đã biết cách ứng phó khi dịch vụ Free ngủ/tạm dừng và có bản sao dữ liệu.

## 5. Quy tắc bảo vệ key và dữ liệu

- Không bao giờ đặt `service_role`, mật khẩu PostgreSQL hoặc `DATABASE_URL` trong mã front-end, biến `VITE_*`/`NEXT_PUBLIC_*`, kho Git, file JSON của bất động sản hoặc câu trả lời hiển thị cho trình duyệt. Với kết nối PostgreSQL trực tiếp từ Rust, không cần đưa Supabase `service_role` key vào ứng dụng.
- Dùng `DATABASE_URL` chỉ trong tiến trình Rust ở máy cá nhân qua `.env` (đã nằm trong `.gitignore`) và trong kho secret/environment variables của dịch vụ triển khai. Chỉ commit `.env.example` với giá trị giả như `DATABASE_URL=replace_me`.
- Không gửi key thật cho AI, không dán vào chat, issue, log hay ảnh chụp. Nếu lỡ lộ, thu hồi/đổi key ngay.
- Tắt quyền truy cập công khai không cần thiết; bật Row Level Security (RLS) cho bảng. Khi chỉ Rust backend truy cập DB, không cấp quyền ghi DB cho khách/anon trực tiếp. Dùng một vai trò PostgreSQL runtime riêng, chỉ có quyền cần thiết (thường là `INSERT` vào bảng yêu cầu liên lạc); tách vai trò này khỏi vai trò chủ bảng/migration và không cho nó quyền `BYPASSRLS`. Không giả định RLS bảo vệ được bảng nếu kết nối ứng dụng bằng vai trò chủ bảng hoặc vai trò có `BYPASSRLS`; hãy xác minh quyền thực tế. Dùng thông tin migration có quyền cao hơn riêng, chỉ trong lúc chạy migration đáng tin cậy, không đưa vào môi trường chạy ứng dụng.
- API công khai vẫn có thể bị spam dù key an toàn: xác thực dữ liệu, giới hạn tần suất, giới hạn kích thước request và theo dõi lỗi.
- Không lưu thông tin thanh toán, giấy tờ hoặc dữ liệu nhạy cảm trong biểu mẫu khách hàng.

## 6. Các câu hỏi cần chốt trước khi phát triển

- Có bao nhiêu bất động sản và ảnh trung bình mỗi tin?
- Giá hiển thị chính xác hay “thỏa thuận”? Có cần lọc theo khu vực, giá, loại và diện tích?
- Thông tin liên lạc/đường dẫn tài khoản cho từng nền tảng là gì?
- Biểu mẫu cần hỏi những trường nào, ai sẽ tiếp nhận và xử lý yêu cầu?
- Nội dung có cần tiếng Anh hoặc nhiều người quản lý không?
- Tên miền/ngân sách triển khai và ai có quyền truy cập dữ liệu khách hàng?

## 7. Danh sách kiểm tra trước khi công khai

- [ ] Nội dung, giá, khu vực và ảnh đã được kiểm tra và được phép công khai.
- [ ] Ảnh tối ưu dung lượng, có văn bản thay thế, không chứa thông tin riêng tư.
- [ ] Các nút liên lạc đúng tài khoản và hoạt động trên điện thoại.
- [ ] Biểu mẫu có thông báo quyền riêng tư và không hỏi quá nhiều dữ liệu.
- [ ] API xác thực dữ liệu, giới hạn spam và không lộ lỗi nội bộ.
- [ ] `.env` bị Git bỏ qua; không có key thật trong lịch sử/mã nguồn/front-end.
- [ ] HTTPS bật; quyền Supabase và sao lưu được kiểm tra.
- [ ] Có cách cập nhật/ẩn tin đã bán bằng cách sửa dữ liệu nội dung.

## 8. Cách dùng prompt

Mở prompt theo thứ tự trong `plan/prompts/`. Dán từng prompt vào công cụ AI đang hỗ trợ làm việc với thư mục dự án. Đừng giao toàn bộ website trong một lần: yêu cầu AI nêu file dự định sửa, thực hiện một giai đoạn, chạy kiểm tra và báo cáo file/lệnh/kết quả. Không cung cấp bí mật thật cho AI.

## 9. Lựa chọn triển khai miễn phí

Render Free Web Service là lựa chọn đề xuất cho lần triển khai đầu: có thể kết nối kho GitHub, build Dockerfile và phục vụ cả trang web lẫn API từ cùng một dịch vụ. Supabase Free lưu dữ liệu biểu mẫu. Cách này tránh cần một dịch vụ hosting cho giao diện và dịch vụ thứ hai cho API.

Đây là phương án để học, thử nghiệm và giới thiệu MVP; Render nêu rõ Free instance không dành cho production. Dịch vụ có thể ngủ khi không có truy cập và Supabase có thể tạm dừng project không hoạt động. Nếu cần website sẵn sàng ổn định để nhận khách hàng liên tục, dự trù chi phí cho gói trả phí hoặc máy chủ tự thuê. Các giới hạn và hướng dẫn thao tác được ghi trong [06-trien-khai-render-supabase.md](06-trien-khai-render-supabase.md).
