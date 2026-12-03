# Bé Học Rubik — Đặc tả (Spec) v0.1

> Trạng thái: **BẢN NHÁP chờ duyệt**. Chưa code cho đến khi chốt.
> Đây là phần mở rộng của app **Bé Học Cờ** (spec chính: [SPEC.md](SPEC.md), v0.7). Mọi nguyên tắc chung ở SPEC.md (bạn Cú, giọng đọc, chạm không kéo, nút ≥ 64px, không có "thua", offline, Góc bố mẹ, lưu trên máy) áp dụng nguyên cho phần Rubik. File này chỉ ghi những gì **riêng** cho Rubik.

---

## 1. Ý tưởng

Bé 5–6 tuổi **làm quen khối Rubik** từng bước nhỏ: biết 6 màu, biết mặt nào đối diện mặt nào, biết ô giữa đứng yên, biết nhìn kỹ và tô giống mẫu, rồi biết **xoay một tầng** và **xoay ngược lại để đưa về như cũ**.

Đến khi bé quen tay (khoảng 6 tuổi trở lên), giai đoạn 2 hướng dẫn bé **giải Rubik 2x2 bằng khối thật**, có bạn Cú làm mẫu trên màn hình.

**Vì sao không dạy giải Rubik 3x3 ngay?**

| | Bé 5–6 tuổi |
|---|---|
| Nhận màu, nhìn mẫu, xoay một tầng | ✅ Làm được, vui |
| Giải 3x3 (7 bước, nhiều công thức) | ❌ Thường hợp từ 7–8 tuổi |
| Giải 2x2 (khoảng 3 bước, 2 công thức ngắn) | ⚠️ Làm được nếu có người lớn ngồi cùng → để giai đoạn 2 |

**Thông điệp:** "Bé chơi Rubik cùng bạn Cú: nhìn màu, xoay một tầng, đưa về như cũ."

---

## 2. Phạm vi

| Giai đoạn | Nội dung | Ghi chú |
|---|---|---|
| **1 (làm trước)** | 5 bài trên màn hình: R1 Màu Rubik, R2 Mặt đối diện, R3 Ô giữa, R4 Tô mặt giống mẫu, R5 Xoay tầng | Không cần khối thật |
| **2 (sau khi bé chơi thử giai đoạn 1)** | R6 Giải Rubik 2x2 cùng Cú, bé làm theo trên **khối 2x2 thật** | Bố mẹ cần mua khối 2x2 (khoảng 30–60 nghìn đồng) |
| Không làm | Giải 3x3, đo thời gian, xoay bằng cử chỉ phức tạp, camera nhận màu khối thật | |

---

## 3. Quy ước chung

### 3.1. Màu và vị trí (theo bảng màu chuẩn quốc tế)
| Mặt | Màu | Đối diện với |
|---|---|---|
| Trên | ⬜ Trắng | 🟨 Vàng |
| Trước | 🟩 Xanh lá | 🟦 Xanh dương |
| Phải | 🟥 Đỏ | 🟧 Cam |

- Khi bắt đầu mỗi màn, khối được cầm theo cùng một tư thế: **trắng ở trên, xanh lá ở trước, đỏ bên phải**.
- Tên màu Cú đọc: "màu trắng", "màu vàng", "màu đỏ", "màu cam", "màu xanh dương", "màu xanh lá".
- Mẹo cho bé: **"Trắng – Vàng, Đỏ – Cam, Xanh – Xanh"** là 3 cặp đối diện.
- Màu dùng đúng mã màu ở bản nháp cũ (`app/js/legacy/rubik-game.js`), riêng màu trắng có viền xám để thấy rõ trên nền sáng.

