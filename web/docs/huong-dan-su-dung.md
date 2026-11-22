# Hướng dẫn sử dụng Cổng dữ liệu LGSP xã / phường

**Địa chỉ:** https://csdlapi.dxvtech.vn
**Dành cho:** cán bộ xã/phường (tài khoản xã) và quản trị hệ thống.
**Phiên bản tài liệu:** 22/11/2026 (cập nhật)

> **Cách thêm hình:** mỗi chỗ có ký hiệu 📷 là một hình cần chụp. Chụp màn hình rồi lưu đúng **tên file** ghi bên cạnh
> vào thư mục `docs/images/` (cùng thư mục với tài liệu này). Hình sẽ tự hiện đúng chỗ. Danh sách đầy đủ ở **Phụ lục A**.

---

## Mục lục

1. [Giới thiệu](#1-giới-thiệu)
2. [Đăng nhập và đăng xuất](#2-đăng-nhập-và-đăng-xuất)
3. [Bố cục màn hình](#3-bố-cục-màn-hình)
4. [Tổng quan (Dashboard tổng hợp)](#4-tổng-quan-dashboard-tổng-hợp)
5. [Chuyên ngành (Dashboard chuyên ngành)](#5-chuyên-ngành-dashboard-chuyên-ngành)
6. [Tra cứu & xuất số liệu](#6-tra-cứu--xuất-số-liệu)
7. [Truy vấn trực tiếp](#7-truy-vấn-trực-tiếp)
8. [Tự động & hạn mức](#8-tự-động--hạn-mức)
9. [Lịch sử](#9-lịch-sử)
10. [Cấu hình](#10-cấu-hình)
11. [Tài khoản xã/phường (chỉ quản trị)](#11-tài-khoản-xãphường-chỉ-quản-trị)
12. [Đổi mật khẩu (chỉ quản trị)](#12-đổi-mật-khẩu-chỉ-quản-trị)
13. [Câu hỏi thường gặp và xử lý sự cố](#13-câu-hỏi-thường-gặp-và-xử-lý-sự-cố)
14. [Phụ lục](#phụ-lục)

---

## 1. Giới thiệu

Cổng dữ liệu tự động lấy dữ liệu của xã/phường từ **Trục tích hợp LGSP thành phố Đà Nẵng**, lưu lại, rồi hiển thị
thành số liệu, biểu đồ và cho phép tra cứu, xuất file. Cán bộ không cần gọi API hay dùng Postman.

Hệ thống đáp ứng 5 nhóm chức năng:

| Nhóm chức năng | Ở đâu trên web |
|---|---|
| Xây dựng tiện ích và chức năng quản trị | Cấu hình, Tài khoản xã/phường, Tự động & hạn mức, sao lưu |
| Tích hợp API dữ liệu | Tự động lấy dữ liệu mỗi giờ từ QLVBDH, VPUB, CSDL Phường xã... |
| Dashboard tổng hợp | Trang **Tổng quan** |
| Dashboard chuyên ngành | Trang **Chuyên ngành** |
| Lọc, tra cứu, xuất số liệu | Trang **Tra cứu & xuất số liệu** |

**Nguồn dữ liệu đang dùng:**

- **Quản lý văn bản điều hành (QLVBDH):** văn bản đến, văn bản đi, lịch công tác, danh sách đơn vị.
- **Điều hành Văn phòng UBND (VPUB):** danh sách việc của đơn vị.
- **CSDL Phường xã:** khoảng 30 danh mục (bảo trợ xã hội, lao động, người có công, đoàn hội, tôn giáo, cơ sở kinh doanh...).

**Quy định kết nối** (Công văn 7779/SKHCN-CNTT): mỗi xã tối đa **50 lượt gọi trong 60 phút**. Hệ thống tự tuân theo,
người dùng không cần tự tính.

---

## 2. Đăng nhập và đăng xuất

1. Mở trình duyệt (Chrome, Edge, Cốc Cốc...), vào **https://csdlapi.dxvtech.vn**.
2. Nhập **Tên đăng nhập** và **Mật khẩu** do quản trị cấp, bấm **Đăng nhập**.

📷 **Hình 1 – Màn hình đăng nhập** · file `01-dang-nhap.png`

![Hình 1. Màn hình đăng nhập](images/01-dang-nhap.png)

- Nhập sai mật khẩu 8 lần liên tiếp thì máy tính đó bị khóa đăng nhập 15 phút.
- Phiên đăng nhập tự hết hạn sau 12 giờ.
- **Đăng xuất:** bấm **Đăng xuất** ở góc dưới bên trái.
- Quên mật khẩu: liên hệ quản trị để đặt mật khẩu mới. Tài khoản xã không tự đổi mật khẩu được.

---

## 3. Bố cục màn hình

📷 **Hình 2 – Bố cục chung (menu bên trái và vùng nội dung)** · file `02-bo-cuc.png`

![Hình 2. Bố cục màn hình](images/02-bo-cuc.png)

| Vùng | Nội dung |
|---|---|
| Góc trên bên trái | Tên xã/phường đang đăng nhập (tài khoản xã), hoặc "Dữ liệu LGSP" (quản trị) |
| **Phân tích** | Tổng quan · Chuyên ngành · Tra cứu & xuất số liệu |
| **Vận hành** | Truy vấn · Tự động & hạn mức · Lịch sử |
| **Quản trị** | Cấu hình · Tài khoản xã/phường (chỉ quản trị) |
| Góc dưới bên trái | Tên tài khoản, Đổi mật khẩu (quản trị), Đăng xuất |

- **Tài khoản xã** chỉ thấy dữ liệu của xã mình. **Quản trị** thấy mọi xã và có ô chọn xã ở đầu các trang.
- Cuộn trang bằng con lăn chuột hoặc thanh cuộn bên phải.
- Mở thẳng một trang bằng cách thêm vào cuối địa chỉ: `#sector` (Chuyên ngành), `#search` (Tra cứu), `#auto` (Tự động),
  `#history` (Lịch sử). Ví dụ: `https://csdlapi.dxvtech.vn/#search`.
- Trên điện thoại, menu chuyển thành thanh ngang chỉ có biểu tượng ở đầu trang.

---

## 4. Tổng quan (Dashboard tổng hợp)

Trang mở ra đầu tiên sau khi đăng nhập. Số liệu tự làm mới mỗi 2 phút; bấm **Tải lại** để làm mới ngay.

Thứ tự các biểu đồ: hàng đầu là Lượt gọi API 30 ngày và Biến động dữ liệu 30 ngày; tiếp theo Văn bản đến/đi theo tháng và Đồng bộ tự động; sau đó Bản ghi theo xã & ngành và Cơ cấu theo ngành; cuối cùng bảng Độ mới dữ liệu.

📷 **Hình 3 – Toàn cảnh trang Tổng quan** · file `03-tong-quan.png`

![Hình 3. Trang Tổng quan](images/03-tong-quan.png)

### 4.1. Sáu thẻ số liệu đầu trang

📷 **Hình 4 – Sáu thẻ số liệu** · file `04-the-so-lieu.png`

![Hình 4. Thẻ số liệu](images/04-the-so-lieu.png)

| Thẻ | Ý nghĩa |
|---|---|
| Tổng bản ghi trong kho | Tổng số bản ghi đang có của xã (mọi mục) |
| Mục có dữ liệu | Số mục đã có dữ liệu / tổng số mục, và số ngành có dữ liệu |
| Lượt gọi API hôm nay | Số lượt gọi LGSP **từ 07:00 sáng** đến giờ (ngày của LGSP tính từ 7h sáng đến 7h sáng hôm sau) |
| Tỷ lệ gọi thành công | Phần trăm lượt gọi thành công hôm nay |
| Đồng bộ tự động | Số xã đang bật lấy dữ liệu tự động |
| Biến động 30 ngày | Số bản ghi mới, thay đổi, không còn trong 30 ngày |

### 4.2. Lượt gọi API 30 ngày

📷 **Hình 5 – Biểu đồ Lượt gọi API 30 ngày** · file `05-luot-goi-30-ngay.png`

![Hình 5. Lượt gọi API 30 ngày](images/05-luot-goi-30-ngay.png)

- **Đường xanh lá – Truy vấn thành công:** số lần lấy dữ liệu thành công mỗi ngày (mỗi lần là một mục của một xã).
- **Đường đỏ – Lượt gọi lỗi:** số lượt gọi bị lỗi mỗi ngày.
- Con số trong ô nhỏ trên mỗi điểm là **số liệu thật của ngày đó**. Số ở trục dọc bên trái chỉ là thang đo.
- **Rê chuột** vào một ngày để xem chi tiết: tổng lượt gọi, lượt thành công, số lượt bị LGSP chặn, truy vấn lỗi, lượt do lịch tự động.
- Ngày cuối cùng (hôm nay) luôn thấp hơn vì ngày chưa kết thúc.

### 4.3. Cơ cấu theo ngành

📷 **Hình 6 – Biểu đồ Cơ cấu theo ngành** · file `06-co-cau-nganh.png`

![Hình 6. Cơ cấu theo ngành](images/06-co-cau-nganh.png)

Tỷ lệ số bản ghi của từng ngành. Mỗi ngành có một màu cố định, dùng thống nhất ở mọi trang. Bấm vào tên ngành ở chú thích để ẩn/hiện ngành đó.

### 4.4. Văn bản đến / đi theo tháng

📷 **Hình 7 – Biểu đồ Văn bản đến / đi theo tháng** · file `07-van-ban-theo-thang.png`

![Hình 7. Văn bản đến/đi theo tháng](images/07-van-ban-theo-thang.png)

Số văn bản đến (xanh ngọc) và văn bản đi (tím) theo từng tháng. Dữ liệu cũ được hệ thống lấy dần (xem mục 8.4),
nên các tháng xa có thể chưa đầy đủ trong những ngày đầu.

### 4.5. Đồng bộ tự động

📷 **Hình 8 – Khung Đồng bộ tự động** · file `08-dong-bo-tu-dong.png`

![Hình 8. Đồng bộ tự động](images/08-dong-bo-tu-dong.png)

- Chấm xanh: đang bật; chấm tím: đang chạy; chấm xám: đang tắt.
- Thanh ngang và số **x/50 lượt/60p**: số lượt đã dùng trong 60 phút gần nhất.

### 4.6. Bản ghi theo xã & ngành · Biến động dữ liệu 30 ngày

📷 **Hình 9 – Bản ghi theo xã & ngành và Biến động dữ liệu** · file `09-ban-ghi-bien-dong.png`

![Hình 9. Bản ghi theo xã & ngành, biến động dữ liệu](images/09-ban-ghi-bien-dong.png)

- **Bản ghi theo xã & ngành:** cột chồng màu, mỗi màu một ngành.
- **Biến động dữ liệu 30 ngày:** mỗi ngày có bao nhiêu bản ghi **mới** (xanh), **thay đổi** (vàng), **không còn** (đỏ) so với lần lấy trước.

### 4.7. Độ mới dữ liệu (xã × mục)

📷 **Hình 10 – Bảng Độ mới dữ liệu** · file `10-do-moi-du-lieu.png`

![Hình 10. Độ mới dữ liệu](images/10-do-moi-du-lieu.png)

Mỗi ô là một mục dữ liệu: số bản ghi và lần cập nhật gần nhất. Màu ô:
**xanh lá** dưới 6 giờ · **xanh nhạt** dưới 24 giờ · **vàng** dưới 7 ngày · **hồng** cũ hơn 7 ngày · **xám** chưa có dữ liệu.

---

## 5. Chuyên ngành (Dashboard chuyên ngành)

📷 **Hình 11 – Trang Chuyên ngành** · file `11-chuyen-nganh.png`

![Hình 11. Trang Chuyên ngành](images/11-chuyen-nganh.png)

1. Bấm một **nút ngành** ở đầu trang (số bên cạnh là tổng bản ghi của ngành). Có 8 ngành:
   Văn phòng – Điều hành · Lao động – Xã hội · Đoàn thể – Tổ dân phố · Văn hóa – Giáo dục ·
   Kinh tế – Nông nghiệp · Y tế · Trật tự – Dân cư · Quân sự địa phương.
2. **Thẻ số liệu:** mỗi mục của ngành một thẻ (số bản ghi, số xã có dữ liệu); thẻ trắng "Chưa có dữ liệu" liệt kê các mục chưa lấy được.
3. **Biểu đồ số bản ghi theo mục và xã.**
4. **Biểu đồ phân bố** tự sinh theo thuộc tính của dữ liệu, ví dụ: giới tính, dân tộc, thôn/tổ, đối tượng, trạng thái, tôn giáo.
   - Ít giá trị (≤ 6): biểu đồ vành khuyên.
   - Nhiều giá trị: biểu đồ cột ngang, 10 giá trị nhiều nhất và nhóm "Khác".

📷 **Hình 12 – Biểu đồ phân bố theo thuộc tính (ví dụ BTXH theo giới tính, thôn/tổ)** · file `12-phan-bo-thuoc-tinh.png`

![Hình 12. Biểu đồ phân bố](images/12-phan-bo-thuoc-tinh.png)

---

## 6. Tra cứu & xuất số liệu

📷 **Hình 13 – Trang Tra cứu với bộ lọc** · file `13-tra-cuu.png`

![Hình 13. Trang Tra cứu](images/13-tra-cuu.png)

### 6.1. Tìm kiếm

1. Gõ **Từ khóa**: không cần gõ dấu, có thể nhiều từ. Ví dụ `nguyen van a`, `trung phuoc`, `karaoke`.
   Kết quả là các bản ghi chứa **tất cả** các từ.
2. Lọc thêm (không bắt buộc): **Ngành**, **Mục dữ liệu**, **Từ ngày – Đến ngày**. Quản trị chọn thêm **Xã/phường**.
3. Bấm **Lọc**. Bấm **Xóa lọc** để bỏ hết điều kiện.
4. Dùng **‹ Trước / Sau ›** để chuyển trang (50 bản ghi mỗi trang).

### 6.2. Xem chi tiết một bản ghi

Bấm vào một dòng để mở toàn bộ thông tin của bản ghi.

📷 **Hình 14 – Cửa sổ chi tiết bản ghi** · file `14-chi-tiet-ban-ghi.png`

![Hình 14. Chi tiết bản ghi](images/14-chi-tiet-ban-ghi.png)

### 6.3. Xuất số liệu

- **Xuất CSV:** xuất **toàn bộ** kết quả đang lọc (tối đa 50.000 dòng), mở được bằng Excel.
- **Excel:** tạo file .xlsx với 5.000 dòng đầu; cần nhiều hơn thì dùng CSV.

### 6.4. Bảo vệ thông tin cá nhân

Số **CCCD, điện thoại, số tài khoản, mã số thuế** luôn được che, chỉ hiện 3 số cuối (ví dụ `••••••••277`),
kể cả trong file xuất. Không chia sẻ file xuất cho người không có trách nhiệm.

---

## 7. Truy vấn trực tiếp

Dùng khi cần lấy dữ liệu **ngay lúc này** thay vì chờ lịch tự động. Thông thường **không cần dùng** trang này.

📷 **Hình 15 – Trang Truy vấn** · file `15-truy-van.png`

![Hình 15. Trang Truy vấn](images/15-truy-van.png)

1. **Bước 1 – Danh mục truy vấn:** tích các mục cần lấy (có ô tìm mục). Nhãn `07–18h` / `18–07h` / `cả ngày` là khung giờ được phép gọi.
2. **Bước 2 – Xã/phường:** tài khoản xã chỉ có xã mình.
3. **Bước 3 – Khoảng thời gian:** chỉ áp dụng cho mục theo ngày (văn bản, lịch, việc VPUB). Có nút nhanh: Hôm nay, 7 ngày, 30 ngày...
4. **Bước 4 – Tùy chọn:** lưu file, xuất Excel, chạy lặp...
5. Bấm **Truy vấn**. Bảng bên phải hiện trạng thái từng mục: Thành công / Lỗi / Bỏ qua, số bản ghi, thời gian.
   Bấm **Xem** để mở dữ liệu, **CSV** để tải về.

⚠️ Truy vấn tay **dùng chung 50 lượt/giờ** với lịch tự động. Mục ngoài khung giờ hoặc khi đã hết lượt sẽ bị bỏ qua và ghi rõ giờ chạy lại được.

---

## 8. Tự động & hạn mức

Trang quan trọng nhất để hệ thống tự lấy dữ liệu đúng giờ.

📷 **Hình 16 – Trang Tự động & hạn mức** · file `16-tu-dong.png`

![Hình 16. Trang Tự động & hạn mức](images/16-tu-dong.png)

### 8.1. Thẻ số liệu

Lượt gọi hôm nay / 7 ngày / 30 ngày, truy vấn thành công và lỗi hôm nay, số lượt trong **60 phút qua** (tối đa 50).

### 8.2. Bật đồng bộ tự động

📷 **Hình 17 – Khung Đồng bộ tự động (bật, cách chạy, lấy dữ liệu cũ)** · file `17-cai-dat-tu-dong.png`

![Hình 17. Cài đặt đồng bộ tự động](images/17-cai-dat-tu-dong.png)

1. (Quản trị) chọn xã ở ô cạnh tiêu đề **Đồng bộ tự động**.
2. Tích **Bật tự động đồng bộ mỗi ngày cho xã này**.
3. **Cách chạy:**
   - **Liên tục mỗi giờ** (khuyên dùng): mỗi giờ dùng hết số lượt được phép, suốt 24 giờ.
   - **Theo các mốc giờ:** chỉ chạy vào các giờ nhập ở ô "Các mốc giờ" (ví dụ `08:00, 14:00, 19:00, 23:00`).
4. **Lấy dữ liệu bao nhiêu ngày gần nhất:** khoảng ngày cho văn bản/lịch mới (mặc định 7).
5. **Lấy dữ liệu cũ từ ngày:** hệ thống tự lùi dần để lấy hết dữ liệu cũ đến ngày này (xem 8.4). Để trống nếu không cần.
6. **Làm mới danh sách mỗi (giờ):** các danh sách CSDL Phường xã chỉ lấy lại sau số giờ này (mặc định 6).
7. Ở **Mục đồng bộ**, tích các mục cần lấy.
8. Bấm **Lưu**.

Nút **Chạy liên tục mỗi giờ** tự chọn các mục đã từng chạy thành công và bật chế độ mỗi giờ.
Nút **Chạy ngay 1 lượt** chạy ngay một lượt với các mục đã lưu.

### 8.3. Các ô giờ trong ngày

Dải ô `00:00 · 33 mục` ... cho biết mỗi giờ có bao nhiêu mục được phép chạy.
Ô **xanh**: đã chạy · ô **tím**: đang chạy · ô **gạch ngang**: đã qua mà không chạy · ô **xám**: chưa tới.

### 8.4. Lấy dữ liệu cũ

📷 **Hình 18 – Tiến độ lấy dữ liệu cũ** · file `18-tien-do-du-lieu-cu.png`

![Hình 18. Tiến độ lấy dữ liệu cũ](images/18-tien-do-du-lieu-cu.png)

Mỗi mục theo ngày có một thanh tiến độ: "đã lấy đến dd/mm/yyyy · x%" hoặc **Đã xong**.
Hệ thống ưu tiên dữ liệu mới, rồi dùng lượt còn dư để lấy dữ liệu cũ.

> **Lưu ý:** LGSP còn giới hạn riêng **QLVBDH (văn bản, lịch) khoảng 35–40 lượt mỗi ngày** cho mỗi xã.
> Vì vậy lấy hết văn bản cũ có thể mất vài tuần. Lịch công tác chỉ được gọi từ 07:00 đến 18:00.

### 8.5. Lượt gọi hôm nay và các lượt đồng bộ

📷 **Hình 19 – Bảng Lượt gọi hôm nay, biểu đồ theo ngày và theo xã** · file `19-luot-goi-hom-nay.png`

![Hình 19. Lượt gọi hôm nay](images/19-luot-goi-hom-nay.png)

- **Lượt gọi hôm nay:** theo từng hệ thống (QLVBDH, VPUB, CSDL PX): đã gọi, lỗi, hạn mức ngày dò được, trạng thái.
  "Bị LGSP chặn đến ..." nghĩa là đã hết hạn mức ngày; hệ thống tự chờ đến 07:00 sáng hôm sau.
- **Biểu đồ lượt gọi theo ngày** (giống mục 4.2) và **biểu đồ tỷ lệ theo xã**.
- **Các lượt đồng bộ:** mỗi giờ một dòng; bấm "… tác vụ" để xem từng mục chạy ra sao.
- **Theo ngày (30 ngày) / Theo xã (30 ngày):** bảng tổng hợp, có nút **Excel**.

📷 **Hình 20 – Bảng Các lượt đồng bộ (mở chi tiết tác vụ)** · file `20-cac-luot-dong-bo.png`

![Hình 20. Các lượt đồng bộ](images/20-cac-luot-dong-bo.png)

---

## 9. Lịch sử

📷 **Hình 21 – Trang Lịch sử** · file `21-lich-su.png`

![Hình 21. Trang Lịch sử](images/21-lich-su.png)

- Thẻ đầu trang: số lần chạy, thành công, lỗi, số bản ghi lấy về.
- Bảng: thời điểm, nguồn (Thủ công / Tự động / Chạy lặp), mục, kết quả, số bản ghi, lượt gọi, lỗi/cảnh báo.
- Ô **Lọc** theo xã, mục, nội dung lỗi; nút **Xuất Excel**.
- Mỗi xã giữ 200 dòng mới nhất; lần chạy tự động chỉ ghi lần đầu của mỗi mục trong giờ.

---

## 10. Cấu hình

📷 **Hình 22 – Trang Cấu hình (tài khoản xã)** · file `22-cau-hinh-xa.png`

![Hình 22. Cấu hình kết nối của xã](images/22-cau-hinh-xa.png)

**Tài khoản xã** sửa được thông tin kết nối của xã mình: khóa LGSP (Consumer Key/Secret), organId/organKey,
email Lịch công tác, tài khoản Góp ý, VPUB, CSDL Phường xã. Bấm **Thử lấy token** để kiểm tra khóa, rồi **Lưu cấu hình**.
Mật khẩu đã lưu hiện dạng `••••••`; để nguyên nếu không đổi.

**Quản trị** có thêm:

- **Kho dữ liệu & sao lưu:** số bản ghi, dung lượng kho, danh sách bản sao lưu; nút **Sao lưu ngay**.
  Hệ thống tự sao lưu lúc 02:30 mỗi ngày, giữ 14 ngày.
- **Cấu hình chung:** địa chỉ callback, số bản ghi mỗi trang, thời gian chờ job...
- **Quy định kết nối Trục LGSP:** số lượt tối đa mỗi giờ và khung giờ của từng mục.
  Chỉ nâng số lượt hoặc chọn "Cả ngày" khi đã có văn bản chấp thuận của Sở KH&CN.
- **Thêm xã**, xóa xã.

📷 **Hình 23 – Trang Cấu hình (quản trị): kho dữ liệu, sao lưu, quy định kết nối** · file `23-cau-hinh-quan-tri.png`

![Hình 23. Cấu hình của quản trị](images/23-cau-hinh-quan-tri.png)

---

## 11. Tài khoản xã/phường (chỉ quản trị)

📷 **Hình 24 – Trang Tài khoản xã/phường** · file `24-tai-khoan.png`

![Hình 24. Tài khoản xã/phường](images/24-tai-khoan.png)

- **Tạo tài khoản:** nhập tên đăng nhập (chữ thường không dấu), mật khẩu (ít nhất 8 ký tự; để trống thì web tự tạo và
  **chỉ hiện một lần**), chọn xã, bấm **Tạo tài khoản**.
- **Danh sách tài khoản:** đổi ô xã để chuyển quyền; **Đặt mật khẩu**, **Khóa / Mở khóa**, **Xóa**.
  Khóa, đặt lại mật khẩu, chuyển xã hoặc xóa thì tài khoản đó bị đăng xuất ngay.

---

## 12. Đổi mật khẩu (chỉ quản trị)

Bấm **Đổi mật khẩu** ở góc dưới bên trái, nhập mật khẩu hiện tại và mật khẩu mới (ít nhất 8 ký tự) hai lần, bấm **Lưu mật khẩu**.
Các phiên quản trị khác sẽ bị đăng xuất.

📷 **Hình 25 – Hộp Đổi mật khẩu quản trị** · file `25-doi-mat-khau.png`

![Hình 25. Đổi mật khẩu](images/25-doi-mat-khau.png)

---

## 13. Câu hỏi thường gặp và xử lý sự cố

**Vì sao "Lượt gọi API hôm nay" ít hơn tôi tính?**
Ngày của LGSP bắt đầu lúc **07:00 sáng**, không phải 00:00. Ví dụ lúc 11:00 thì chỉ mới tính 4 giờ.
Mỗi giờ mỗi xã dùng khoảng 46–49/50 lượt; phần dư nhỏ không đủ cho tác vụ kế tiếp nên được để lại.

**Văn bản đến/đi không có dữ liệu mới, bảng báo "Bị LGSP chặn".**
Đã hết hạn mức ngày của QLVBDH (khoảng 35–40 lượt/ngày). Hệ thống tự chạy lại sau 07:00 sáng hôm sau.
Muốn nhanh hơn cần đề nghị Sở KH&CN nâng hạn mức. Không nên dùng Postman với cùng khóa vì LGSP tính chung.

**Một mục luôn báo lỗi 403 hoặc 404.**
- 403: xã chưa được cấp quyền dùng API đó (ví dụ Góp ý).
- 404: API chưa có dữ liệu cho xã (ví dụ Nhân hộ khẩu).
Bỏ tích mục đó ở **Tự động & hạn mức → Mục đồng bộ** và liên hệ Sở KH&CN nếu cần.

**Lịch công tác không có dữ liệu.**
Cần điền đúng email tài khoản Lịch công tác ở **Cấu hình**. Mục này chỉ chạy trong giờ hành chính 07:00–18:00.

**Mục CSDL Phường xã có 0 bản ghi.**
LGSP trả danh sách rỗng (xã chưa nhập dữ liệu lên CSDL Phường xã). Không phải lỗi của cổng.

**Trang tải chậm.**
Bấm **Tải lại** hoặc nhấn `Ctrl + F5`. Số liệu dashboard được tính sẵn và làm mới mỗi 1–5 phút.

**Không cuộn được trang.**
Thường do **tiện ích (extension) của Chrome** chèn mã khóa cuộn vào trang, ví dụ Urban VPN với tính năng "chống mã độc". Web đã tự chống lại việc này; nhấn `Ctrl + F5` để tải bản mới nhất. Nếu vẫn bị: vào `chrome://extensions`, tắt tiện ích đó (hoặc tắt tính năng chống mã độc của nó), rồi tải lại trang.

**Quên mật khẩu.**
Tài khoản xã: nhờ quản trị đặt lại (mục 11). Quản trị: liên hệ người vận hành máy chủ.

---

## Phụ lục

### Phụ lục A. Danh sách hình cần chụp

Lưu các hình vào thư mục `docs/images/` với đúng tên file dưới đây (định dạng PNG).

| Hình | Tên file | Nội dung cần chụp | Tài khoản dùng để chụp |
|---|---|---|---|
| 1 | `01-dang-nhap.png` | Màn hình đăng nhập | — |
| 2 | `02-bo-cuc.png` | Toàn màn hình sau khi đăng nhập, thấy rõ menu trái | Xã |
| 3 | `03-tong-quan.png` | Trang Tổng quan (phần đầu trang) | Xã |
| 4 | `04-the-so-lieu.png` | Riêng hàng 6 thẻ số liệu | Xã |
| 5 | `05-luot-goi-30-ngay.png` | Biểu đồ Lượt gọi API 30 ngày, đang rê chuột vào một ngày | Xã |
| 6 | `06-co-cau-nganh.png` | Biểu đồ Cơ cấu theo ngành | Xã |
| 7 | `07-van-ban-theo-thang.png` | Biểu đồ Văn bản đến/đi theo tháng | Xã |
| 8 | `08-dong-bo-tu-dong.png` | Khung Đồng bộ tự động | Xã |
| 9 | `09-ban-ghi-bien-dong.png` | Hai biểu đồ Bản ghi theo xã & ngành và Biến động 30 ngày | Xã |
| 10 | `10-do-moi-du-lieu.png` | Bảng Độ mới dữ liệu | Xã |
| 11 | `11-chuyen-nganh.png` | Trang Chuyên ngành, đang chọn Lao động – Xã hội | Xã |
| 12 | `12-phan-bo-thuoc-tinh.png` | Các biểu đồ phân bố (giới tính, thôn/tổ...) | Xã |
| 13 | `13-tra-cuu.png` | Trang Tra cứu đã gõ từ khóa và có kết quả | Xã |
| 14 | `14-chi-tiet-ban-ghi.png` | Cửa sổ chi tiết một bản ghi (thấy CCCD bị che) | Xã |
| 15 | `15-truy-van.png` | Trang Truy vấn | Xã |
| 16 | `16-tu-dong.png` | Trang Tự động & hạn mức (phần đầu) | Xã |
| 17 | `17-cai-dat-tu-dong.png` | Khung cài đặt: bật, cách chạy, lấy dữ liệu cũ, làm mới | Xã |
| 18 | `18-tien-do-du-lieu-cu.png` | Các thanh tiến độ lấy dữ liệu cũ | Xã |
| 19 | `19-luot-goi-hom-nay.png` | Bảng Lượt gọi hôm nay và biểu đồ theo ngày/xã | Xã |
| 20 | `20-cac-luot-dong-bo.png` | Bảng Các lượt đồng bộ, mở một dòng chi tiết | Xã |
| 21 | `21-lich-su.png` | Trang Lịch sử | Xã |
| 22 | `22-cau-hinh-xa.png` | Trang Cấu hình của tài khoản xã (che bớt khóa nếu cần) | Xã |
| 23 | `23-cau-hinh-quan-tri.png` | Trang Cấu hình của quản trị: kho dữ liệu & sao lưu | Quản trị |
| 24 | `24-tai-khoan.png` | Trang Tài khoản xã/phường | Quản trị |
| 25 | `25-doi-mat-khau.png` | Hộp Đổi mật khẩu quản trị | Quản trị |

> Khi chụp, không để lộ mật khẩu, khóa LGSP hoặc thông tin cá nhân (CCCD, số điện thoại) chưa được che.

### Phụ lục B. Các ngành và mục dữ liệu

| Ngành | Mục dữ liệu |
|---|---|
| Văn phòng – Điều hành | Văn bản đến, Văn bản đi, Lịch công tác, Danh sách đơn vị, Việc VPUB, Cuộc họp hội nghị |
| Lao động – Xã hội | Lao động, Đối tượng hưởng BTXH, Người có công, Vay vốn |
| Đoàn thể – Tổ dân phố | Đoàn viên / hội viên, Ban điều hành tổ dân phố |
| Văn hóa – Giáo dục | Tôn giáo, Karaoke, Massage, Thiết chế văn hóa, Câu lạc bộ, Văn hóa truyền thống, Nhóm trẻ |
| Kinh tế – Nông nghiệp | Cơ sở lưu trú, OCOP, Tiêm chủng động vật, Thuế sử dụng đất |
| Y tế | Khám chữa bệnh, Kinh doanh dược, Thẩm mỹ làm đẹp, An toàn thực phẩm |
| Trật tự – Dân cư | Nhân hộ khẩu, Số nhà, Vỉa hè, PCCC, Vi phạm hành chính |
| Quân sự địa phương | Đăng ký NVQS, Quân nhân dự bị, Dân quân tự vệ, Đăng ký tuổi 17 |

### Phụ lục C. Khung giờ kết nối (CV 7779/SKHCN-CNTT)

| Khung | Giờ | Dùng cho |
|---|---|---|
| Giờ hành chính (`07–18h`) | 07:00–18:00 | Dịch vụ ưu tiên: Lịch công tác, Việc VPUB |
| Ngoài giờ (`18–07h`) | 18:00–07:00 | Các hệ thống thống kê, báo cáo |
| Cả ngày (`cả ngày`) | 24 giờ | Chỉ khi đã có văn bản chấp thuận của Sở KH&CN |
