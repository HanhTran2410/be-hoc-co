# Bé Học Rubik — Giải từng tầng — Đặc tả (Spec) v0.1

> Trạng thái: **BẢN NHÁP chờ duyệt**. Chưa code cho đến khi chốt.
> Phần mở rộng của [SPEC-rubik.md](SPEC-rubik.md) (v0.3, R1–R5 đã xong ở bản 0.9.0). Mọi nguyên tắc chung (bạn Cú, giọng đọc, không có "thua", gợi ý tăng dần, chạm loạn, offline, khối CSS 3D kiểu C) giữ nguyên. File này thay cho ý "giải 2x2 với khối thật" ở mục 5 của SPEC-rubik.

---

## 1. Ý tưởng

Bé học **giải khối Rubik 3x3 theo từng tầng** (phương pháp cho người mới, còn gọi là "layer by layer"): làm xong **tầng 1** (mặt trắng), rồi **tầng 2** (tầng giữa), rồi **tầng 3** (mặt vàng). Mỗi tầng chia thành các **bước nhỏ**, mỗi bước chỉ có một mục tiêu và nhiều nhất một **"bài hát xoay"** (công thức) ngắn.

Khác với khối thật, **khối trên màn hình biết bé làm đúng hay chưa**: app tự kiểm tra mục tiêu của từng bước, tự tạo bài tập vừa sức, và gợi ý nước tiếp theo.

**Nói thật về độ tuổi:**

| Phần | Bé 5–6 tuổi | Ghi chú |
|---|---|---|
| Tầng 1 bước 1 (dấu cộng trắng) | ⚠️ Khó nhất về tư duy, vì không có công thức | Chia nhỏ: mỗi lần chỉ đưa **một** cạnh trắng về, tối đa 3 nước, có gợi ý |
| Các bước có công thức (bước 2–7) | ✅ Làm được nếu chỉ cần **bấm theo thẻ mũi tên** | Thuộc lòng công thức thường hợp từ 7–8 tuổi; app không bắt thuộc, luôn hiện thẻ |
| Giải trọn cả khối từ đầu | ⚠️ Mất 15–30 phút, quá sức tập trung của bé 5 tuổi | Mỗi màn chỉ **một bước** (2–3 phút); "giải trọn" chỉ là thử thách cuối, không bắt buộc |

**Thông điệp:** "Mỗi ngày một bước nhỏ — bé tự giải được khối Rubik cùng bạn Cú."

---

## 2. Bảy bước, ba tầng

Tư thế cầm khối khi giải: **mặt trắng ở dưới, mặt vàng ở trên** (từ bước 2 trở đi). Bước 1 làm với **mặt trắng ở trên** cho dễ nhìn, xong bước 1 Cú **lật khối** (trắng xuống dưới) cho bé xem.

| Tầng | Bước | Tên bé nghe | Mục tiêu (app tự kiểm tra) | Công thức ("bài hát xoay") |
|---|---|---|---|---|
| 1 | 1 | **Dấu cộng trắng** | 4 cạnh trắng nằm quanh ô giữa trắng, và màu bên kia của mỗi cạnh trùng ô giữa mặt bên | Không có — tìm đường, có gợi ý |
| 1 | 2 | **Góc trắng** | Cả mặt trắng xong, tầng 1 đúng màu cả 4 bên | 🎵 "Bài Phải – Trên": Phải lên · Trên sang trái · Phải xuống · Trên sang phải (lặp đến khi góc vào chỗ) |
| 2 | 3 | **Cạnh tầng giữa** | Tầng 1 và tầng 2 xong | 🎵 "Cạnh sang phải" (8 nước) và 🎵 "Cạnh sang trái" (8 nước, soi gương) |
| 3 | 4 | **Dấu cộng vàng** | Trên mặt vàng có hình dấu cộng vàng | 🎵 "Bài Trước": Trước xuôi · Phải lên · Trên sang trái · Phải xuống · Trên sang phải · Trước ngược |
| 3 | 5 | **Mặt vàng** | Cả mặt trên màu vàng | 🎵 "Bài Mặt Trời" (Sune, 7 nước) |
| 3 | 6 | **Đổi chỗ góc vàng** | 4 góc tầng 3 đúng chỗ (màu bên trùng 2 mặt kề) | 🎵 "Bài đổi góc" (8 nước) |
| 3 | 7 | **Đổi chỗ cạnh vàng** | Cả khối về như cũ 🎉 | 🎵 "Bài đổi cạnh" (dùng lại Bài Mặt Trời 2 lần, có quay khối giữa chừng) |

Công thức chính xác (ký hiệu chỉ trong code, bé không học):