### 3.2. Khối Rubik trên màn hình
- Vẽ **khối 3D bằng CSS** (không dùng thư viện ngoài, chạy offline). Nhìn chéo từ trên xuống, thấy 3 mặt: trên, trước, phải.
- **Xoay cả khối để nhìn mặt khác:** 4 nút mũi tên to quanh khối (◀ ▶ ▲ ▼). Bé không cần vuốt. Có thể vuốt cũng được, nhưng nút là cách chính.
- **Xoay một tầng** (từ bài R5): mũi tên cong to đặt ngay cạnh tầng đó, có hoạt ảnh tầng quay khoảng 0,3 giây. Trong lúc quay, các nút bị khoá (như AC10 của SPEC chính).
- Giai đoạn 1 chỉ dùng **4 kiểu xoay tầng**. Đây cũng chính là 4 kiểu cần cho công thức giải 2x2 ở giai đoạn 2:

| Tên bé nghe | Ký hiệu (chỉ trong code) |
|---|---|
| "Tầng trên quay sang trái" | U |
| "Tầng trên quay sang phải" | U' |
| "Mặt phải quay lên" | R |
| "Mặt phải quay xuống" | R' |

- Bé **không học ký hiệu chữ cái** (U, R…). Cú chỉ nói bằng lời và chỉ bằng mũi tên.
- Phần Rubik dùng cùng giọng và nhân vật Cú. Không dùng logo hay hình ảnh thương hiệu Rubik's; chữ "Rubik" chỉ dùng để gọi tên đồ chơi.

### 3.3. Phản hồi
Giống SPEC chính mục 5.6: không âm báo lỗi; sai lần 1 Cú nhắc nhẹ; sai lần 2 Cú nhắc lại luật; sai lần 3 trở đi nhấp nháy chỗ đúng; 15 giây không chạm thì Cú nhắc.

---

## 4. Nội dung bài học (giai đoạn 1)

Trên trang chủ có thêm một hàng chọn ở trên cùng: **♟ Cờ vua | 🧊 Rubik**. Chọn 🧊 Rubik thì hiện các thẻ R1 → R5 (và R6 "Sắp có"). Mỗi thẻ có ⭐ tiến độ như các bài cờ.

### R1. Màu Rubik (2 màn)
| Màn | Bé làm gì | Cú nói | Xong khi |
|---|---|---|---|
| 1. Sáu màu | Khối đã giải tự xoay chậm. Bé dùng nút ◀ ▶ ▲ ▼ để xoay và **chạm vào từng mặt** để nghe tên màu. Bên cạnh có 6 ô màu, sáng lên khi bé đã chạm màu đó | "Đây là khối Rubik. Rubik có sáu mặt, mỗi mặt một màu. Con chạm vào từng mặt để nghe tên màu nhé!" | Chạm đủ 6 màu |
| 2. Tìm màu | Cú gọi lần lượt 6 màu theo thứ tự ngẫu nhiên: "Con chạm vào mặt **màu cam** nhé!". Mặt đó có thể đang bị khuất, nên bé phải xoay khối để tìm | "Mặt màu cam đang trốn ở đằng sau. Con xoay khối để tìm nhé!" (khi mặt bị khuất và bé chạm sai 2 lần) | Tìm đúng 6 màu |

### R2. Mặt đối diện (2 màn)
| Màn | Bé làm gì | Xong khi |
|---|---|---|
| 1. Ba cặp bạn | Cú giới thiệu 3 cặp: khối xoay để thấy mặt trắng ở trên rồi lật lên cho thấy mặt vàng ở dưới, và tương tự với hai cặp kia. Sau mỗi cặp, bé chạm vào mặt "bạn đối diện" trên khối | Chạm đúng 3 cặp |
| 2. Đố vui | Cú chỉ một màu (ô màu to): "Mặt nào nằm đối diện mặt **màu đỏ**?". Bé chọn 1 trong 3 ô màu (đáp án đúng + 2 màu khác, **không có** chính màu đỏ). Sau khi bé chọn, khối xoay cho bé thấy hai mặt đó nằm đối nhau | Đúng 6 câu (mỗi màu 1 câu) |

