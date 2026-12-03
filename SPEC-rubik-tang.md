# Bé Học Rubik — Giải từng tầng — Đặc tả (Spec) v0.2

> Trạng thái: **ĐÃ CHỐT v0.2**. T-1 ✅ (bộ giải + test S1–S8, chạy đủ bằng `npm run test:rubik-full`), T-2 ✅ (bản 0.11.0: 10 nút, dải thẻ, 3 kiểu màn, T1 Tầng 1). T-4 ✅ (bản 0.12.0: T2 Tầng 2, T3 Tầng 3). T-3 (thử với bé) đang chờ góp ý.
> Phần mở rộng của [SPEC-rubik.md](SPEC-rubik.md) (v0.3, R1–R5 đã xong ở bản 0.9.0). Mọi nguyên tắc chung (bạn Cú, giọng đọc, không có "thua", gợi ý tăng dần, chạm loạn, offline, khối CSS 3D kiểu C) giữ nguyên.

---

## 0. Lịch sử thay đổi

### v0.2 (theo review v0.1 — thuật toán đã chạy thử trên mô hình khối của app)
Trước khi sửa spec, mình **chạy thử cả 7 bước bằng máy** trên mô hình khối thật của app (`rubik-model.js`): 500 khối xáo ngẫu nhiên (25 nước ngẫu nhiên trong 12 nước), mỗi khối giải lần lượt từng bước đúng như cách app sẽ hướng dẫn bé. Kết quả: **500/500 khối giải xong**, không bước nào phá phần đã làm. Số liệu ở mục 2.3.

| # | Thay đổi | Lý do |
|---|---|---|
| 1 | **Bước 6 đổi công thức** sang "Bài đổi góc" = T-perm `R U R' U' R' F R2 U' R' U' R U R' F'` | Review đúng ở P0.5 và hơn thế: chạy thử cho thấy công thức cũ `U R U' L' U R' U' L` **làm xoay lệch góc → phá mặt vàng** (đứng sau bước 5 là sai). T-perm giữ nguyên mặt vàng, chỉ dùng nút Phải, Trên, Trước |
| 2 | **Bước 7 đổi công thức** sang "Bài đổi cạnh" = U-perm `R U' R U R U R U' R' U' R2` | Review đúng ở P0.1: "Sune + Sune ngược" chưa có cơ sở. U-perm đổi vòng 3 cạnh, chạy thử luôn giải xong trong ≤ 2 lần |
| 3 | **Bước 1 đổi cách làm thành "Bông hoa"**: đưa 4 cạnh trắng lên quanh nhuỵ vàng (mặt trên), rồi đưa từng cánh xuống bằng "Trước xuôi" 2 lần. **Cả 7 bước cầm vàng trên, trắng dưới**, không cần lật khối giữa chừng | Bé nhìn thấy mặt trên, còn mặt dưới thì không. Cách "bông hoa" là cách dạy trẻ phổ biến. Review P0.6: mỗi cánh hoa chạy thử cần ≤ 5 nước; bài tập cho bé chỉ chọn cánh cần ≤ 3 nước (máy kiểm tra) |
| 4 | Thêm **bảng thuật toán từng bước** (mục 2.2): đầu vào → cách đặt khối → công thức → lặp tối đa → đầu ra → trường hợp đặc biệt | Review P0.2–P0.5 |
| 5 | **App tự tính cách đặt khối** (xoay tầng trên mấy lần, quay cả khối mấy lần) bằng tìm kiếm trên mô hình, rồi đưa thành **thẻ mũi tên** cho bé bấm. Bé không phải tự nhận dạng tình huống | Bé 5–6 tuổi chưa nhận dạng được các dạng "chấm / chữ L / đường thẳng" |
| 6 | **Tạo bài tập** bằng cách xáo ngẫu nhiên rồi cho máy giải tới **ngay trước** bước cần học; mỗi bài có thông tin kèm theo (mục 5) và chỉ đưa cho bé khi đã kiểm tra đủ điều kiện | Review P1.3: "đảo công thức" không tự đảm bảo hợp lệ |
| 7 | Phân biệt rõ trạng thái khối / tư thế cầm / góc nhìn (mục 3.2); thứ tự xác định bước đang làm (mục 6.1); khoá nút khi khối tự quay lại; 3 mức gợi ý; lưu dở đủ thông tin; thử với bé ở nhiều bước | Review P1, P2 |
| 8 | Ghi công thức theo dạng chuẩn có `U2`, `R2` (= bấm 2 lần) | Review P2 |

