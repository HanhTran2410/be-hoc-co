# Bé Học Rubik — Giải khối thật theo trường hợp — Đặc tả (Spec) v0.2

> Trạng thái: **ĐÃ CHỐT v0.2**. K-1 ✅: `rubik-cases.js` + test C1–C5 — đủ: 2.000 / 2.000 khối, vét hết 62.208 trạng thái tầng trên, 20 / 12 / 8 biến thể viên ở tầng 1–2.
> Mở rộng [SPEC-rubik-tang.md](SPEC-rubik-tang.md) (bản 0.12.0: T1–T3 luyện trên màn hình, đã chạy). Nguyên tắc chung (bạn Cú, giọng đọc, không có "thua", gợi ý tăng dần, offline, khối CSS 3D kiểu C) giữ nguyên.

---

## 0. Lịch sử thay đổi

### v0.2 (theo review v0.1 — đã chạy thử "quy trình của bé" trên mô hình khối, mốc K-0)
Mình viết **quy trình bé làm với khối thật** thành chương trình. Ở mỗi bước, chương trình làm đúng như bé:
1. Nhận ra trường hợp, chỉ dựa vào những gì bé **nhìn thấy được** trên khối.
2. Đặt khối bằng các việc "quay cả khối **đến khi** …" và "xoay tầng trên **đến khi** …".
3. Làm công thức.
4. Nhìn lại khối.

Chạy trên **2.000 khối xáo ngẫu nhiên** (seed cố định 2026): **2.000 / 2.000 giải xong**. Không bước nào phá phần đã xong. Mọi trường hợp đều gặp nhiều lần. Số liệu ở mục 4 và 6.3.

| # | Thay đổi | Theo review |
|---|---|---|
| 1 | **Bỏ "chọn màu khác cũng được"**. Bản này cố định: trắng dưới, vàng trên, màu các mặt bên như khối chuẩn | P0 1.1 |
| 2 | Bông hoa: mở đầu bằng **"quay cả khối cho ô trắng nhìn về phía con"**. Sau bước này chỉ còn **5 trường hợp**, phủ hết 24 vị trí × hướng của cạnh trắng (mục 4.1). Có bước "xoay tầng trên cho chỗ trống" để không làm rơi cánh đã có | P0 1.2 |
| 3 | Dấu cộng trắng: một vòng làm **4 lần** — xoay tầng trên cho khớp màu → `F2` → **quay cả khối** sang mặt tiếp (mục 4.2) | P0 1.3 |
| 4 | Góc trắng: tách theo **hướng ô trắng**, mỗi hướng **số lần cố định**, đo được: nhìn sang phải → **1 lần**, nhìn lên → **3 lần**, nhìn ra trước → **5 lần**. Có điều kiện dừng nhìn thấy được (mục 4.3) | P0 1.4 |
| 5 | Dấu cộng vàng / Mặt vàng / Đổi góc / Đổi cạnh: hình **nhìn từ trên xuống, có đánh dấu mặt trước**. Mỗi trường hợp có hướng đặt, công thức, điều kiện dừng và "tiếp theo có thể gặp" (đo được) | P0 1.5, 1.6 |
| 6 | Ghi rõ chuỗi T-perm, U-perm (đã kiểm chứng trên mô hình của app từ SPEC-rubik-tang) và cách đặt khối | P0 1.7 |
| 7 | Dữ liệu trường hợp tách `recognition / setup / alg / expected / preserve` (mục 6.1). Test C2 chia thành C2a **vét hết** biến thể và C2b 2.000 khối ngẫu nhiên có seed (mục 6.3) | P0 2.1–2.3 |
| 8 | Bảng ký hiệu nước ↔ câu Cú đọc ↔ hoạt ảnh, dùng chung một nguồn (mục 3) | P1 3 |
| 9 | Màn hình chia **2 trạng thái**: chọn trường hợp → làm từng nước. Hoạt ảnh quay **một nước rồi dừng**, có nút Xem lại. "Lùi một nước" đổi thành **"Lùi thẻ"** kèm lời nhắc (mục 5) | P1 4 |
| 10 | Cuối mỗi bước: **hình mục tiêu + câu hỏi cụ thể** ("Bốn cạnh trắng đã khớp màu mặt bên chưa?") thay cho "Được rồi" chung chung | P1 5 |
| 11 | Góc bố mẹ: bảng xử lý theo từng tình huống, không mặc định quay về đầu (mục 7) | P1 6 |
| 12 | Tiêu chí nghiệm thu theo đề xuất review; KA06 (thử với bé) nâng lên **Must** | 8 |