| Bài | Chuỗi nước |
|---|---|
| Phải – Trên | `R U R' U'` |
| Cạnh sang phải | `U R U' R' U' F' U F` |
| Cạnh sang trái | `U' L' U L U F U' F'` |
| Bài Trước | `F R U R' U' F'` |
| Mặt Trời (Sune) | `R U R' U R U U R'` |
| Đổi góc | `U R U' L' U R' U' L` |
| Đổi cạnh | Sune, rồi xoay cả khối sao cho cạnh đúng ra phía sau, rồi "Sune ngược" `R U U R' U' R U' R'` — chuỗi cụ thể chốt ở mốc T-0 bằng test (mục 6.3) |

---

## 3. Mở rộng khối trên màn hình

### 3.1. Thêm nước xoay
Giai đoạn 1 (R5) chỉ có 4 nước `U U' R R'`. Phần giải cần **8 nước**:

| Tên bé nghe | Mã | Mũi tên đặt ở đâu |
|---|---|---|
| Trên sang trái / sang phải | `U` / `U'` | Hai bên tầng trên (như R5) |
| Phải lên / Phải xuống | `R` / `R'` | Bên phải mặt phải (như R5) |
| Trái lên / Trái xuống | `L'` / `L` | Bên trái, cạnh cột trái của mặt trước |
| Trước xuôi / Trước ngược | `F` / `F'` | Dưới mặt trước, mũi tên cong ↻ ↺ |

- "Trái lên" là cột trái mặt trước chạy lên trên (ký hiệu chuẩn là `L'`), để bé hiểu "lên / xuống" giống bên phải.
- Mỗi nút ≥ 64px. Màn nào chỉ cần ít nước thì **chỉ hiện các mũi tên cần dùng** (ví dụ bước 2 chỉ có Phải và Trên).
- Mô hình khối đã có sẵn đủ 12 nước (SPEC-rubik 6.1), chỉ cần thêm nút.

### 3.2. Xoay cả khối (cầm lại khối)
- Khi giải, đôi lúc phải **cầm lại khối** (quay cả khối cho mặt khác ra trước, hoặc lật trắng xuống dưới). Đây là **đổi tư thế khối**, khác với xoay hướng nhìn ở SPEC-rubik 3.2 vì nó đổi luôn mặt nào là "trên", "trước".
- Mô hình thêm 3 phép quay cả khối theo ký hiệu chuẩn: `x` (lật cả khối như mặt phải quay lên), `y` (quay cả khối như tầng trên quay sang trái), `z`. Quay cả khối = quay tất cả 54 ô; ô giữa cũng đổi chỗ (khác nước xoay tầng).
- Bé chỉ có **2 nút quay cả khối**: ⟲ ⟳ "Xoay cả khối" (quanh trục đứng, `y'` / `y`). Lật trắng xuống dưới do Cú làm (có hoạt ảnh).
- Tên "trên / trước / phải" khi giải luôn theo **tư thế hiện tại** của khối (mặt đang nằm trên là "trên").

### 3.3. Thẻ mũi tên ("bài hát xoay")
- Mỗi công thức hiện thành một **dải thẻ mũi tên** ở cạnh bàn (ví dụ 4 thẻ: ▲ ◀ ▼ ▶ cho Phải – Trên). Mỗi thẻ cùng màu và hình với nút mũi tên tương ứng trên khối.
- Thẻ **sắp tới** sáng lên; bé bấm đúng nút thì thẻ được đánh dấu ✓ và thẻ kế tiếp sáng.
- Bấm sai nút: khối vẫn quay (không chặn), Cú nhắc nhẹ "Thẻ đang sáng là ▲ nhé", rồi **tự quay ngược lại** nước sai sau 0,6 giây (bé không bị rối khối). Sai lần 3 thì nút đúng nhấp nháy.
- Xong một lượt công thức: Cú khen, kiểm tra mục tiêu; chưa xong thì "Mình hát lại bài này nhé!" và dải thẻ bắt đầu lại.

---

## 4. Cấu trúc bài học

Trên tab 🧊 Rubik, sau R1–R5 có thêm 3 thẻ: **T1 Tầng 1**, **T2 Tầng 2**, **T3 Tầng 3**, và thẻ thử thách **🏆 Giải cả khối**. Học xong R5 mới nên học T1 (không khoá, nhưng Cú nhắc như phần chơi với Cú).

Mỗi **bước** có 3 kiểu màn, theo thứ tự:

| Kiểu màn | Bé làm gì | Xong khi |
|---|---|---|
| 👀 **Xem Cú làm** | Cú giải thích mục tiêu (có hình nhỏ "trước → sau"), rồi làm mẫu công thức **chậm**: mỗi nước tầng đang quay sáng lên, thẻ mũi tên sáng theo, Cú đọc tên nước. Có nút "Xem lại" | Xem hết một lần |
| 🤝 **Làm theo thẻ** | Khối được tạo sẵn đúng tình huống của bước (mục 5). Dải thẻ mũi tên hiện, thẻ sắp tới sáng | Đạt mục tiêu của bước, 2–3 lần với các tình huống khác nhau |
| 🌟 **Tự làm** | Như làm theo thẻ nhưng thẻ **không sáng** từng bước (dải thẻ vẫn hiện để nhìn). Gợi ý khi bấm 💡 | Đạt mục tiêu 2 lần |