**Góp ý chưa làm theo (và lý do):**
- *Mô hình 3 tầng dữ liệu `cubeState / cubeOrientation / cameraOrientation`:* app gộp "trạng thái + tư thế cầm" vào **một** mảng 54 ô theo toạ độ (quay cả khối = quay cả 54 ô), góc nhìn vẫn giữ riêng. Mọi hàm kiểm tra đọc màu ô giữa nên **không phụ thuộc tư thế cầm** (test S3). Cách này ít chỗ sai hơn ba biến tách rời.
- *Bé tự chọn mức hỗ trợ:* giữ một lối đi cố định (xem → làm theo thẻ → tự làm), trong "tự làm" có thang gợi ý 3 bậc qua nút 💡. Bé không cần chọn mức.

---

## 1. Ý tưởng

Bé học **giải khối Rubik 3x3 theo từng tầng** (phương pháp cho người mới): làm xong **tầng 1** (mặt trắng, ở dưới), rồi **tầng 2** (tầng giữa), rồi **tầng 3** (mặt vàng, ở trên). Mỗi tầng chia thành các **bước nhỏ**, mỗi bước một mục tiêu và nhiều nhất một **"bài hát xoay"** (công thức).

Khối trên màn hình **biết bé làm đúng hay chưa**: app tự kiểm tra mục tiêu từng bước, tự tạo bài tập vừa sức, và **tự tính sẵn chuỗi nút cần bấm** (gồm cả cách đặt khối) để hiện thành thẻ mũi tên.

**Nói thật về độ tuổi:**

| Phần | Bé 5–6 tuổi | Ghi chú |
|---|---|---|
| Bước 1 (bông hoa) | ⚠️ Khó nhất về tư duy vì không có công thức | Mỗi bài chỉ đưa **một** cánh hoa lên, cần 1–3 nước, có gợi ý |
| Các bước có công thức (2–7) | ✅ Làm được nếu chỉ cần **bấm theo thẻ mũi tên** | App không bắt thuộc công thức |
| Giải trọn cả khối | ⚠️ 15–30 phút, quá sức tập trung của bé 5 tuổi | Thử thách cuối, không bắt buộc, nghỉ giữa chừng được |

**Thông điệp:** "Mỗi ngày một bước nhỏ — bé tự giải được khối Rubik cùng bạn Cú."

---

## 2. Thuật toán

### 2.1. Tư thế và ký hiệu
- **Cả 7 bước cầm khối: vàng ở trên, trắng ở dưới.** Mặt trước lúc bắt đầu là xanh lá (bảng màu chuẩn như SPEC-rubik 3.1, lật ngược lên). Đầu bài, nếu ô giữa vàng chưa ở trên, **Cú tự lật khối** cho vàng lên trên (có hoạt ảnh, dùng `x` / `z`); bé không cần nút lật.
- Ký hiệu chuẩn WCA (Singmaster), **trùng đúng quy ước đã dùng ở R1–R5** (đã có test M9: sau `U` hàng trên mặt trước mang màu mặt phải; sau `R` cột phải mặt trên mang màu mặt trước). Bảng nút cho bé ở mục 3.1.
- `U2`, `R2`, `F2` = bấm nút đó **2 lần** cùng chiều. Công thức đếm theo số lần bấm.
- "Quay cả khối" `y` = cả khối quay như tầng trên quay sang trái; `y'` ngược lại (mục 3.2).

### 2.2. Bảng từng bước

Cột "Cách đặt khối" là việc **app tự tính** (tìm kiếm trên mô hình, mục 5.2) rồi đưa vào thẻ mũi tên trước công thức. Cột "Quy tắc cho người lớn" để bố mẹ đọc ở Góc bố mẹ.