---

## 1. Ý tưởng

Bé ngồi với **khối Rubik thật**. App là **cuốn sách tranh biết nói**:
1. Cú nói bước này **cần làm gì**, kèm hình mục tiêu.
2. Cú hướng dẫn **đặt khối**, ví dụ "Con quay cả khối cho ô trắng nhìn về phía con".
3. Cú hỏi **"Khối của con giống hình nào?"** Màn hình hiện 2–5 hình. Mỗi hình chỉ tô **ô cần nhìn**, các ô khác để xám.
4. Bé chạm hình giống khối của mình. App hiện dải thẻ, rồi đi **từng nước một**: khối mẫu quay một nước rồi dừng, Cú đọc tên nước, bé xoay khối thật và bấm **Xong ✓**.
5. Hết bước, Cú cho xem **hình mục tiêu** và hỏi một câu cụ thể. Bé trả lời **Giống rồi 🌸** hoặc **Chưa giống**.

App **không biết** khối thật đang thế nào và **không chấm đúng sai**. Vì vậy thư viện trường hợp phải **vét hết** mọi khả năng, và được kiểm chứng bằng máy (mục 6.3).

---

## 2. Cách cầm khối (cố định)

- **Trắng ở dưới, vàng ở trên** suốt 7 bước, như phần luyện trên máy. Màu các mặt bên theo khối chuẩn (đối diện: trắng–vàng, đỏ–cam, xanh lá–xanh dương).
- Bài mở đầu có màn **tập cầm**: "Con tìm ô giữa màu vàng, quay nó lên trên."
- Mặt nào ở phía trước **không quan trọng**: trong lúc làm, bé được bảo "quay cả khối đến khi …". Đây là quay cả khối quanh trục đứng (`y`). Vàng vẫn ở trên.
- **Chỉ có 3 việc với khối**, phân biệt rõ trong lời Cú và trên thẻ:

| Việc | Ký hiệu | Thẻ | Ví dụ lời Cú |
|---|---|---|---|
| Xoay một tầng / một mặt | `U R L F` … | Thẻ màu, mũi tên | "Mặt phải quay lên" |
| Quay **cả khối** quanh trục đứng | `y y'` | Thẻ xanh có hình cả khối | "Quay cả khối sang trái" |
| Đặt khối "đến khi giống hình" | — | Thẻ **viền nét đứt** có hình mục tiêu | "Xoay tầng trên đến khi …, rồi bấm Xong" |

Màn khối thật **không có** xoay góc nhìn (camera). Khối mẫu luôn nhìn chéo thấy mặt trên, trước, phải, giống bé cầm khối trước mặt.

---

## 3. Ký hiệu nước ↔ câu Cú đọc ↔ hoạt ảnh

Một bảng duy nhất trong code (`BUTTONS` ở `rubik-steps.js`, đã dùng cho T1–T3). Hoạt ảnh, thẻ và câu đọc **đều lấy từ bảng này**. Hướng xoay theo chuẩn WCA, đã có test M9 / S5 trên mô hình.

| Ký hiệu | Bé nhìn thấy (nhìn thẳng mặt đó) | Cú đọc |
|---|---|---|
| `U` / `U'` | Hàng trên mặt trước chạy **sang trái** / **sang phải** | "Tầng trên quay sang trái / phải" |
| `R` / `R'` | Cột phải mặt trước chạy **lên** / **xuống** | "Mặt phải quay lên / xuống" |
| `L'` / `L` | Cột trái mặt trước chạy **lên** / **xuống** | "Mặt trái quay lên / xuống" |
| `F` / `F'` | Mặt trước quay **xuôi** / **ngược** chiều kim đồng hồ | "Mặt trước quay xuôi / ngược" |
| `F2`, `U2` | Bấm 2 thẻ giống nhau | (đọc 2 lần) |
| `y` / `y'` | Cả khối quay như tầng trên: mặt trước chạy sang trái / phải | "Quay cả khối sang trái / phải" |

