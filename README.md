# 🎬 CINESTREAM - NỀN TẢNG XEM PHIM TRỰC TUYẾN CHUẨN MOTCHILL & 3D CINEMA

> **Nâng cấp toàn diện theo phong cách MotChill ([phimmotchill.mom](https://phimmotchill.mom/))**  
> Công nghệ: **HTML5 • CSS3 (Vanilla) • JavaScript (ES6+) • SQL (SQLite `node:sqlite`) • HLS.js 1080p**

---

## 🌟 ĐẶC ĐIỂM NỔI BẬT & CÁC CHỨC NĂNG THỰC TẾ

### 1. Luồng Trải Nghiệm Hoàn Chỉnh Chuẩn MotChill
1. **Trang Chủ ([index.html](index.html))**:
   - **Bố Cục 2 Cột Chuẩn MotChill**:
     - **Cột Chính (70%)**: Hero Billboard 3D Showcase với Mini-thumbnails, Thanh tab lọc thể loại, Phim nổi bật & xu hướng, Bảng xếp hạng Top 10 số 3D, Phim mới cập nhật, Phim bộ đang hot, Anime & Hoạt hình, Điện ảnh Việt Nam.
     - **Cột Phải (30% Sidebar)**:
       - **BẢNG XẾP HẠNG TOP PHIM** với 3 tab tương tác **[Hôm Nay] [Tuần] [Tháng]** (kết nối trực tiếp `/api/leaderboard`), hiển thị Top 1-10 với huy hiệu Vàng, Bạc, Đồng, lượt xem thực tế và điểm số.
       - **TRAILER & SẮP CHIẾU**: Xem teaser trailer popup chất lượng cao.
       - **TỪ KHÓA NỔI BẬT (Tags Cloud)**: #Tiên Hiệp 3D, #Cổ Trang, #K-Drama, #Viễn Tưởng...
   - **Thanh Điều Hướng Mega Dropdowns**:
     - **Thể Loại**: Mega menu 3 cột (18 thể loại).
     - **Quốc Gia**: Dropdown 2 cột (10 quốc gia).
     - **Năm Phát Hành**: Dropdown các năm (2026 - trước 2020).
   - **Live Search Autocomplete**: Gõ từ khóa hiển thị ngay dropdown với poster, tên tiếng Việt/Anh, năm, điểm đánh giá và nút phát nhanh.
   - **Thẻ Phim Chuẩn MotChill**: Huy hiệu tập (`Tập 163 VietSub`, `Full HD VietSub`), năm phát hành, tiêu đề kép (tiếng Việt đậm + tên gốc xám), đĩa Play đỏ phát sáng ở tâm khi hover.

2. **Trang Chi Tiết Phim Độc Lập ([movie.html](movie.html))**:
   - Ảnh nền Backdrop kích thước lớn với hiệu ứng làm mờ và phủ vignette điện ảnh.
   - Poster 3D nổi khối với hiệu ứng ánh sáng bóng loáng (specular glare).
   - Nút chính **▶ Xem Phim Ngay** (tự động phát hiện tiến trình xem để hiển thị *Tiếp Tục Xem Tập X*).
   - Nút **🎬 Xem Trailer Teaser** mở video trailer trong popup.
   - Nút **❤️ Yêu Thích** lưu trực tiếp vào cơ sở dữ liệu SQLite.
   - **Widget Đánh Giá Sao Tương Tác**: Cho phép người dùng nhấp từ 1 đến 10 sao để chấm điểm, cập nhật điểm trung bình và số lượt vote ngay lập tức.
   - Bảng thông tin chi tiết: Đạo diễn, Diễn viên chính, Thể loại, Quốc gia, Năm, Thời lượng, Lượt xem.
   - Tóm tắt cốt truyện phim rõ ràng, không tự bịa đặt.
   - **Khối Chọn Tập Phim Đầy Đủ**: Lưới chọn tập (`[Tập 01]`, `[Tập 02]`...), hỗ trợ phim bộ đồ sộ như *Tiên Nghịch* (163 tập) với tab phân đoạn (`Tập 1 - 40`, `Tập 41 - 80`...) và ô tìm kiếm số tập nhanh.
   - **Hệ Thống Bình Luận & Đánh Giá Thực Tế (SQLite)**: Form gửi nhận xét, số sao đánh giá, danh sách bình luận với avatar, số tập đang xem, lượt thích (Like) và thời gian thực tế.
   - Danh sách máy chủ khả dụng (`Server VIP #1 HLS`, `Server Dự Phòng #2 Embed`).
   - Hàng phim đề cử cùng thể loại.

3. **Trang Xem Phim Điện Ảnh ([watch.html](watch.html))**:
   - **Sân Khấu Rạp Chiếu (Cinema Theater Stage)** 16:9 với hiệu ứng quầng sáng **Ambilight** phát quang đồng bộ khung cảnh phía sau.
   - **💡 Chế Độ Tắt Đèn Rạp (Theater Dimmer Mode)**: Đưa toàn bộ trang web vào màn đêm 95%, chỉ để màn hình chiếu phim phát sáng trung tâm.
   - **Bộ Chuyển Đổi Máy Chủ Phát (Server Switcher)**: Dễ dàng chuyển giữa `Server VIP #1 (HLS 1080p)` và `Server Dự Phòng #2 (Embed Trực Tiếp)`.
   - **⏩ Bỏ Qua Mở Đầu (+85s Skip Intro)**: Nhảy nhanh qua đoạn nhạc mở đầu bằng 1 nút bấm hoặc phím tắt `S`/`T`.
   - **📺 Tranh Trong Tranh (PiP)**: Thu nhỏ trình phát xuống góc màn hình.
   - **Lưới Tập Phim Tích Hợp**: Đổi tập ngay khi đang xem mà không cần chuyển trang.
   - **Khu Vực Bình Luận Khi Đang Xem**: Cho phép thảo luận về tập phim đang phát.
   - **Hộp Thoại Phím Tắt (?)**: Hướng dẫn phím nóng (`Space/K`: Play, `F`: Fullscreen, `M`: Mute, `←/→`: Tua 10s, `C`: Tắt đèn rạp).
   - **Xử Lý Lỗi Trung Thực (Honest Error Dialog)**: Khi nguồn video bị lỗi hoặc mất kết nối, hiển thị hộp thoại 3D thông báo rõ ràng và đề xuất đổi máy chủ khác, tuyệt đối không giả vờ đang phát video.

4. **Trang Tìm Kiếm & Khám Phá ([search.html](search.html))**:
   - Bộ lọc đa chiều: Thể loại, Quốc gia, Năm phát hành, Định dạng (Phim lẻ / Phim bộ), Điểm đánh giá và Sắp xếp.
   - Tìm kiếm thời gian thực với độ trễ (debounce) tối ưu.

5. **Trang Danh Sách Của Tôi ([my-list.html](my-list.html))**:
   - Đồng bộ danh sách yêu thích và lịch sử xem theo từng tài khoản từ SQLite.

6. **Bảng Quản Trị Hệ Thống ([admin.html](admin.html))**:
   - Quản trị viên có thể thêm, sửa, xóa phim.
   - Trình nhập phim tự động từ API với tính năng xem trước (preview) và kiểm tra nguồn stream (`🩺 Test Connection`).

---

## 🗄️ KHO PHIM VÀ NGUỒN STREAM THỰC TẾ

Cơ sở dữ liệu SQLite (`database/cinestream.sqlite`) hiện chứa **28 bộ phim chất lượng cao** với **788 nguồn stream video thực tế** (cả HLS 1080p `.m3u8` và Embed player):

| Tựa Phim | Định Dạng | Số Tập | Số Nguồn Stream | Nguồn Video |
|---|---|:---:|:---:|:---:|
| **Tiên Nghịch** | Series | 163 tập | 540 nguồn | HLS 1080p + Embed |
| **Trái Tim Của Kẻ Ký Sinh** | Series | 26 tập | 52 nguồn | HLS 1080p + Embed |
| **Vạn Cổ Chí Tôn: Lý Vân Tiêu Truyện** | Series | 29 tập | 58 nguồn | HLS 1080p + Embed |
| **Gả Kim Thoa / Gả Trâm Vàng** | Series | 10 tập | 32 nguồn | HLS 1080p + Embed |
| **Liệu Pháp Chết Người (Phần 1)** | Series | 7 tập | 28 nguồn | HLS 1080p + Embed |
| **Siêu Nhân Tiga** | Series | 6 tập | 24 nguồn | HLS 1080p + Embed |
| **Thắp Sáng Đêm Đen** | Series | 8 tập | 16 nguồn | HLS 1080p + Embed |
| **Thành Phố Rực Rỡ** | Series | 6 tập | 12 nguồn | HLS 1080p + Embed |
| **Giả Thuyết Tình Yêu** | Phim Lẻ | 1 tập | 2 nguồn | HLS 1080p + Embed |
| **Sát Thủ Về Vườn** | Phim Lẻ | 1 tập | 2 nguồn | HLS 1080p + Embed |
| **Đừng Di Chuyển** | Phim Lẻ | 1 tập | 2 nguồn | HLS 1080p + Embed |
| **Tenzing: Vươn Tới Đỉnh Everest** | Phim Lẻ | 1 tập | 2 nguồn | HLS 1080p + Embed |
| **Kỷ Nguyên Đột Phá** | Phim Lẻ | 1 tập | 2 nguồn | HLS 1080p + Embed |
| **Hào Khí Thăng Long** | Phim Lẻ | 1 tập | 1 nguồn | HLS 1080p |
| **Sài Gòn Đêm Không Ngủ** | Phim Lẻ | 1 tập | 1 nguồn | HLS 1080p |
| ... cùng nhiều phim khác | | | | |

---

## 🧪 BỘ KIỂM THỬ TỰ ĐỘNG

Chạy bài kiểm thử tự động toàn diện qua lệnh:
```bash
node tests/automated_test.js
```

Bộ kiểm thử có ghi dữ liệu và dùng nguồn phim trực tuyến. Hãy chạy trên bản sao cơ sở dữ liệu. Các nhóm kiểm thử bao gồm:
- ✅ Kiểm tra API Danh sách phim `/api/movies` (HTTP 200).
- ✅ Kiểm tra API Chi tiết phim `/api/movies/:id`.
- ✅ Kiểm tra API Nguồn phát đa server `/api/movies/:id/sources?ep=1`.
- ✅ Kiểm tra Stream Health Check `/api/sources/test` (kết nối byte-range thực tế tới luồng HLS 1080p).
- ✅ Kiểm tra Edge Cases: Nguồn video chết, URL không hợp lệ (trả về lỗi rõ ràng, không giả mạo).
- ✅ Kiểm tra Movie Importer Preview `/api/import/preview`.
- ✅ Kiểm tra Lưu và tải Tiến trình xem phim `/api/progress`.
- ✅ Kiểm tra Cập nhật Danh sách yêu thích `/api/watchlist`.
- ✅ Kiểm tra Series đồ sộ *Tiên Nghịch* (163 tập, 540 nguồn stream).
- ✅ Kiểm tra Cấu trúc giao diện 3D Cinema (Canvas Hạt Bụi, Category Filter Bar, Top 10 số 3D, Sân khấu rạp chiếu, Lớp phủ tắt đèn rạp).
- ✅ Kiểm tra Trang Chi Tiết Phim độc lập (`movie.html`) và luồng điều hướng chuẩn MotChill.
- ✅ Kiểm tra API Bảng Xếp Hạng MotChill `/api/leaderboard` (Tabs Hôm Nay / Tuần / Tháng).
- ✅ Kiểm tra Hệ thống Bình luận & Đánh giá SQLite `/api/movies/:id/comments` (Thêm bình luận, Thích bình luận).
- ✅ Kiểm tra API Đánh giá sao `/api/movies/:id/rate` (Vote sao và cập nhật điểm trung bình).
- ✅ Kiểm tra Bố cục 2 cột MotChill, Sidebar Widgets, Mega Dropdowns và Khung bình luận.

---

## 🚀 HƯỚNG DẪN KHỞI CHẠY

Trong VS Code, chọn **File → Open Folder** và mở thư mục chứa server.js. Dùng Node.js 22.13 trở lên. Nếu thiếu thư viện, chạy `npm.cmd ci` trong Terminal trên Windows (macOS/Linux dùng `npm ci`). Nhấn **F5** và chọn **Chạy CineStream (Server + Mở Trình Duyệt)**. Dùng **Shift+F5** để dừng.

Bạn cũng có thể chạy từ Terminal:
```bash
node server.js
```

Sau đó mở trình duyệt:
- **Trang chủ**: [http://localhost:3000/](http://localhost:3000/)
- **Trang chi tiết phim (*Tiên Nghịch*)**: [http://localhost:3000/movie.html?id=tien-nghich](http://localhost:3000/movie.html?id=tien-nghich)
- **Trang xem phim (*Tiên Nghịch Tập 1*)**: [http://localhost:3000/watch.html?id=tien-nghich&ep=1](http://localhost:3000/watch.html?id=tien-nghich&ep=1)
- **Trang tìm kiếm & bộ lọc**: [http://localhost:3000/search.html](http://localhost:3000/search.html)
- **Bảng quản trị CMS**: [http://localhost:3000/admin.html](http://localhost:3000/admin.html)