| Bước | Mục tiêu (hàm kiểm tra) | Đầu vào | Cách đặt khối (app tính) | Công thức | Lặp tối đa | Quy tắc cho người lớn |
|---|---|---|---|---|---|---|
| 1a. **Bông hoa** | `daisy`: 4 cạnh quanh ô giữa vàng (mặt trên) có màu trắng hướng lên | Bất kỳ | Không có công thức: app tìm nước ngắn nhất đưa **thêm một** cánh trắng lên mà không làm rơi cánh đã có | Các nút đơn (Trên, Phải, Trái, Trước, quay cả khối) | ≤ 5 nước mỗi cánh (đo được); bài tập cho bé ≤ 3 | Đưa cạnh trắng lên quanh nhuỵ vàng; trước khi đưa, xoay tầng trên để chỗ đó còn trống |
| 1b. **Dấu cộng trắng** | `cross`: 4 cạnh tầng dưới đúng chỗ, đúng màu | `daisy` xong | Quay cả khối cho một cánh ra trước; xoay tầng trên cho màu bên của cánh trùng ô giữa mặt trước | `F2` (Trước xuôi 2 lần) | 1 lần mỗi cánh, 4 cánh | Khớp màu cánh với ô giữa, rồi lật cánh xuống |
| 2. **Góc trắng** | `layer1`: cả tầng 1 xong | `cross` xong | Quay cả khối cho ô đích ra góc trước-phải-dưới; xoay tầng trên cho góc trắng nằm ngay trên ô đích | `R U R' U'` ("Phải – Trên") | Lặp 1–5 lần cho mỗi góc; **≤ 2 lượt đặt** (đo được) | Góc trắng nằm sai ở tầng dưới: làm "Phải – Trên" 1 lần tại đó để đẩy nó lên, rồi làm như thường |
| 3. **Cạnh tầng giữa** | `layer2`: tầng 1 + tầng 2 xong | `layer1` xong | Chọn cạnh trên tầng 3 **không có màu vàng**; xoay tầng trên cho màu mặt trước của cạnh trùng ô giữa mặt trước | `U R U' R' U' F' U F` ("Cạnh sang phải") nếu màu trên của cạnh trùng ô giữa mặt phải; `U' L' U L U F U' F'` ("Cạnh sang trái") nếu trùng mặt trái | ≤ 2 lượt đặt mỗi cạnh (đo được) | Cạnh nằm sai ở tầng giữa: làm "Cạnh sang phải" tại đó để đẩy nó lên |
| 4. **Dấu cộng vàng** | `ycross`: + 4 cạnh tầng trên vàng hướng lên | `layer2` xong | Xoay tầng trên: dạng chữ L → hai cánh ở sau và trái; dạng đường thẳng → nằm ngang | `F R U R' U' F'` ("Bài Trước") | ≤ 3 lần (chấm → chữ L → thẳng → dấu cộng) | Chấm: làm 1 lần. Chữ L: đặt sau-trái. Thẳng: đặt ngang |
| 5. **Mặt vàng** | `yface`: + cả mặt trên vàng | `ycross` xong | Xoay tầng trên: 1 góc vàng → góc đó ở trước-trái; 0 góc → góc trước-trái có ô vàng quay sang trái; 2 góc → góc trước-trái có ô vàng quay ra trước | `R U R' U R U2 R'` ("Bài Mặt Trời") | ≤ 3 lần | Làm đến khi cả mặt vàng |
| 6. **Đổi chỗ góc vàng** | `ycorners`: + 4 góc tầng trên đúng chỗ (bộ 3 màu khớp 3 ô giữa) | `yface` xong | Quay cả khối / xoay tầng trên: hai góc cùng màu ở một bên ("đèn pha") → đặt bên trái; không có đèn pha → làm 1 lần ở đâu cũng được rồi đặt lại | `R U R' U' R' F R2 U' R' U' R U R' F'` ("Bài đổi góc", T-perm, 15 lần bấm) | ≤ 2 lần | Tìm đèn pha, đặt bên trái rồi làm bài |
| 7. **Đổi chỗ cạnh vàng** | `solved`: cả khối về như cũ | `ycorners` xong | Quay cả khối: một mặt bên đã đúng cả hàng trên → đặt ra **sau**; không có → làm 1 lần rồi đặt lại; cuối cùng xoay tầng trên cho khớp | `R U' R U R U R U' R' U' R2` ("Bài đổi cạnh", U-perm, 12 lần bấm) | ≤ 2 lần + xoay tầng trên | Hàng đúng ra sau rồi làm bài; chưa xong thì làm lần nữa |