Test bắt buộc (C5): mỗi nước trong mọi trường hợp, khi phát hoạt ảnh, **làm đổi khối đúng như mô hình**; câu đọc lấy đúng dòng trong bảng.

---

## 4. Thư viện trường hợp (đã chạy thử K-0)

**Cách đọc bảng:**
- **Đặt khối**: việc làm trước công thức, thường là "đến khi". Trên thẻ có viền nét đứt và hình mục tiêu.
- **Xoay**: chuỗi nước cố định.
- **Sau đó**: việc tiếp theo, theo kết quả đo trên 2.000 khối.

### 4.1. Bước 1a — Bông hoa (4 cạnh trắng quanh nhuỵ vàng, ô trắng nhìn lên)
Mở đầu mỗi cánh: **"Con tìm một cạnh trắng chưa thành cánh hoa. Quay cả khối cho ô trắng của nó nhìn về phía con."** Nếu ô trắng nhìn xuống đất thì quay cả khối cho cạnh đó ở **dưới, phía trước**.

| # | Bé thấy ô trắng ở đâu (mặt trước) | Đặt khối | Xoay | Sau đó |
|---|---|---|---|---|
| A | Tầng giữa, **bên phải** | Xoay tầng trên đến khi **chỗ trên-phải** chưa có cánh | `R` | Thêm 1 cánh |
| B | Tầng giữa, **bên trái** | Xoay tầng trên đến khi **chỗ trên-trái** chưa có cánh | `L'` | Thêm 1 cánh |
| C | **Tầng trên**, ở giữa hàng (nằm ngược) | — | `F` → thành A | Làm tiếp như A |
| D | Ô trắng **nhìn xuống đất**, cạnh ở dưới-trước | Xoay tầng trên đến khi **chỗ trên-trước** chưa có cánh | `F2` | Thêm 1 cánh |
| E | **Tầng dưới**, ở giữa hàng | Xoay tầng trên đến khi **chỗ trên-trước** chưa có cánh | `F'` → thành A | Làm tiếp như A |

- **Phủ hết**: cạnh trắng có 12 vị trí × 2 hướng. Trừ hướng "ô trắng nhìn lên ở tầng trên" (đã là cánh hoa), quay cả khối cho ô trắng ra trước thì chỉ còn 4 chỗ trên mặt trước (A, B, C, E), cộng thêm hướng nhìn xuống (D). Test C2a **vét hết 24 khả năng** này.
- Đo trên 2.000 khối: mỗi trường hợp gặp 850–1.500 lần, **không lần nào làm rơi cánh**. Xoay tầng trên ≤ 3 lần. C và E thỉnh thoảng **được thêm 2 cánh một lúc** (5–10%). Cú khen: "Ồ, lên luôn hai cánh!"
- Mở dần cho bé: lần đầu chỉ dạy A, B. C, D, E mở ở màn sau (câu hỏi 2, mục 10).

### 4.2. Bước 1b — Dấu cộng trắng
Một vòng **làm 4 lần**, mỗi lần một mặt:

| Đặt khối | Xoay | Sau đó |
|---|---|---|
| Xoay tầng trên đến khi **cánh hoa ở phía trước có màu bên trùng ô giữa mặt trước** (≤ 3 lần) | `F2`, rồi **quay cả khối sang trái** `y` | Mặt tiếp theo |

- Vì sao không phá cạnh đã xuống: `F2` chỉ đụng mặt trước. Cạnh vừa xuống đã nằm ở mặt cũ, và sau `y` mặt cũ không còn ở trước nữa.
- Điều kiện dừng (hình mục tiêu): **4 cạnh trắng ở dưới, màu bên của mỗi cạnh trùng ô giữa mặt đó**. Câu hỏi cuối bước: "Con nhìn 4 mặt bên: ô dưới-giữa có cùng màu ô giữa không?"

### 4.3. Bước 2 — Góc trắng
Mỗi góc: **"Con tìm một góc có màu trắng ở tầng trên. Xoay tầng trên đến khi góc đó nằm giữa hai mặt có màu giống nó. Rồi quay cả khối cho góc đó ở trên, trước, bên phải."**