Bước 1 (dấu cộng trắng, không có công thức) thay "làm theo thẻ" bằng **"Đưa từng cạnh về nhà"**: mỗi màn chỉ một cạnh trắng lệch chỗ, cần 1–3 nước; mũi tên của lời giải ngắn nhất nhấp nháy khi bé sai 2 lần hoặc bấm 💡.

| Thẻ bài | Gồm | Số màn |
|---|---|---|
| T1 Tầng 1 | Bước 1 (xem + 4 màn đưa cạnh về nhà, 1 → 3 nước) · Bước 2 (xem + làm theo + tự làm) · Cú lật khối, khen "Xong tầng 1!" | 8 |
| T2 Tầng 2 | Bước 3: xem "cạnh sang phải" + làm theo · xem "cạnh sang trái" + làm theo · tự làm (Cú chọn tình huống, bé chọn bài nào) | 5 |
| T3 Tầng 3 | Bước 4, 5, 6, 7: mỗi bước xem + làm theo + tự làm | 12 |
| 🏆 Giải cả khối | Khối bị xáo hoàn toàn; bé tự giải lần lượt 7 bước, có thể nghỉ giữa chừng (lưu lại), gợi ý bằng 💡 | 1 (dài) |

**Lưu giữa chừng:** thoát màn thì lưu khối đang làm dở (như ván dở khi chơi với Cú); vào lại thì làm tiếp.

---

## 5. Tạo bài tập đúng tình huống

App phải tạo được khối "vừa đúng chỗ cần học": các bước trước đã xong, bước này chưa xong, và giải được bằng công thức của bước.

| Bước | Cách tạo (đi ngược từ khối đã giải) |
|---|---|
| 1 (mỗi cạnh) | Từ khối có dấu cộng trắng, làm rối **đúng một** cạnh trắng bằng 1–3 nước không làm hỏng các cạnh khác (kiểm tra bằng máy) |
| 2 | Từ khối đã giải tầng 1 (trắng dưới), áp dụng **ngược** "Phải – Trên" 1–5 lần ở các góc khác nhau (xen nước `U`, quay cả khối `y`) → góc trắng lên tầng 3 hoặc nằm sai hướng |
| 3 | Từ khối xong 2 tầng, áp dụng ngược "Cạnh sang phải / trái" ở 1–2 vị trí, xen `U` |
| 4–7 | Từ khối xong 2 tầng, áp dụng ngược công thức của chính bước đó (và các bước sau) với `U` ngẫu nhiên |
| 🏆 | Xáo 20 nước ngẫu nhiên trong 12 nước |

Mỗi khối tạo ra được **kiểm tra bằng máy** trước khi đưa cho bé: các bước trước đã xong, bước này chưa xong, và đi theo công thức (có lặp, có `U`) thì đạt mục tiêu trong số lần lặp cho phép.

**Gợi ý 💡 ở các bước có công thức:** app tính bé cần đặt khối thế nào (cần `U` mấy lần, hay quay cả khối) rồi mới bắt đầu công thức; nhấp nháy nút đúng tiếp theo. Bước 1 và Giải cả khối: gợi ý là nước đầu của lời giải ngắn nhất cho **mục tiêu của bước hiện tại** (tìm theo chiều rộng, độ sâu ≤ 5, chỉ trên các nước được dùng ở bước đó).

---

## 6. Kỹ thuật

### 6.1. Mở rộng mô hình (`rubik-model.js`)
- Thêm quay cả khối `x x' y y' z z'` (quay cả 54 ô).
- Thêm các hàm kiểm tra mục tiêu, **theo tư thế hiện tại** (đọc màu ô giữa để biết mặt nào là trắng / vàng): `crossDone`, `firstLayerDone`, `twoLayersDone`, `yellowCrossDone`, `yellowFaceDone`, `yellowCornersPlaced`, `isSolved`.
- Thêm `applyAlg(cube, "R U R' U'")` đọc chuỗi ký hiệu, `invertAlg`.
- Thêm `stepOf(cube)`: khối đang ở bước mấy (dùng cho Giải cả khối và lưu dở).

### 6.2. Giao diện
- `rubik-view.js`: thêm nút cho 8 nước (mục 3.1), nút quay cả khối, hoạt ảnh quay cả khối (quay `.rk-cube` rồi vẽ lại theo mô hình).
- `rubik-solve.js` (mới): điều khiển các màn T1–T3 và Giải cả khối; dải thẻ mũi tên.
- `rubik-content.js`: thêm bài, màn, câu thoại (MP3 như cũ).