Không bước nào cần xoay mặt dưới, mặt sau hay tầng giữa → bé chỉ cần **8 nút xoay tầng + 2 nút quay cả khối**.

### 2.3. Kết quả chạy thử (mốc T-0)
| Mục | Kết quả trên 500 khối ngẫu nhiên |
|---|---|
| Giải xong cả khối | **500 / 500** |
| Bước nào phá phần đã xong | Không có (máy kiểm tra sau mỗi bước) |
| Bông hoa: nước tối đa cho một cánh | 5 |
| Góc trắng / cạnh giữa: lượt đặt tối đa mỗi viên | 2 / 2 |
| Dấu cộng vàng / mặt vàng / đổi góc / đổi cạnh: số lần làm công thức tối đa | 3 / 3 / 2 / 2 |
| Thời gian máy tính một khối (cả 7 bước) | ~0,23 giây |

Đã chuyển vào `app/js/rubik/rubik-solver.js` (mốc T-1). `npm test` chạy bản rút gọn; `npm run test:rubik-full` chạy đủ S1 2.000 bài / bước và S2 500 khối — đạt 15/15.

---

## 3. Mở rộng khối trên màn hình

### 3.1. Nút xoay (10 nút)
| Tên bé nghe | Mã | Vị trí nút |
|---|---|---|
| Trên sang trái / sang phải | `U` / `U'` | Hai bên tầng trên (như R5) |
| Phải lên / Phải xuống | `R` / `R'` | Bên phải mặt phải (như R5) |
| Trái lên / Trái xuống | `L'` / `L` | Bên trái, cạnh cột trái mặt trước |
| Trước xuôi / Trước ngược | `F` / `F'` | Dưới mặt trước, mũi tên cong ↻ ↺ |
| Quay cả khối sang trái / phải | `y` / `y'` | Dưới khối, nút rộng có hình cả khối |

- "Trái lên" = cột trái mặt trước chạy **lên** (ký hiệu chuẩn `L'`), để "lên / xuống" giống bên phải. Mỗi nút một màu riêng, thẻ mũi tên cùng màu.
- Mỗi nút ≥ 64px. Màn nào chỉ cần ít nút thì **chỉ hiện nút cần dùng** (ví dụ bước 2: Trên, Phải, quay cả khối).
- Test: mỗi nút làm đúng nước ở bảng (so với mô hình), nút + nút ngược = về như cũ.

### 3.2. Ba khái niệm, hai chỗ lưu
| Khái niệm | Lưu ở đâu | Đổi khi nào |
|---|---|---|
| **Trạng thái khối + tư thế cầm** | Một mảng 54 ô theo toạ độ (như R1–R5). Mặt nào đang ở trên thì là "trên" | Xoay tầng (đổi viên) · quay cả khối `y` (đổi tư thế: quay cả 54 ô, ô giữa đổi chỗ theo) |
| **Góc nhìn** (camera) | Riêng (như SPEC-rubik 3.2) | Ở phần giải: **không cho bé xoay góc nhìn**, luôn nhìn chéo thấy trên, trước, phải. Muốn xem mặt khác thì quay cả khối |

- Các hàm kiểm tra mục tiêu đọc màu ô giữa để biết mặt nào trắng / vàng → kết quả **không phụ thuộc tư thế cầm** (S3).
- Quay cả khối có hoạt ảnh quay cả khối 0,45 giây rồi vẽ lại theo mô hình; khoá nút trong lúc quay.