| # | Ô trắng của góc nhìn về | Xoay | Lặp | Sau đó |
|---|---|---|---|---|
| A | **Sang phải** | `R U R' U'` "Phải – Trên" | **1 lần** | Góc vào đúng chỗ |
| B | **Lên trên** | Phải – Trên | **3 lần** | Góc vào đúng chỗ |
| C | **Ra trước** | Phải – Trên | **5 lần** | Góc vào đúng chỗ |
| D | Không còn góc trắng ở tầng trên, nhưng **góc dưới sai chỗ / xoay lệch** | Quay cả khối cho góc sai ở **dưới, trước, phải** → Phải – Trên **1 lần** | 1 | Góc lên tầng trên → làm A/B/C |

- Số lần **cố định theo hướng** (đo trên 2.000 khối, không có ngoại lệ). Dải thẻ hiện đúng 4 / 12 / 20 thẻ, kèm vòng đếm "lần 1/3".
- Điều kiện dừng mỗi góc (bé nhìn thấy): **góc trước-phải-dưới có trắng nhìn xuống, hai màu kia trùng ô giữa mặt trước và mặt phải**. Dấu cộng trắng vẫn nguyên (máy kiểm tra).

### 4.4. Bước 3 — Cạnh tầng giữa
Mỗi cạnh: **"Con tìm một cạnh ở tầng trên không có màu vàng. Xoay tầng trên đến khi màu mặt bên của cạnh trùng ô giữa ngay dưới nó (thành chữ T). Quay cả khối cho chữ T ở phía trước."**

| # | Màu trên của cạnh trùng ô giữa mặt… | Xoay | Sau đó |
|---|---|---|---|
| A | **Phải** | Cạnh sang phải `U R U' R' U' F' U F` | Thêm 1 cạnh |
| B | **Trái** | Cạnh sang trái `U' L' U L U F U' F'` | Thêm 1 cạnh |
| C | Tầng trên không còn cạnh nào thiếu vàng, nhưng tầng giữa còn **cạnh sai** | Quay cả khối cho cạnh sai ở **trước-phải** → Cạnh sang phải 1 lần | Cạnh lên tầng trên → A/B |

Đo trên 2.000 khối: không lần nào phá tầng 1.

### 4.5. Bước 4 — Dấu cộng vàng (hình nhìn từ trên xuống, có mũi tên "phía con")

| # | Hình | Đặt khối | Xoay | Sau đó (đo được) |
|---|---|---|---|---|
| A | **Chấm** (chỉ ô giữa vàng) | — | `F R U R' U' F'` "Bài Trước" | → chữ L |
| B | **Chữ L**: 2 cạnh vàng cạnh nhau | Xoay tầng trên đến khi chữ L ở **phía sau và bên trái** | Bài Trước | → đường thẳng |
| C | **Đường thẳng** | Xoay tầng trên đến khi **nằm ngang** (trái–phải) | Bài Trước | → dấu cộng ✅ |

Đường đi dài nhất: chấm → L → thẳng → dấu cộng, **≤ 3 lần**. Sau mỗi lần làm, Cú cho **nhìn lại hình** rồi mới làm tiếp.

### 4.6. Bước 5 — Mặt vàng (đếm góc có ô vàng nhìn lên)

| # | Hình (nhìn từ trên + ô vàng ở mặt bên) | Đặt khối: xoay tầng trên đến khi… | Xoay | Sau đó (đo được) |
|---|---|---|---|---|
| A | **1 góc vàng (con cá)** | góc vàng đó ở **trước-trái** | `R U R' U R U2 R'` "Bài Mặt Trời" | Xong ✅ hoặc lại là con cá → A |
| B | **0 góc vàng** | góc **trước-trái** có ô vàng **nhìn sang trái** | Bài Mặt Trời | → con cá → A |
| C | **2 góc vàng** | góc **trước-trái** có ô vàng **nhìn ra trước** | Bài Mặt Trời | → con cá → A |

- Đo trên 2.000 khối: luôn tìm được hướng đặt (xoay tầng trên ≤ 3 lần). Đường đi dài nhất là 2 góc → cá → cá → xong, **≤ 3 lần**.
- Hình B và C vẽ **cả ô vàng ở mặt bên**, vì nhìn từ trên thôi thì không đủ để đặt đúng hướng.
- Không cần thêm "Mặt Trời ngược": con cá ngược thì làm A lần nữa vẫn xong.