### 6.3. Test bắt buộc
| # | Kiểm tra |
|---|---|
| S1 | Mỗi công thức ở mục 2 làm đúng việc của nó: thử trên **mọi** tình huống của bước (bước 4–7 có ít tình huống: duyệt hết bằng máy) |
| S2 | Từ 500 khối xáo ngẫu nhiên, làm lần lượt 7 bước theo đúng cách app hướng dẫn (đặt khối + công thức, lặp) thì **luôn** giải xong |
| S3 | Hàm kiểm tra mục tiêu đúng trên khối mẫu (đúng / sai) và không phụ thuộc tư thế cầm khối |
| S4 | Mọi bài tập tạo ra (mục 5) đúng điều kiện: bước trước xong, bước này chưa xong, giải được bằng công thức |
| S5 | Quay cả khối không đổi khối "thật" (đổi tư thế nhưng sau khi quay ngược lại thì giống hệt), và ô giữa đổi chỗ đúng |
| S6 | Bước 1: mọi cạnh tạo ra giải được trong ≤ 3 nước, không làm hỏng cạnh đã xong |

---

## 7. Tiêu chí nghiệm thu

| ID | Tiêu chí | Ưu tiên |
|---|---|---|
| TA01 | Có đủ thẻ T1, T2, T3, Giải cả khối trên tab Rubik; tiến độ từng màn được lưu | Must |
| TA02 | "Xem Cú làm": công thức chạy chậm, tầng đang quay sáng, thẻ mũi tên sáng theo, Cú đọc tên nước; xem lại được | Must |
| TA03 | "Làm theo thẻ": thẻ sắp tới sáng; bấm sai thì khối tự quay lại; sai 3 lần thì nút đúng nhấp nháy | Must |
| TA04 | App tự nhận ra đã đạt mục tiêu của bước (S3), khen và chuyển tiếp | Must |
| TA05 | Mọi bài tập tạo ra đúng tình huống (S4); bước 1 mỗi màn chỉ một cạnh, ≤ 3 nước | Must |
| TA06 | Test S1–S6 đạt | Must |
| TA07 | Thoát giữa chừng (kể cả Giải cả khối) rồi vào lại: làm tiếp đúng khối đang dở | Must |
| TA08 | 8 nút xoay tầng + 2 nút quay cả khối ≥ 64px, không che khối, đủ chỗ trên máy tính bảng ngang / dọc | Must |
| TA09 | **Thử với bé:** bé tự làm xong "làm theo thẻ" của bước 2 và bước 5 mà không cần bố mẹ | Should |

---

## 8. Kế hoạch

| Mốc | Nội dung | Điều kiện qua mốc |
|---|---|---|
| T-0 | Chốt spec này; chốt công thức bước 7 bằng test S1 | Bạn duyệt |
| T-1 | Mô hình (quay cả khối, hàm kiểm tra, công thức) + test S1–S6 | S1–S6 đạt |
| T-2 | Giao diện 8 nút + quay cả khối + dải thẻ mũi tên; T1 Tầng 1 | TA01–TA05, TA08 với T1 |
| T-3 | T2 Tầng 2, T3 Tầng 3 | TA01–TA06 |
| T-4 | Giải cả khối + lưu dở | TA07 |
| T-5 | Cho bé thử T1 | TA09 |

---

## 9. Câu hỏi cần bạn quyết định

| # | Câu hỏi | Mình đề xuất |
|---|---|---|
| 1 | Giải khối **3x3** (như R1–R5) hay **2x2** (ít bước hơn: 3 bước, chỉ dùng Phải và Trên)? | **3x3**, vì bé đã quen khối 3x3 ở R1–R5 và "từng tầng" đúng nghĩa nhất là 3x3. 2x2 có thể làm sau như bài dễ hơn |
| 2 | Bé có phải **thuộc công thức** không? | **Không.** Luôn có dải thẻ mũi tên; màn "tự làm" chỉ bỏ phần thẻ sáng từng bước |
| 3 | Có khoá T1 cho đến khi học xong R5 không? | **Không khoá**, Cú chỉ nhắc nên học R5 trước (giống phần chơi với Cú) |
| 4 | Có thêm chế độ "làm cùng khối thật" (bé xoay khối thật theo Cú, bấm "Con làm được rồi")? | **Để sau**; khối trên màn hình tự kiểm tra được nên dạy chắc hơn |
| 5 | Tên công thức cho bé ("Bài Phải – Trên", "Bài Mặt Trời"…) | Giữ như bảng mục 2; bạn muốn đổi tên nào thì báo |
