# Bé Học Rubik — Giải khối thật theo trường hợp — Đặc tả (Spec) v0.1

> Trạng thái: **CHỜ DUYỆT v0.1**. Chưa code cho đến khi chốt.
> Mở rộng [SPEC-rubik-tang.md](SPEC-rubik-tang.md) (bản 0.12.0: T1–T3 luyện trên màn hình, đã chạy). Nguyên tắc chung (bạn Cú, giọng đọc, không có "thua", gợi ý tăng dần, offline, khối CSS 3D kiểu C) giữ nguyên.

---

## 0. Vì sao có spec này (góp ý sau khi thử bản 0.12.0)

| Góp ý | Cách làm mới |
|---|---|
| "Hơi khó chơi": bấm 10 nút trên màn hình để xoay khối ảo khó với bé | Bé **cầm khối Rubik thật** và xoay theo. Màn hình chỉ **cho xem** nước tiếp theo |
| Cần **giới thiệu trước**: giải Rubik là làm gì, bước 1 xếp một mặt, rồi… | Thêm bài **"Giải Rubik là gì?"** mở đầu, nói ra lộ trình 3 tầng |
| Không cần app biết khối thật đang thế nào; dạy **cách nhận ra trường hợp**: chọn một mặt làm tâm → thấy trường hợp này thì xoay thế này | Mỗi bước có **thư viện trường hợp**. Bé nhìn khối thật, chạm vào **hình giống khối của con**, rồi Cú hướng dẫn từng nước |
| Bé xoay xong thì bấm **"Xong ✓"** | Mỗi nước có hoạt ảnh lặp lại + Cú đọc tên nước, bé xoay khối thật rồi bấm Xong |
| Bước đầu: **mặt trắng có viền đúng màu** (tầng 1) | Giữ đúng thứ tự 7 bước đã có (đã kiểm chứng 500/500 khối) |

Phần luyện trên màn hình (T1–T3) **giữ lại**, đổi tên thành "Luyện trên máy", để bé tập riêng từng công thức nếu thích.

---

## 1. Ý tưởng

Bé ngồi với khối Rubik thật. App đóng vai **cuốn sách tranh biết nói**:
1. Cú nói **cần làm gì** ở bước này (có hình "trước → sau").
2. Cú hỏi: **"Khối của con giống hình nào?"** Màn hình hiện 2–4 hình trường hợp. Ở mỗi hình, **chỉ tô màu những ô cần nhìn**, các ô khác để xám.
3. Bé chạm vào hình giống khối của mình. App hiện **dải thẻ mũi tên** (như T1–T3) và khối mẫu quay **từng nước một**.
4. Mỗi nước: khối mẫu quay chậm, lặp lại cho đến khi bé bấm Xong. Cú đọc tên nước ("Mặt phải quay lên"). Bé xoay khối thật rồi bấm **Xong ✓**.
5. Xong cả dải thẻ, Cú hỏi: **"Khối của con đã được chưa?"** Bé bấm **Được rồi 🌸** để sang viên tiếp hoặc bước tiếp, hoặc **Chưa được** để Cú cho xem lại các trường hợp.

App **không biết** khối thật đang thế nào và **không chấm đúng sai**. Bé và bố mẹ tự nhìn khối để so.

---

## 2. Chọn mặt làm tâm và cách cầm khối

- **Tâm** = ô giữa (bé đã học ở bài R3 Ô giữa). Ô giữa không bao giờ đổi chỗ, nên mặt có ô giữa màu nào là mặt màu đó.
- Cú gợi ý chọn **tâm trắng** để xếp trước. Bé chọn màu khác cũng được: cách làm giống hệt, chỉ đổi màu. Trong hình, màu của mặt bé chọn vẫn tô là trắng, kèm một dòng nhỏ "(hoặc màu con chọn)".
- **Cách cầm** suốt 7 bước, giống phần luyện trên máy: **mặt tâm (trắng) ở dưới, mặt đối diện (vàng) ở trên**. Bài mở đầu có một màn tập cầm: "Con tìm ô giữa màu vàng, quay nó lên trên". Mỗi bước có nút **"Lật xem mặt dưới"**, chỉ để xem hình mặt trắng, không cần lật khối thật.
- Vì sao để trắng ở dưới mà không để ở trên: các công thức tầng 2, 3 đều làm với mặt đã xong ở dưới. Cầm một kiểu suốt 7 bước thì bé không phải lật khối giữa chừng.