### 4.7. Bước 6 — Đổi chỗ góc vàng ("đèn pha" = 2 ô góc hàng trên của một mặt bên cùng màu)

| # | Hình | Đặt khối | Xoay | Sau đó (đo được) |
|---|---|---|---|---|
| A | **Có 1 đèn pha** | **Quay cả khối** cho đèn pha ở **bên trái** | `R U R' U' R' F R2 U' R' U' R U R' F'` "Bài đổi góc" (15 thẻ) | Cả 4 mặt có đèn pha ✅ |
| B | **Không có đèn pha** | — | Bài đổi góc | → có 1 đèn pha → A |
| — | Cả 4 mặt đều có đèn pha | — | — | Xong bước |

Đo: ≤ 2 lần, mặt vàng không bị phá.

### 4.8. Bước 7 — Đổi chỗ cạnh vàng
Đầu bước: **xoay tầng trên đến khi các góc khớp màu ô giữa** (≤ 3 lần).

| # | Hình | Đặt khối | Xoay | Sau đó (đo được) |
|---|---|---|---|---|
| A | **Có 1 mặt đúng cả hàng trên** | **Quay cả khối** cho mặt đó ra **phía sau** | `R U' R U R U R U' R' U' R2` "Bài đổi cạnh" (12 thẻ) | Xong ✅ hoặc vẫn 1 mặt đúng → A lần nữa |
| B | **Không mặt nào đúng hàng trên** | — | Bài đổi cạnh | → có 1 mặt đúng → A |

Đo: ≤ 3 lần. Không cần phân biệt Ua / Ub: chiều ngược lại chỉ cần làm A **hai lần**, và bé thấy được sau lần 1. Kết thúc: khối về như cũ.

---

## 5. Màn hình khối thật

**Trạng thái 1 — Chọn trường hợp**
- Cú hỏi "Khối của con giống hình nào?". Hiện 2–5 hình to (≥ 140px). Mỗi hình chỉ tô ô cần nhìn, có mũi tên **"phía con"**.
- Có nút 🔍 **"Xem kỹ"**: phóng to hình và quay chậm để bé thấy các mặt.
- Chưa có dải thẻ ở trạng thái này.

**Trạng thái 2 — Làm từng nước**
- Khối mẫu to, **quay đúng một nước rồi dừng**. Bấm **▶ Xem lại** thì khối lùi về trước nước đó và quay lại. Bấm 🐢 thì quay chậm (2 giây).
- Dải thẻ nhỏ ở cạnh: thẻ đang làm sáng, thẻ đã xong có ✓. Với Phải – Trên lặp nhiều lần có vòng đếm "lần 2/3".
- Thẻ đặt khối (viền nét đứt, "đến khi …"): hiện **hình mục tiêu** thay cho hoạt ảnh. Bé làm theo rồi bấm Xong.
- **Xong ✓**: nút to nhất màn hình (≥ 96px cao, rộng cả cột). Cú đọc tên nước tiếp theo.
- **↩ Lùi thẻ**: chỉ lùi thẻ trên màn hình. Kèm lời nhắc: "Nếu con đã xoay khối thật rồi, con xoay ngược lại nhé: ‹tên nước ngược›."

**Cuối mỗi viên / mỗi bước**
- Hình mục tiêu + câu hỏi cụ thể:
  - Bông hoa: "Đã thêm một cánh trắng quanh nhuỵ vàng chưa?"
  - Dấu cộng: "Bốn cạnh trắng đã khớp màu mặt bên chưa?"
  - Góc: "Góc trước-phải-dưới đã đúng màu chưa?"
- **Giống rồi 🌸**: sang viên hoặc bước tiếp.
- **Chưa giống** lần 1: "Mình xem lại các hình nhé", quay về trạng thái 1 của **viên đó**, không làm lại cả bước.
- **Chưa giống** lần 2: "Con nhờ bố mẹ xem cùng nhé", hiện mẹo ở mục 7.
- Xong cả bước: Cú khen, cho sao. Bé tự xác nhận, app không chấm.