### 3.3. Thẻ mũi tên
- Chuỗi app tính (đặt khối + công thức) hiện thành **dải thẻ mũi tên** cạnh khối. Phần "đặt khối" có viền nét đứt, phần công thức có tên bài ("Bài Mặt Trời"). `U2` hiện thành 2 thẻ.
- **Làm theo thẻ:** thẻ sắp tới sáng; bấm đúng thì thẻ có dấu ✓, thẻ sau sáng.
- **Bấm sai:** khối quay theo nút bé bấm, **khoá mọi nút**, Cú nói "Mình thử lại nhé, thẻ đang sáng là …", sau 0,6 giây khối tự quay ngược lại, rồi mở khoá. Bấm liên tục trong lúc khoá không tính là sai thêm. Sai lần 3 trở đi thì nút đúng trên khối nhấp nháy.
- Xong dải thẻ: app kiểm tra mục tiêu. Đạt → khen. Chưa đạt (ví dụ cần làm công thức thêm lần nữa) → app tính dải thẻ mới, Cú nói "Mình hát lại bài này nhé!".

---

## 4. Cấu trúc bài học

Trên tab 🧊 Rubik, sau R1–R5 có thêm: **T1 Tầng 1**, **T2 Tầng 2**, **T3 Tầng 3**, **🏆 Giải cả khối**. Không khoá; nếu chưa học R5, Cú nhắc nên học R5 trước.

Mỗi bước có 3 kiểu màn:

| Kiểu màn | Bé làm gì | Xong khi |
|---|---|---|
| 👀 **Xem Cú làm** | Hình nhỏ "trước → sau" của bước; Cú làm mẫu **chậm** (1 nước / 1,2 giây), tầng đang quay sáng, thẻ sáng theo, Cú đọc tên nước. Nút "Xem lại" | Xem hết một lần |
| 🤝 **Làm theo thẻ** | Bài tập đúng tình huống (mục 5); thẻ sắp tới sáng | Đạt mục tiêu bước, 2–3 bài khác nhau |
| 🌟 **Tự làm** | Dải thẻ vẫn hiện nhưng **không sáng**. Nút 💡 có 3 bậc: (1) thẻ tiếp theo sáng; (2) thẻ tiếp theo nhấp nháy + Cú đọc tên nước; (3) nút đúng trên khối nhấp nháy | Đạt mục tiêu 2 lần |

Bước 1a (bông hoa, không có công thức) thay "làm theo thẻ" bằng **"Đưa một cánh lên"**: mỗi bài chỉ thiếu một cánh, máy đã kiểm tra cần 1–3 nước; nút đúng nhấp nháy khi bé sai 2 lần hoặc bấm 💡.

| Thẻ bài | Gồm | Số màn |
|---|---|---|
| T1 Tầng 1 | 1a: xem + 4 bài đưa cánh lên (1 → 3 nước) · 1b: xem + làm theo · 2: xem + làm theo + tự làm | 10 |
| T2 Tầng 2 | 3: xem "cạnh sang phải" · xem "cạnh sang trái" · làm theo · tự làm | 4 |
| T3 Tầng 3 | 4, 5, 6, 7: mỗi bước xem + làm theo + tự làm | 12 |
| 🏆 Giải cả khối | Khối xáo hoàn toàn; app biết bé đang ở bước nào (mục 6.1) và hiện đúng loại hỗ trợ của bước đó; có thể nghỉ giữa chừng | 1 (dài) |

**Nghỉ và làm tiếp** (Giải cả khối và mọi màn đang dở): lưu khối (54 ô), bước đang làm, dải thẻ đang hiện và thẻ đã bấm tới đâu. Vào lại: hình nhỏ khối lúc nghỉ, Cú nói "Con đang làm tới bước … ", hai nút **Tiếp tục giải** / **Chơi lại từ đầu**. Thoát app không xoá bài dở.

---

## 5. Tạo bài tập và gợi ý

### 5.1. Tạo bài tập
1. Xáo khối ngẫu nhiên (25 nước trong 12 nước, cầm vàng trên).
2. Cho **máy giải** (theo đúng bảng 2.2) tới khi đạt tất cả mục tiêu **trước** bước cần học.
3. Nếu mục tiêu của bước cần học đã tình cờ đạt luôn → bỏ, xáo lại.
4. Tính sẵn lời giải của bước; với bài "đưa một cánh lên" chỉ giữ bài có lời giải 1–3 nước.
5. Lưu kèm thông tin:

```json
{ "step": 5, "goal": "yface", "previousGoals": ["daisy", "cross", "layer1", "layer2", "ycross"],
  "cube": "<54 ô>", "solution": ["U", "R U R' U R U2 R'"], "presses": 9, "seed": 12345 }
```

App chỉ đưa bài cho bé khi đã kiểm tra lại: mọi `previousGoals` đạt, `goal` chưa đạt, đi theo `solution` thì đạt `goal` mà không phá `previousGoals`.

### 5.2. Tính chuỗi nút (đặt khối + công thức)
Ở mỗi bước, app tìm theo chiều rộng trên các **"lượt"**: một lượt = (quay cả khối 0–3 lần) + (xoay tầng trên 0–3 lần) + (công thức của bước, lặp theo bảng 2.2). Lượt được chấp nhận nếu tăng tiến độ của bước (thêm một viên đúng, hoặc đạt mục tiêu) mà không phá mục tiêu trước. Độ sâu tối đa theo cột "Lặp tối đa" ở bảng 2.2 (đã đo).
- Bước 1a: tìm nước đơn (8 nút + quay cả khối) ngắn nhất để thêm một cánh, độ sâu ≤ 5.
- Gợi ý 💡 dùng chính chuỗi này.

---

## 6. Kỹ thuật

### 6.1. Mô hình (`rubik-model.js`) và bộ giải (`rubik-solver.js`, mới)
- `rubik-model.js` thêm quay cả khối `x x' y y' z z'`, nước `U2 R2 F2`, `applyAlg(cube, "R U R' U'")`, `invertAlg("…")` (đảo **cả chuỗi**: đảo thứ tự và đảo từng nước).
- `rubik-solver.js` (hàm thuần, không giao diện): các hàm kiểm tra mục tiêu `daisy, cross, layer1, layer2, ycross, yface, ycorners, solved`; `stepOf(cube)`; `nextTurn(cube)` (lượt tiếp theo của bước hiện tại, mục 5.2); `makeExercise(step, rand)` (mục 5.1).
- **`stepOf(cube)`** = mục tiêu **đầu tiên chưa đạt** theo thứ tự: daisy → cross → layer1 → layer2 → ycross → yface → ycorners → solved (đã xong hết = "hoàn thành"). Riêng `daisy` chỉ xét khi `cross` chưa đạt (sau 1b các cánh đã xuống dưới).

### 6.2. Giao diện
- `rubik-view.js`: thêm nút 10 nước (mục 3.1), hoạt ảnh quay cả khối, khoá nút khi đang quay / đang tự quay lại.
- `rubik-steps.js` (mới, điều khiển màn T1–T3 và Giải cả khối; **không chứa thuật toán**, chỉ gọi `rubik-solver.js`): 3 kiểu màn, dải thẻ, lưu dở.
- `rubik-content.js`: thêm bài, màn, câu thoại (MP3 như cũ).

### 6.3. Test bắt buộc
| # | Kiểm tra |
|---|---|
| S1 | Mỗi công thức làm đúng việc của nó trên **2.000** khối của bước đó (tạo theo 5.1): chuỗi app tính đạt mục tiêu, không phá mục tiêu trước, không vượt "lặp tối đa" ở bảng 2.2. Riêng bước 4–7 có thêm test từng dạng có tên (chấm / chữ L / thẳng; 0–1–2 góc vàng; có / không đèn pha; có / không hàng đúng) |
| S2 | **500** khối xáo ngẫu nhiên (25 nước trong cả 12 nước), cầm ở **cả 24 tư thế** ban đầu (quay cả khối ngẫu nhiên trước khi giải): giải lần lượt 7 bước theo đúng chuỗi app tính thì luôn xong; sau mỗi bước mọi mục tiêu trước vẫn đạt. Khối lỗi được ghi kèm `seed` để chạy lại |
| S3 | Hàm kiểm tra mục tiêu đúng trên khối mẫu (đúng / sai) và cho cùng kết quả sau khi quay cả khối quanh trục đứng |
| S4 | Mọi bài tập tạo ra đúng điều kiện ở 5.1 (2.000 bài mỗi bước) |
| S5 | Quay cả khối: 4 lần `y` = như cũ; `y` rồi `y'` = như cũ; ô giữa đổi chỗ đúng; `x`, `z` tương tự |
| S6 | Bài "đưa một cánh lên": lời giải 1–3 nước, không làm rơi cánh đã có |
| S7 | `applyAlg` / `invertAlg`: chuỗi rồi chuỗi đảo = như cũ (cả chuỗi có `U2`, `R2`, quay cả khối) |
| S8 | `stepOf` đúng thứ tự trên khối mẫu của từng bước, kể cả khối đã xong hết |