---

## 3. Bài mới

| Thẻ bài | Gồm | Số màn |
|---|---|---|
| **🗺️ Giải Rubik là gì?** | (1) Khối rối → khối xếp xong (Cú xoay ngược lại chậm cho bé xem). (2) Lộ trình: hình 3 tầng, tô từng tầng — "Mình xếp tầng dưới trước, rồi tầng giữa, rồi tầng trên". (3) Tập cầm khối: vàng lên trên. (4) Thẻ mũi tên và nút Xong: tập xoay theo 3 thẻ trên khối thật | 4 |
| **🧊 Tầng 1 với khối thật** | Bước 1a Bông hoa, 1b Dấu cộng trắng, 2 Góc trắng | 3 (mỗi bước một màn, dài) |
| **🧊 Tầng 2 với khối thật** | Bước 3 Cạnh tầng giữa | 1 |
| **🧊 Tầng 3 với khối thật** | Bước 4 Dấu cộng vàng, 5 Mặt vàng, 6 Đổi góc, 7 Đổi cạnh | 4 |

Các thẻ cũ T1–T3 đổi tên thành **"Luyện Tầng 1/2/3 trên máy"**, đặt sau các thẻ khối thật.

---

## 4. Thư viện trường hợp

Mỗi trường hợp gồm: **hình** (khối 3D, chỉ tô các ô cần nhìn), **câu Cú nói**, **chuỗi nước**, và **"làm tiếp thế nào"**.

Hình và chuỗi nước được **tạo từ mô hình khối của app**, không vẽ tay: lấy khối mẫu có đúng trường hợp đó, áp chuỗi nước, rồi kiểm tra bằng test là đạt mục tiêu (mục 6).

| Bước | Trường hợp (bé nhìn thấy) | Xoay | Sau đó |
|---|---|---|---|
| **1a Bông hoa** — 4 cạnh trắng quanh nhuỵ vàng | ① Cạnh trắng ở **tầng giữa, bên phải mặt trước** (ô trắng nhìn ra trước) | `R` (nếu chỗ phía trên đã có cánh: `U` trước cho trống) | Tìm cạnh trắng khác |
| | ② Cạnh trắng ở **tầng giữa, bên trái** | `L'` (cũng xoay `U` trước nếu chỗ đó có cánh) | |
| | ③ Cạnh trắng ở **tầng dưới**, ô trắng **nhìn xuống** | `F2` (xoay `U` trước cho chỗ trên trống) | |
| | ④ Cạnh trắng ở **tầng dưới**, ô trắng **nhìn ra trước** | `F` → thành trường hợp ① | |
| | ⑤ Cạnh trắng ở **tầng trên**, ô trắng **nhìn ra trước** (nằm ngược) | `F` → thành trường hợp ② hoặc ① | |
| **1b Dấu cộng trắng** | Một cánh hoa: **xoay tầng trên** đến khi màu bên của cánh trùng ô giữa mặt trước | `F2` | Làm 4 cánh |
| **2 Góc trắng** | ① Góc có trắng ở **tầng trên**: đặt nó ở **trước-phải**, ngay trên chỗ của nó (chỗ có 2 màu giống góc) | `R U R' U'` lặp đến khi góc vào đúng (1–5 lần) | Làm 4 góc |
| | ② Góc trắng ở **tầng dưới** nhưng sai chỗ / xoay lệch | `R U R' U'` một lần để đẩy lên, rồi làm ① | |
| **3 Cạnh tầng giữa** | ① Cạnh **không có màu vàng** ở tầng trên, khớp màu mặt trước, màu trên trùng **mặt phải** | Cạnh sang phải `U R U' R' U' F' U F` | Làm 4 cạnh |
| | ② …màu trên trùng **mặt trái** | Cạnh sang trái `U' L' U L U F U' F'` | |
| | ③ Cạnh **kẹt ở tầng giữa** nhưng sai | Cạnh sang phải một lần để đẩy lên | |
| **4 Dấu cộng vàng** | ① **Chấm** (chỉ ô giữa vàng) | `F R U R' U' F'` | → chữ L |
| | ② **Chữ L**: đặt hai cánh ở **sau và trái** | `F R U R' U' F'` | → đường thẳng |
| | ③ **Đường thẳng**: đặt **nằm ngang** | `F R U R' U' F'` | → dấu cộng |
| **5 Mặt vàng** | ① **Cá** (1 góc vàng): đặt góc vàng ở **trước-trái** | Bài Mặt Trời `R U R' U R U2 R'` | lặp đến khi cả mặt vàng |
| | ② **0 góc vàng**: góc trước-trái có ô vàng **nhìn sang trái** | Bài Mặt Trời | |
| | ③ **2 góc vàng**: góc trước-trái có ô vàng **nhìn ra trước** | Bài Mặt Trời | |
| **6 Đổi góc vàng** | ① **Đèn pha** (hai góc cùng màu ở một bên): đặt bên **trái** | Bài đổi góc (T-perm, 15 nước) | Xong |
| | ② **Không có đèn pha** | Bài đổi góc một lần (ở đâu cũng được) | → có đèn pha → ① |
| **7 Đổi cạnh vàng** | ① **Một mặt có hàng trên đúng hết**: quay cả khối cho mặt đó ra **sau** | Bài đổi cạnh (U-perm, 12 nước) | 1–2 lần, rồi xoay tầng trên cho khớp |
| | ② **Không mặt nào đúng hàng trên** | Bài đổi cạnh một lần | → ① |