**Nghỉ và làm tiếp**: lưu bài, bước, trường hợp đã chọn, thẻ đang làm, số lần lặp đã xong, và chế độ (khối thật / luyện trên máy). Khối mẫu được dựng lại từ trường hợp và thẻ, nên luôn khớp với thẻ đang làm. Vào lại thì Cú hỏi: "Con đang làm dở bước … ở thẻ … Làm tiếp nhé?"

---

## 6. Kỹ thuật

### 6.1. `rubik-cases.js` (mới) — dữ liệu trường hợp
```js
{
  step: 'daisy', id: 'A',
  name: 'Tầng giữa, bên phải',
  recognition: (cube) => boolean,  // bé thấy đúng trường hợp này? (sau khi đã đặt khối theo hướng dẫn đầu bước)
  setup: [{ until: 'slotFree:UR', move: 'U' }],  // đặt khối "đến khi" — máy mô phỏng để kiểm tra
  alg: 'R', repeat: 1,
  expected: (before, after) => boolean,  // tiến bộ đúng như cột "Sau đó"
  preserve: ['petals'],             // phần đã xong không được phá
  show: [...ô cần tô],             // cho hình (còn lại xám)
  sample: '…',                      // chuỗi tạo khối mẫu để vẽ hình — CHỈ để minh hoạ, không dùng làm bằng chứng
  say: 'rubik.case.daisy.A',
}
```
`recognition` và `expected` là hàm kiểm tra trên mô hình. `sample` chỉ để vẽ hình. Bằng chứng đúng là test C1–C2.

### 6.2. Giao diện
- `rubik-view.js`: thêm `mask` (tô xám ô không cần), quay một nước rồi dừng, Xem lại (lùi rồi quay lại), tốc độ chậm.
- `rubik-real.js` (mới): 2 trạng thái màn hình, thẻ "đến khi", câu hỏi cuối bước, lưu dở. **Không chứa thuật toán.**

### 6.3. Test bắt buộc
| # | Kiểm tra |
|---|---|
| C1 | Mỗi trường hợp, trên mọi khối thoả `recognition`: chạy `setup` (mô phỏng "đến khi", ≤ 3 lần) + `alg` × `repeat` thì `expected` đúng, các phần trong `preserve` vẫn nguyên, số lần lặp đúng bảng mục 4 |
| C2a | **Vét hết** biến thể của viên đang làm: bông hoa 24 vị trí × hướng cạnh trắng (với 0–3 cánh có sẵn); góc trắng 8 vị trí × 3 hướng; cạnh giữa 8 vị trí × 2 hướng; tầng 3 mọi hoán vị / hướng của tầng trên (đếm theo nhóm). Khối nào cũng **khớp đúng một** trường hợp và làm theo thì tiến lên |
| C2b | **2.000 khối** xáo ngẫu nhiên (seed cố định, in seed khi lỗi): đi trọn 7 bước theo đúng quy trình bé thì về như cũ |
| C3 | Hình trường hợp chỉ tô các ô trong `show`, còn lại xám; có mũi tên "phía con" |
| C4 (giao diện) | Hai trạng thái màn hình; Xong / Lùi thẻ / Xem lại / Giống rồi / Chưa giống; nghỉ rồi vào lại đúng thẻ, khối mẫu khớp thẻ |
| C5 | Mọi nước trong thư viện: hoạt ảnh = mô hình = câu đọc (cùng bảng mục 3) |

**Kết quả K-0** (bản chạy thử, sẽ chuyển thành C2b ở K-1): **2.000 / 2.000 khối giải xong**, không bước nào phá phần đã xong. Lặp tối đa: Bài Trước 3, Mặt Trời 3, đổi góc 2, đổi cạnh 3. Xoay tầng trên "đến khi" tối đa 3 lần.

---

## 7. Góc bố mẹ — khi bé bị kẹt

| Tình huống | Cách xử lý |
|---|---|
| Xoay nhầm một nước | Xoay ngược lại nước vừa làm. App có nút "Lùi thẻ" kèm tên nước ngược |
| Quên đã làm đến thẻ nào | Bố mẹ nhìn khối, chọn lại trường hợp từ đầu viên đó |
| Hỏng riêng một bước | Quay lại bước đó (chọn trong thẻ bài), nhận diện lại |
| Khối rối nhiều tầng, không biết bắt đầu từ đâu | Làm lại từ Bông hoa. Không sao, các bước đầu nhanh |