---

## 7. Tiêu chí nghiệm thu

| ID | Tiêu chí | Ưu tiên |
|---|---|---|
| TA01 | Có đủ thẻ T1, T2, T3, Giải cả khối trên tab Rubik; tiến độ từng màn được lưu | Must |
| TA02 | "Xem Cú làm": chạy chậm, tầng đang quay sáng, thẻ sáng theo, Cú đọc tên nước; xem lại được | Must |
| TA03 | "Làm theo thẻ": thẻ sắp tới sáng; bấm sai → khoá nút, Cú nhắc, khối tự quay lại; bấm loạn khi đang khoá không tính sai; sai 3 lần nút đúng nhấp nháy | Must |
| TA04 | App tự nhận ra đã đạt mục tiêu của bước, khen và chuyển tiếp; chưa đạt thì đưa dải thẻ mới | Must |
| TA05 | Mọi bài tập đúng điều kiện (S4); bài đưa cánh lên ≤ 3 nước (S6) | Must |
| TA06 | Test S1–S8 đạt | Must |
| TA07 | Nghỉ giữa chừng rồi vào lại: đúng khối, đúng bước, đúng thẻ đang tới; có "Tiếp tục giải" / "Chơi lại từ đầu" | Must |
| TA08 | 10 nút ≥ 64px, không che khối; thử trên iPad ngang **và** dọc, Android tablet, điện thoại (chơi được) | Must |
| TA09 | **Thử với bé** (quan sát, không bắt hoàn thành): bước 1a có hiểu "đưa cánh lên" không; bước 2 và 5 có tự làm theo thẻ được không; bước 3 có phân biệt cạnh sang phải / trái không (app chọn sẵn bài nào); bước 6–7 có hiểu khi nào quay cả khối không | Should |

---

## 8. Kế hoạch

| Mốc | Nội dung | Điều kiện qua mốc |
|---|---|---|
| T-0 | Chốt thuật toán ✅ (chạy thử 500/500, mục 2.3) + chốt spec này | Bạn duyệt |
| T-1 ✅ | `rubik-model.js` mở rộng + `rubik-solver.js` + test S1–S8 — **chưa làm giao diện** | S1–S8 đạt |
| T-2 ✅ | 10 nút + quay cả khối + dải thẻ mũi tên + 3 kiểu màn; T1 Tầng 1 | TA01–TA05, TA08 với T1 |
| T-3 | Cho bé thử T1, chỉnh theo quan sát | TA09 phần bước 1–2 |
| T-4 ✅ | T2 Tầng 2, T3 Tầng 3 | TA01–TA06 |
| T-5 | Giải cả khối + nghỉ / làm tiếp | TA07 |

---

## 9. Câu hỏi cần bạn quyết định

| # | Câu hỏi | Mình đề xuất |
|---|---|---|
| 1 | Giải **3x3** hay **2x2**? | **3x3** (bé đã quen ở R1–R5); review cũng đồng ý |
| 2 | Bé có phải thuộc công thức không? | **Không**, luôn có thẻ mũi tên |
| 3 | Khoá T1 đến khi học xong R5? | **Không khoá**, Cú nhắc |
| 4 | Chế độ "làm cùng khối thật"? | **Để sau** |
| 5 | Tên bài cho bé: "Phải – Trên", "Cạnh sang phải / trái", "Bài Trước", "Bài Mặt Trời", "Bài đổi góc", "Bài đổi cạnh"; bước 1 là "Bông hoa" (nhuỵ vàng, cánh trắng) | Giữ như vậy; bạn muốn đổi tên nào thì báo |