### R3. Ô giữa đứng yên (2 màn)
| Màn | Bé làm gì | Xong khi |
|---|---|---|
| 1. Ô giữa | Khối đã giải. Cú xoay vài tầng cho khối rối (bé xem hoạt ảnh), rồi nói: "Con thấy không? Các ô khác chạy lung tung, nhưng **ô giữa không bao giờ đổi chỗ**." Bé chạm vào **ô giữa** của mặt trước, rồi mặt trên, rồi mặt phải | Chạm đúng 3 ô giữa |
| 2. Mặt này màu gì? | Khối đang rối. Cú: "Mặt này là mặt màu gì?" (mặt trước có viền sáng). Bé chọn màu ở bảng 6 màu. Đúng là màu của ô giữa. Làm với 4 mặt khác nhau (bé xoay khối để đổi mặt) | Đúng 4 câu |

### R4. Tô mặt giống mẫu (6 màn)
Dùng lại trò tô màu ở bản nháp cũ (6 mẫu, giữ nguyên nội dung):

| Màn | Mẫu | Cú nói |
|---|---|---|
| 1 | Cả mặt màu đỏ | "Con tô cả mặt thành màu đỏ nhé!" |
| 2 | Sọc ngang xanh dương, vàng, xanh dương | "Xanh dương, vàng, xanh dương nhé." |
| 3 | Dấu cộng màu đỏ trên nền trắng | "Con tô hình dấu cộng màu đỏ nhé!" |
| 4 | Xanh lá, trắng xen kẽ như bàn cờ | "Xanh lá và trắng xen kẽ giống bàn cờ nhé!" |
| 5 | Ba hàng cam, xanh lá, vàng | "Ba hàng ba màu: cam, xanh lá, vàng." |
| 6 🏆 | 9 ô lẫn lộn | "Thử thách! Con nhìn thật kỹ từng ô nhé!" |

- Bé chọn màu ở bảng 6 màu (Cú đọc tên màu), rồi chạm vào ô để tô. Tô sai thì chạm lại để tô màu khác (không có "sai").
- Tô đúng hết 9 ô thì qua màn. Nút 💡 Gợi ý nhấp nháy **một ô đang khác mẫu**.
- Sửa so với bản nháp cũ: không có âm báo lỗi khi chưa chọn màu; ô trắng có viền xám; mẫu có ô giữa giống màu đã học ở R3 thì Cú nhắc "ô giữa".

### R5. Xoay tầng (5 màn)
| Màn | Bé làm gì | Xong khi |
|---|---|---|
| 1. Xoay thử | Khối đã giải, có 4 mũi tên xoay tầng (bảng mục 3.2). Bé bấm thoải mái, mỗi lần bấm Cú đọc tên cách xoay | Đã thử đủ 4 kiểu xoay |
| 2. Đưa về như cũ (1 nước) | Cú xoay **1 tầng** (bé xem hoạt ảnh). "Con xoay ngược lại để khối về như cũ nhé!" | Đưa về như cũ 3 lần (mỗi lần một kiểu xoay khác nhau) |
| 3. Đưa về như cũ (2 nước) | Cú xoay **2 nước** (ví dụ: mặt phải lên, rồi tầng trên sang trái). Cú nhắc: "Cái gì làm sau thì gỡ trước nhé!" | Đưa về như cũ 3 lần |
| 4. Làm giống hình | Bên cạnh khối có **hình mẫu nhỏ** (khối sau 1 nước xoay). Bé chọn đúng mũi tên để khối giống hình | Đúng 4 hình |
| 5 🏆 Đưa về như cũ (3 nước) | Như màn 3 nhưng 3 nước, ẩn gợi ý | Đưa về như cũ 2 lần |

- Bé xoay sai (khối rối thêm) thì **không bị phạt**. Có nút **↩ Lùi một nước** và **🔄 Làm lại** (về đúng thế khối Cú vừa xáo).
- Gợi ý bậc 3 (nhấp nháy) chỉ **mũi tên đúng tiếp theo**: app tự tính, vì khối chỉ bị xáo tối đa 3 nước bằng 4 kiểu xoay.
- Cú đếm số nước bé đã đi; đưa về như cũ bằng **đúng số nước** thì có thêm câu khen "Giỏi quá, con đi ít nước nhất luôn!" (không bắt buộc).

---

## 5. Giai đoạn 2: R6 Giải Rubik 2x2 cùng Cú (khối thật)