Kèm **bảng tóm tắt 7 bước + công thức** (in ra được) để bố mẹ cùng xem.

---

## 8. Bài mới

| Thẻ bài | Gồm | Số màn |
|---|---|---|
| **🗺️ Giải Rubik là gì?** | (1) Khối rối → khối xếp xong (Cú xoay ngược lại chậm). (2) Lộ trình 3 tầng: tô từng tầng — "tầng dưới trước, rồi tầng giữa, rồi tầng trên". (3) Tập cầm: vàng lên trên. (4) Tập 3 việc: xoay một mặt, quay cả khối, "xoay đến khi" — mỗi việc một thẻ với khối thật | 4 |
| **🧊 Tầng 1 với khối thật** | Bông hoa (dạy A, B trước, rồi C, D, E) · Dấu cộng trắng · Góc trắng | 4 |
| **🧊 Tầng 2 với khối thật** | Cạnh tầng giữa | 1 |
| **🧊 Tầng 3 với khối thật** | Dấu cộng vàng · Mặt vàng · Đổi góc · Đổi cạnh | 4 |

Các thẻ T1–T3 hiện có đổi tên thành **"Luyện Tầng 1/2/3 trên máy"**, đặt sau.

---

## 9. Tiêu chí nghiệm thu

| ID | Tiêu chí | Ưu tiên |
|---|---|---|
| KA01 | Có bài "Giải Rubik là gì?" và 3 thẻ khối thật; thẻ luyện trên máy vẫn còn | Must |
| KA02 | Các trường hợp mô tả đủ, không trạng thái hợp lệ nào bị bỏ sót (C2a) | Must |
| KA03 | Hoạt ảnh, câu đọc và hướng xoay khối thật khớp nhau (C5) | Must |
| KA04 | C1–C3 đạt, có seed để tái hiện lỗi | Must |
| KA05 | Lưu và khôi phục đúng tiến trình | Must |
| KA06 | **Thử với bé + khối thật**: bé nhận ra trường hợp từ hình và làm theo được | Must |
| KA07 | Không bước nào phá phần đã hoàn thành (C1, C2b) | Must |
| KA08 | Xem lại, Lùi thẻ, nhờ bố mẹ hỗ trợ | Should |
| KA09 | Chạy tốt trên iPad ngang / dọc và điện thoại; nút Xong không bị che; hình đủ to để thấy từng ô; chỉ cần chạm một tay | Should |

---

## 10. Kế hoạch

| Mốc | Nội dung | Điều kiện qua mốc |
|---|---|---|
| K-0 ✅ | Chốt cách cầm, ký hiệu, quy trình 7 bước, chạy thử 2.000 / 2.000 | Bạn duyệt spec này |
| K-1 ✅ | `rubik-cases.js` + hình từ mô hình + test C1, C2a, C2b, C3, C5 — chưa giao diện | Test đạt |
| K-2 ✅ | Bài "Giải Rubik là gì?" + màn khối thật + Tầng 1 với khối thật | **Bạn cho bé thử** (KA06 phần tầng 1) |
| K-3 ✅ | Tầng 2, Tầng 3 với khối thật | KA01–KA05, KA07 |
| K-4 ✅ | Góc bố mẹ, lưu dở, kiểm tra thiết bị, đổi tên thẻ luyện trên máy | KA08, KA09 |
| (sau) | "🏆 Giải cả khối": gộp vào khối thật, tự đi qua 7 bước | — |

---

## 11. Câu hỏi cần bạn quyết định

| # | Câu hỏi | Mình đề xuất |
|---|---|---|
| 1 | Cách cầm | **Trắng dưới, vàng trên**, cố định (review cũng đồng ý) |
| 2 | Bông hoa 5 trường hợp | Đủ 5 (đã vét hết), **mở dần**: màn 1 chỉ A, B; màn 2 thêm C, D, E |
| 3 | Luyện trên máy T1–T3 | **Giữ**, đặt sau, đổi tên |
| 4 | Giải cả khối | Làm sau |