- Hình bước 1a, 1b: chỉ tô ô vàng giữa, các ô trắng và ô cần khớp màu. Các ô khác **xám nhạt**.
- Trường hợp có "đặt khối trước" (xoay tầng trên / quay cả khối): phần đặt khối ở đầu dải thẻ, **viền nét đứt** (như T1–T3). Cú nói: "Con xoay tầng trên đến khi … rồi bấm Xong". Bước đặt khối này không có số lần cố định, nên chỉ có một thẻ **"🔄 Xoay tầng trên đến khi giống hình"** kèm hình mục tiêu.

---

## 5. Màn hình một bước (khối thật)

```
┌───────────────────────────────┬──────────────────────┐
│  [Hình trường hợp đang chọn]  │ 🦉 Cú: "Khối của con │
│  khối mẫu quay nước hiện tại, │  giống hình nào?"    │
│  lặp lại                      │ [hình ①] [hình ②]    │
│                               │ [hình ③] [hình ④]    │
│  ▶ Xem lại   🐢 Chậm hơn      │ ─ dải thẻ ─────────  │
│                               │ [▲][◀][▼][▶]  ✓✓_ _  │
│        [   Xong ✓   ]  (to)   │ ↩ Lùi một nước       │
└───────────────────────────────┴──────────────────────┘
```

- **Xong ✓**: nút to nhất màn hình (≥ 96px cao). Bấm thì thẻ hiện ✓ và khối mẫu chuyển sang nước sau.
- **↩ Lùi một nước**: khi bé lỡ bấm Xong mà chưa xoay.
- **Xem lại / 🐢 Chậm hơn**: phát lại hoạt ảnh nước hiện tại (chậm hơn: 2 giây một nước).
- Hết dải thẻ: **Được rồi 🌸** / **Chưa được**.
  - Chưa được lần 1: "Mình xem lại các hình nhé, có thể khối của con giống hình khác."
  - Chưa được lần 2: "Con nhờ bố mẹ xem cùng nhé." Kèm mẹo cho người lớn (mục 7).
- Hoàn thành bước: bé tự bấm **"Bước này xong rồi!"** (ví dụ "Bông hoa đủ 4 cánh"), kèm hình mục tiêu để so. Không có chấm điểm. Sao được tính khi bé bấm xong bước.
- **Nghỉ và làm tiếp**: lưu bé đang ở bước nào, trường hợp nào, thẻ thứ mấy. Vào lại thì hỏi "Con đang làm dở bước … Làm tiếp nhé?"

---

## 6. Kỹ thuật