Chỉ làm sau khi bé chơi thử xong giai đoạn 1 và bố mẹ đã có khối 2x2. Thẻ R6 hiện "Sắp có" cho đến lúc đó.

**Cách học:** trên màn hình là khối 2x2 3D (cùng cách vẽ). Cú **làm mẫu từng nước** bằng hoạt ảnh và lời nói; bé cầm khối thật **làm theo**. App không nhìn thấy khối thật, nên sau mỗi bước bé bấm:
- **✅ Con làm được rồi** → sang bước tiếp.
- **😕 Khối của con khác hình** → Cú: "Không sao! Mình xem lại bước này nhé", rồi phát lại chậm hơn. Có nút xem lại từng nước.

**Ba bước (phương pháp cho người mới, chỉ dùng 4 kiểu xoay của R5):**

| Bước | Mục tiêu | Cách làm | Câu nhớ cho bé |
|---|---|---|---|
| 1. Mặt trắng | 4 góc trắng ở dưới, đúng màu cạnh | Đặt góc trắng ở tầng trên ngay phía trên chỗ của nó, **lặp "Phải lên – Trên sang trái – Phải xuống – Trên sang phải"** cho đến khi góc vào đúng chỗ. Làm cho đủ 4 góc | "Lên – trái – xuống – phải" |
| 2. Mặt vàng | Mặt trên toàn màu vàng | Lặp **"Sune"**: Phải lên – Trên sang trái – Phải xuống – Trên sang trái – Phải lên – Trên sang trái 2 lần – Phải xuống. Cú chỉ cách cầm khối trước mỗi lần lặp | "Bài hát Mặt Trời" (7 nước) |
| 3. Đổi chỗ góc | Cả khối về như cũ | Công thức đổi chỗ 2 góc. Bước này khó, **bố mẹ làm cùng bé**; Cú nói rõ "Bước này mình làm cùng bố mẹ nhé" | — |

- Xong bước 2 (mặt vàng) đã được khen lớn: "Con làm được hai mặt rồi!". Bước 3 là phần thưởng thêm.
- Có trang "Hướng dẫn cho bố mẹ" ở Góc bố mẹ: cách cầm khối, ý nghĩa các bước, cách xáo khối cho bé tập.

---

## 6. Kỹ thuật

| Hạng mục | Lựa chọn |
|---|---|
| Mô hình khối | `rubik-model.js`, hàm thuần: khối 3x3 (và 2x2 cho giai đoạn 2) lưu dạng 54 ô màu (2x2: 24 ô). Các nước xoay U, U', R, R' (giai đoạn 2 thêm đủ 12 nước cho phần làm mẫu). Có hàm "đã giải chưa", "xáo N nước", "nước ngược", "tìm lời giải ngắn nhất ≤ 3 nước" (cho gợi ý R5) |
| Vẽ khối | `rubik-view.js`: CSS 3D (`transform-style: preserve-3d`), mỗi ô nhỏ là một phần tử; xoay tầng bằng cách gom các ô của tầng vào một khối quay. Tôn trọng chế độ giảm chuyển động (reduced motion) |
| Nội dung | `rubik-content.js`: bài, màn, câu thoại (có mã câu như phần cờ). MP3 tạo bằng `scripts/gen-audio.py` như hiện tại |
| Trò tô màu | Viết lại từ `app/js/legacy/rubik-game.js` theo kiểu module mới (giữ 6 mẫu) |
| Lưu tiến độ | Cùng chỗ với các bài cờ (localStorage `beHocCo`), mã bài `rubik-colors`, `rubik-opposite`, `rubik-centers`, `rubik-paint`, `rubik-turns` (giai đoạn 2: `rubik-2x2`). Lưu thêm tab đang chọn (Cờ vua / Rubik) |
| Offline | Thêm file mới vào `sw.js`, test kiểm tra đủ như hiện tại |

**Test bắt buộc cho mô hình khối:**