- `rubik-cases.js` (mới): danh sách trường hợp mục 4. Mỗi trường hợp có `{ step, id, setup, alg, show: [ô cần tô], say }`. `setup` là chuỗi nước tạo ra khối mẫu từ khối đã giải: đó là chuỗi đảo ngược của lời giải, cộng thêm phần đã xong của các bước trước.
- `rubik-view.js`: thêm **tô xám** các ô không cần nhìn (`mask`), và hoạt ảnh lặp một nước.
- `rubik-real.js` (mới): điều khiển màn khối thật (chọn trường hợp, dải thẻ + Xong, Được rồi / Chưa được, lưu dở). **Không chứa thuật toán.**
- **Test bắt buộc:**

| # | Kiểm tra |
|---|---|
| C1 | Với mọi trường hợp: áp `alg` lên khối mẫu thì **tiến bộ đúng như cột "Sau đó"** (thêm 1 cánh / 1 viên / đổi dạng đúng), không phá phần đã xong (dùng hàm kiểm tra của `rubik-solver.js`) |
| C2 | Mỗi bước: các trường hợp **phủ hết** mọi khối có thể gặp. Kiểm tra bằng 2.000 khối tạo theo SPEC-rubik-tang 5.1: khối nào cũng khớp ít nhất một trường hợp (có tính xoay tầng trên / quay cả khối), và làm theo trường hợp đó thì tiến lên |
| C3 | Hình trường hợp chỉ tô các ô trong `show`, còn lại xám |
| C4 (giao diện) | Xong ✓ / Lùi / Xem lại / Được rồi / Chưa được chạy đúng; nghỉ rồi vào lại đúng chỗ |

---

## 7. Góc bố mẹ — mẹo khi bé bị kẹt
- Bé xoay nhầm một nước: thường chỉ cần xoay ngược lại nước đó.
- Khối rối hẳn: không sao. Quay về bước 1 (Bông hoa) và làm lại. Các bước đầu nhanh.
- Bảng tóm tắt 7 bước + công thức (in ra được) để bố mẹ cùng xem.

---

## 8. Tiêu chí nghiệm thu

| ID | Tiêu chí | Ưu tiên |
|---|---|---|
| KA01 | Có bài "Giải Rubik là gì?" và 3 thẻ khối thật; thẻ luyện trên máy vẫn còn | Must |
| KA02 | Mỗi bước hiện đủ trường hợp ở mục 4, hình chỉ tô ô cần nhìn | Must |
| KA03 | Mỗi nước: hoạt ảnh lặp + Cú đọc tên nước + Xong ✓ / Lùi; nút Xong to, dễ bấm | Must |
| KA04 | Test C1–C3 đạt | Must |
| KA05 | Nghỉ và làm tiếp đúng chỗ | Must |
| KA06 | **Thử với bé + khối thật**: bé có nhận ra trường hợp từ hình không, có xoay khối thật đúng theo hoạt ảnh không, có tự giải xong tầng 1 không | Should |

---

## 9. Kế hoạch

| Mốc | Nội dung |
|---|---|
| K-1 | `rubik-cases.js` + test C1–C3 (chưa có giao diện) |
| K-2 | Bài "Giải Rubik là gì?" + màn khối thật + Tầng 1 với khối thật — **bạn cho bé thử** |
| K-3 | Tầng 2, Tầng 3 với khối thật + Góc bố mẹ |
| (sau) | "🏆 Giải cả khối" (T-5 cũ): gộp vào khối thật, tự đi qua 7 bước |

---

## 10. Câu hỏi cần bạn quyết định

| # | Câu hỏi | Mình đề xuất |
|---|---|---|
| 1 | Cách cầm: **trắng dưới / vàng trên** suốt 7 bước (như hiện tại) hay **trắng trên** ở tầng 1 cho bé nhìn thấy mặt đang xếp? | **Trắng dưới**: một cách cầm cho cả 7 bước, công thức đã kiểm chứng. Trắng trên thì đến tầng 2 phải lật khối, bé dễ rối |
| 2 | Bông hoa có 5 trường hợp — nhiều với bé 5 tuổi? | Giữ đủ 5, nhưng bài tập đầu chỉ hiện ①② (dễ nhất); ③④⑤ mở sau |
| 3 | Phần luyện trên máy T1–T3: giữ hay bỏ? | **Giữ**, đặt sau, đổi tên "Luyện trên máy" |
| 4 | "Giải cả khối" (T-5) | Làm sau, gộp vào khối thật |