| # | Kiểm tra |
|---|---|
| M1 | Mỗi nước xoay lặp 4 lần thì khối về như cũ |
| M2 | Một nước rồi nước ngược của nó thì khối về như cũ |
| M3 | "Phải lên – Trên sang trái – Phải xuống – Trên sang phải" lặp **6 lần** thì khối về như cũ (tính chất đã biết của chuỗi này) |
| M4 | "Sune" lặp **6 lần** thì khối về như cũ |
| M5 | Ô giữa không bao giờ đổi chỗ sau bất kỳ chuỗi xoay nào |
| M6 | Mỗi màu luôn có đúng 9 ô (2x2: 4 ô) sau bất kỳ chuỗi xoay nào |
| M7 | Xáo N nước (N ≤ 3) rồi đi theo lời giải ngắn nhất thì khối về như cũ, và lời giải không dài hơn N |

---

## 7. Tiêu chí nghiệm thu (giai đoạn 1)

| ID | Tiêu chí | Ưu tiên |
|---|---|---|
| RA01 | Trang chủ chuyển được giữa ♟ Cờ vua và 🧊 Rubik; tab được nhớ khi mở lại app | Must |
| RA02 | R1: chạm mặt nào Cú đọc đúng tên màu mặt đó; tìm được mặt bị khuất bằng nút xoay khối | Must |
| RA03 | R2: chỉ chấp nhận đúng màu đối diện; khối xoay cho thấy hai mặt đối nhau | Must |
| RA04 | R3: chỉ ô giữa được tính đúng; "Mặt này màu gì?" đúng theo ô giữa kể cả khi khối rối | Must |
| RA05 | R4: tô đủ 9 ô đúng mẫu thì qua màn; không có âm báo lỗi | Must |
| RA06 | R5: mỗi mũi tên xoay đúng tầng, đúng chiều; xáo N nước và đưa về như cũ được; gợi ý chỉ đúng mũi tên tiếp theo | Must |
| RA07 | Bộ test mô hình khối M1–M7 đạt | Must |
| RA08 | Khối 3D không bị méo khi xoay máy; mũi tên và nút ≥ 64px trên máy tính bảng | Must |
| RA09 | Chạm loạn khi tầng đang quay: không quay chồng, không hỏng khối | Must |
| RA10 | Mọi câu thoại Rubik có giọng đọc (giọng máy hoặc MP3) và chạy được offline | Must |

---

## 8. Kế hoạch

| Mốc | Nội dung | Điều kiện qua mốc |
|---|---|---|
| R-0 | Chốt spec này | Bạn duyệt |
| R-1 | Mô hình khối + test M1–M7, khối 3D, tab Cờ vua / Rubik, bài R1, R2, R3 | RA01–RA04, RA07–RA10 |
| R-2 | Bài R4 (tô màu), R5 (xoay tầng) | RA05, RA06 |
| R-3 | Cho bé chơi thử R1–R5 | Bé tự chơi được, không quá khó |
| R-4 | Giai đoạn 2: R6 Giải 2x2 với khối thật | Sau khi bạn duyệt lại phần này |

---

## 9. Câu hỏi cần bạn quyết định

| # | Câu hỏi | Mình đề xuất |
|---|---|---|
| 1 | Rubik đặt ở đâu trên trang chủ? | **Hàng chọn ♟ Cờ vua / 🧊 Rubik** ở trên cùng (hai lộ trình riêng, không xen nhau) |
| 2 | Có làm giai đoạn 2 (giải 2x2 với khối thật) không? | **Có, nhưng sau** khi bé chơi thử R1–R5 và nhà đã có khối 2x2 |
| 3 | Xoay khối bằng nút mũi tên hay vuốt? | **Nút mũi tên là chính**, vuốt là phụ (bé 5 tuổi vuốt 3D hay xoay nhầm) |
| 4 | Bé đã có khối Rubik thật chưa (3x3 hay 2x2)? | Giai đoạn 1 không cần; giai đoạn 2 cần **khối 2x2** loại xoay nhẹ |
| 5 | Màu theo bảng chuẩn quốc tế (trắng trên, xanh lá trước, đỏ phải)? | **Có**, vì khối Rubik bán ở Việt Nam hầu hết theo bảng màu này |
