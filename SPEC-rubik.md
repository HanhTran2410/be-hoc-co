# Bé Học Rubik — Đặc tả (Spec) v0.3

> Trạng thái: **ĐÃ CHỐT v0.3** (2026-12-03). Đã xong mốc R-1 (0.8.0: mô hình khối, khối CSS 3D, tab Cờ vua / Rubik, R1–R3) và R-2 (0.9.0: R4 tô mặt, R5 xoay tầng). Còn: R-3 cho bé chơi thử.
> Đây là phần mở rộng của app **Bé Học Cờ** (spec chính: [SPEC.md](SPEC.md), v0.7). Mọi nguyên tắc chung ở SPEC.md (bạn Cú, giọng đọc, chạm không kéo, nút ≥ 64px, không có "thua", offline, Góc bố mẹ, lưu trên máy) áp dụng nguyên cho phần Rubik. File này chỉ ghi những gì **riêng** cho Rubik.

---

## 0. Lịch sử thay đổi

### v0.3 (2026-12-03)
| # | Thay đổi | Lý do |
|---|---|---|
| 1 | **Chọn kiểu khối C "Giấy phẳng"**: khối dựng bằng CSS 3D, không dùng thư viện (mục 6.4) | Bạn chọn sau khi bấm thử 3 kiểu trên trang xem thử (A. Kẹo dẻo, B. Khối thật — cả hai dùng three.js / WebGL; C. Giấy phẳng — CSS 3D). C nhẹ nhất, chạy cả máy cũ, hợp phong cách bàn cờ hiện tại |

### v0.2 (theo review v0.1)
| # | Thay đổi | Lý do |
|---|---|---|
| 1 | **Bỏ R6 (giải 2x2) khỏi spec này.** Phần giải 2x2 sẽ có spec riêng (`SPEC-rubik-2x2.md`) với thuật toán, trạng thái đầu vào / đầu ra từng bước và test trên các thế khối thật | Review đúng: v0.1 chưa nói đủ điều kiện đầu vào, cách nhận biết góc đúng chỗ / đúng hướng, và bước 3 chưa có công thức. Đây là cả một tính năng riêng |
| 2 | **Mô hình khối theo toạ độ 3D** (mục 6.1): mỗi ô màu có vị trí và hướng trong không gian; xoay tầng = quay các ô của tầng đó 90°. Khối luôn là khối Rubik có thật | Tránh trạng thái "không thể có" khi đổi màu từng mặt riêng lẻ |
| 3 | **Tách hướng nhìn và trạng thái khối** (mục 3.2): xoay cả khối chỉ đổi hướng nhìn, không đổi khối. **Ở bài R5 không xoay hướng nhìn**, nên tầng trên luôn ở trên, mặt phải luôn bên phải | Tránh lẫn lộn "U là tầng trên màn hình hay tầng trắng" |
| 4 | Định nghĩa chính xác 4 kiểu xoay (mục 3.3) | Để logic, giao diện, kiểm thử hiểu như nhau |
| 5 | R1: xoay khối không giới hạn, gợi ý bằng mũi tên xoay nhấp nháy. R2: hình nhỏ hai mặt đối diện nối bằng mũi tên. R3: sửa lời thoại ô giữa. R4: nói rõ tô lại, làm lại, gợi ý, khi hoàn thành. R5: định nghĩa "nước", BFS, Lùi một nước | Review mục P1 |
| 6 | Thêm test M8–M12 (mục 6.3), thêm RA11–RA12 (thử với bé) | Review mục 4, P1.6 |
| 7 | Code Rubik nằm trong thư mục riêng `app/js/rubik/`, mô hình khối không phụ thuộc giao diện | Review mục 4 |

**Góp ý chưa làm theo (và lý do):**
- *Nút bật/tắt tiếng riêng cho Rubik:* không cần, nút 🔊 trên thanh trên cùng đã dùng chung cho cả app.
- *Module tiến độ riêng `rubik-progress.js`:* không cần, `storage.js` đã lưu từng màn của mọi bài (mảng `levelsDone`), Rubik dùng chung.
- *Thẻ "Sắp có" không cho bấm:* giữ như phần cờ (bé chạm thì Cú nói "Quân này bạn Cú đang chuẩn bị"), không tạo lối vào bài chưa có. Ở v0.2 không còn thẻ R6.
- *M9, M10:* trùng với M6 (số ô mỗi màu) và M1 (xoay 4 lần), không thêm.
- *RA13, RA14:* trùng với RA08 (nút ≥ 64px) và RA09 (chạm loạn); gộp lại.

---

## 1. Ý tưởng

Bé 5–6 tuổi **làm quen khối Rubik** từng bước nhỏ trên màn hình: biết 6 màu, biết mặt nào đối diện mặt nào, biết ô giữa cho biết màu của mặt, biết nhìn kỹ và tô giống mẫu, rồi biết **xoay một tầng** và **xoay ngược lại để đưa về như cũ**.

Không dạy giải Rubik ở spec này. Giải 3x3 thường hợp từ 7–8 tuổi; giải 2x2 (với khối thật, có bố mẹ cùng làm) sẽ là spec riêng sau khi bé chơi thử phần này.

**Thông điệp:** "Bé chơi Rubik cùng bạn Cú: nhìn màu, xoay một tầng, đưa về như cũ."

---

## 2. Phạm vi

| Có | Không có (ở spec này) |
|---|---|
| 5 bài trên màn hình: R1 Màu Rubik, R2 Mặt đối diện, R3 Ô giữa, R4 Tô mặt giống mẫu, R5 Xoay tầng. Chỉ khối 3x3. Không cần khối thật | Giải 2x2 hay 3x3, đo thời gian, xoay 180°, xoay tầng giữa, vuốt để xoay tầng, camera nhận màu khối thật |

---

## 3. Quy ước chung

### 3.1. Màu và tư thế ban đầu (bảng màu chuẩn quốc tế)
| Mặt (theo khối) | Màu | Đối diện với |
|---|---|---|
| Trên | ⬜ Trắng | 🟨 Vàng (dưới) |
| Trước | 🟩 Xanh lá | 🟦 Xanh dương (sau) |
| Phải | 🟥 Đỏ | 🟧 Cam (trái) |

- Mỗi màn bắt đầu với khối ở **tư thế chuẩn**: trắng trên, xanh lá trước, đỏ phải. Hướng nhìn ban đầu: chéo từ trên xuống, thấy 3 mặt trên, trước, phải.
- Tên màu Cú đọc: "màu trắng", "màu vàng", "màu đỏ", "màu cam", "màu xanh dương", "màu xanh lá".
- Mẹo cho bé: **"Trắng – Vàng, Đỏ – Cam, Xanh – Xanh"** là 3 cặp đối diện.
- Màu dùng mã màu ở bản nháp cũ (`app/js/legacy/rubik-game.js`); ô trắng có viền xám để thấy rõ trên nền sáng.

### 3.2. Hướng nhìn và trạng thái khối là hai thứ riêng
| | Là gì | Đổi khi nào | Ảnh hưởng tới khối? |
|---|---|---|---|
| **Trạng thái khối** (`cube`) | Màu của từng ô trên khối | Chỉ khi **xoay một tầng** (bé bấm mũi tên cong, hoặc Cú xáo khối) | Có |
| **Hướng nhìn** (`view`) | Góc nhìn khối trên màn hình (quay ngang, lật dọc) | Khi bé bấm **nút xoay khối ◀ ▶ ▲ ▼** (mỗi lần quay 90°), hoặc Cú xoay cho bé xem | **Không**, khối giữ nguyên |

- Nút ◀ ▶ quay khối quanh trục đứng; ▲ ▼ lật khối quanh trục ngang. Có hoạt ảnh khoảng 0,4 giây. Bé xoay **không giới hạn số lần**.
- **Ở bài R5 (xoay tầng) không có nút xoay khối:** khối luôn ở hướng nhìn ban đầu, nên "tầng trên" trên màn hình luôn là tầng có ô giữa trắng, "mặt phải" luôn là mặt có ô giữa đỏ.
- Ở R1–R3, bé xoay hướng nhìn nhưng **không xoay tầng**; chỉ Cú xoay tầng khi xáo khối, và lúc đó khối được đưa về hướng nhìn ban đầu trước.
- Tên các mặt trong code (U, F, R, D, B, L) luôn theo **khối** (theo ô giữa), không theo màn hình.

### 3.3. Bốn kiểu xoay tầng (chỉ dùng ở R3 lúc Cú xáo khối, và R5)
Mỗi kiểu xoay là **một nước = quay 90°**. Không có xoay 180° (bé muốn quay 180° thì bấm 2 lần = 2 nước).

| Tên bé nghe | Mã | Định nghĩa chính xác | Nhìn thấy trên màn hình (hướng nhìn ban đầu) |
|---|---|---|---|
| "Tầng trên quay sang trái" | `U` | Tầng trên quay 90° **theo chiều kim đồng hồ khi nhìn từ trên xuống** | Hàng trên của mặt trước (xanh lá) chạy sang **trái**, sang mặt cam |
| "Tầng trên quay sang phải" | `U'` | Ngược lại với `U` | Hàng trên của mặt trước chạy sang **phải**, sang mặt đỏ |
| "Mặt phải quay lên" | `R` | Tầng phải quay 90° **theo chiều kim đồng hồ khi nhìn từ bên phải vào** | Cột phải của mặt trước chạy **lên trên**, sang mặt trắng |
| "Mặt phải quay xuống" | `R'` | Ngược lại với `R` | Cột phải của mặt trước chạy **xuống dưới**, sang mặt vàng |

Đây là quy ước ký hiệu chuẩn của cộng đồng Rubik (WCA). `U` và `U'` là hai nước khác nhau; `R` và `R'` cũng vậy.

- Mũi tên cong to đặt sát tầng đó: hai mũi tên ở cạnh tầng trên (◀ trái, ▶ phải), hai mũi tên ở cạnh mặt phải (▲ lên, ▼ xuống). Mỗi nút ≥ 64px.
- Hoạt ảnh tầng quay khoảng 0,3 giây. Trong lúc quay, mọi nút bị khoá: chạm thêm không quay chồng (RA09).
- Chế độ giảm chuyển động (reduced motion) của máy: bỏ hoạt ảnh, khối đổi trạng thái ngay.
- Bé **không học ký hiệu chữ cái**. Cú chỉ nói bằng lời và chỉ bằng mũi tên.

### 3.4. Phản hồi và gợi ý
Giống SPEC chính mục 5.6: không âm báo lỗi; sai lần 1 Cú nhắc nhẹ; sai lần 2 Cú nhắc lại cách làm; sai lần 3 trở đi nhấp nháy chỗ đúng; 15 giây không chạm thì Cú nhắc. Có nút 💡 Gợi ý ở mọi màn. Chạm vào Cú thì nghe lại câu vừa nói.

### 3.5. Thương hiệu
Không dùng logo hay hình ảnh thương hiệu Rubik's; chữ "Rubik" chỉ dùng để gọi tên đồ chơi.

---

## 4. Nội dung bài học

Trên trang chủ có hàng chọn ở trên cùng: **♟ Cờ vua | 🧊 Rubik**. Chọn 🧊 Rubik thì hiện 5 thẻ R1 → R5, mỗi thẻ có ⭐ tiến độ như các bài cờ. App nhớ tab đang chọn.

### R1. Màu Rubik (2 màn)
| Màn | Bé làm gì | Cú nói | Xong khi |
|---|---|---|---|
| 1. Sáu màu | Khối đã giải. Bé xoay khối bằng ◀ ▶ ▲ ▼ và **chạm vào một mặt** để nghe tên màu. Bên cạnh có 6 ô màu, sáng lên khi bé đã chạm màu đó | "Đây là khối Rubik. Rubik có sáu mặt, mỗi mặt một màu. Con chạm vào từng mặt để nghe tên màu nhé! Muốn xem mặt khác thì con bấm mũi tên." | Đã chạm đủ 6 màu |
| 2. Tìm màu | Cú gọi lần lượt 6 màu, thứ tự ngẫu nhiên: "Con chạm vào mặt **màu cam** nhé!". Mặt đó có thể đang ở phía sau | Mặt đang bị khuất mà bé chạm sai 2 lần: "Mặt màu cam đang trốn ở đằng sau. Con bấm mũi tên để xoay khối nhé!" và **nút xoay khối đúng hướng nhấp nháy** | Tìm đúng 6 màu |

### R2. Mặt đối diện (2 màn)
| Màn | Bé làm gì | Xong khi |
|---|---|---|
| 1. Ba cặp bạn | Với mỗi cặp: bên cạnh khối hiện **hình nhỏ hai mặt** (ví dụ ô trắng ở trên, ô vàng ở dưới) **nối bằng mũi tên hai đầu**. Cú: "Trắng ở trên, vàng ở dưới. Hai mặt này là bạn đối diện." Khối lật chậm cho bé thấy mặt vàng nằm ở phía bên kia. Rồi bé chạm vào mặt vàng trên khối | Đã làm đủ 3 cặp |
| 2. Đố vui | Cú chỉ một màu (ô màu to): "Mặt nào là bạn đối diện của **màu đỏ**?". Bé chọn 1 trong 3 ô màu (đáp án đúng + 2 màu khác, không có chính màu đỏ). Chọn xong, khối xoay cho thấy hai mặt nằm đối nhau | Đúng 6 câu (mỗi màu 1 câu) |

### R3. Ô giữa (2 màn)
| Màn | Bé làm gì | Xong khi |
|---|---|---|
| 1. Ô giữa | Khối đã giải, hướng nhìn ban đầu. Cú xoay vài tầng cho khối rối (bé xem hoạt ảnh). Cú: **"Con nhìn ô giữa nhé. Khi mình xoay các tầng, ô giữa vẫn ở nguyên chỗ trên mặt đó."** Bé chạm vào **ô giữa** của mặt trước, rồi mặt trên, rồi mặt phải | Chạm đúng 3 ô giữa |
| 2. Mặt này màu gì? | Khối đang rối. Một mặt có viền sáng. Cú: "Mặt này là mặt màu gì? Con nhìn ô giữa nhé!". Bé chọn màu ở bảng 6 màu; đúng là màu của ô giữa. Làm với 4 mặt khác nhau; Cú tự xoay khối để đổi mặt có viền | Đúng 4 câu |

### R4. Tô mặt giống mẫu (6 màn)
Dùng lại 6 mẫu ở bản nháp cũ:

| Màn | Mẫu | Cú nói |
|---|---|---|
| 1 | Cả mặt màu đỏ | "Con tô cả mặt thành màu đỏ nhé!" |
| 2 | Sọc ngang xanh dương, vàng, xanh dương | "Xanh dương, vàng, xanh dương nhé." |
| 3 | Dấu cộng màu đỏ trên nền trắng | "Con tô hình dấu cộng màu đỏ nhé!" |
| 4 | Xanh lá, trắng xen kẽ như bàn cờ | "Xanh lá và trắng xen kẽ giống bàn cờ nhé!" |
| 5 | Ba hàng cam, xanh lá, vàng | "Ba hàng ba màu: cam, xanh lá, vàng." |
| 6 🏆 | 9 ô lẫn lộn | "Thử thách! Con nhìn thật kỹ từng ô nhé!" |

- Màn hình: mẫu nhỏ bên trái, mặt 3x3 to để tô bên phải, bảng 6 màu ở dưới. Đây là mặt phẳng 2D, không phải khối 3D.
- Bé chọn màu (Cú đọc tên màu), rồi chạm ô để tô. **Tô lại thoải mái, không giới hạn**: chạm ô đã tô bằng màu khác thì đổi màu. Chưa chọn màu mà chạm ô thì Cú nhắc "Con chọn một màu ở dưới trước nhé!", không có âm báo lỗi.
- Nút **🔄 Làm lại** xoá cả mặt.
- Nút **💡 Gợi ý**: mỗi lần bấm nhấp nháy **một** ô đang khác mẫu, kèm Cú nói màu đúng của ô đó ("Ô này màu vàng nhé").
- Tô đúng đủ 9 ô: Cú khen, hiện bảng thắng màn với nút **"Màn tiếp ▶"** như các bài cờ (không tự chuyển màn).

### R5. Xoay tầng (5 màn)
Không có nút xoay khối (mục 3.2). Có 4 mũi tên xoay tầng (mục 3.3), nút **↩ Lùi một nước**, **🔄 Làm lại**, **💡 Gợi ý**.

| Màn | Bé làm gì | Xong khi |
|---|---|---|
| 1. Xoay thử | Khối đã giải. Bé bấm thoải mái; mỗi lần bấm Cú đọc tên cách xoay ("Tầng trên quay sang trái") | Đã thử đủ 4 kiểu xoay |
| 2. Đưa về như cũ (1 nước) | Cú xoay **1 nước** (bé xem hoạt ảnh). "Con xoay ngược lại để khối về như cũ nhé!" | Đưa về như cũ 3 lần, mỗi lần một kiểu xoay khác |
| 3. Đưa về như cũ (2 nước) | Cú xoay **2 nước**. Cú nhắc: "Cái gì làm sau thì gỡ trước nhé!" | Đưa về như cũ 3 lần |
| 4. Làm giống hình | Khối đã giải. Bên cạnh có **hình mẫu nhỏ** (khối sau 1 nước, cùng hướng nhìn). Bé chọn đúng mũi tên để khối giống hình | Đúng 4 hình (mỗi kiểu xoay một hình) |
| 5 🏆 Đưa về như cũ (3 nước) | Như màn 3 nhưng 3 nước; chỉ hiện gợi ý khi bé bấm 💡 | Đưa về như cũ 2 lần |

**Quy định chi tiết:**
- **Một nước** = một lần bấm mũi tên = quay 90°. Cú xáo bằng chuỗi N nước ngẫu nhiên trong 4 kiểu xoay, không có hai nước liền nhau triệt tiêu nhau (ví dụ `U` rồi `U'`), và khối sau khi xáo **không** được trùng khối đã giải.
- **Lời giải ngắn nhất** (cho gợi ý): tìm theo chiều rộng (BFS) trên 4 kiểu xoay, độ sâu tối đa **5** (để vẫn gợi ý được khi bé đã xoay sai thêm 1–2 nước). Nếu bé đã rối quá 5 nước so với khối đã giải, gợi ý chuyển thành: "Mình bấm 🔄 Làm lại nhé!".
- **Gợi ý bậc 3 / nút 💡**: nhấp nháy **mũi tên đúng tiếp theo** (nước đầu tiên của lời giải ngắn nhất).
- **↩ Lùi một nước**: trả khối về **đúng trạng thái ngay trước** nước vừa bấm (lưu danh sách trạng thái, không phải xoay ngược). Chỉ lùi được nước của bé, không lùi qua nước Cú xáo.
- **🔄 Làm lại**: về đúng khối Cú vừa xáo của lần đó.
- Bé xoay sai (khối rối thêm) thì **không bị phạt**, không âm báo lỗi. Đưa về như cũ bằng **đúng số nước tối thiểu** thì Cú khen thêm "Giỏi quá, con đi ít nước nhất luôn!".
- R5 là bài quan trọng nhất: hoạt ảnh tầng quay phải dễ nhìn (tầng đang quay có viền sáng), Cú đọc chậm, chạm vào Cú để nghe lại hướng dẫn.

---

## 5. (Đã tách) Giải Rubik 2x2

**Cập nhật 2026-12-03:** thay bằng phần **giải Rubik 3x3 theo từng tầng** trên màn hình, đặc tả ở [SPEC-rubik-tang.md](SPEC-rubik-tang.md) (bản nháp). Ý cũ: viết `SPEC-rubik-2x2.md` sau khi bé chơi thử R1–R5, gồm: thuật toán từng bước cho người mới, trạng thái khối trước / sau mỗi bước, cách bé xác nhận đã làm xong, và test thuật toán trên mọi thế khối 2x2 (khối 2x2 có khoảng 3,7 triệu thế, kiểm tra hết bằng máy được).

---

## 6. Kỹ thuật

### 6.1. Mô hình khối (`app/js/rubik/rubik-model.js`, hàm thuần, không đụng giao diện)
- Đặt khối 3x3 trong hệ toạ độ: mỗi viên nhỏ có toạ độ `(x, y, z)` với mỗi số là −1, 0 hoặc 1. Trục: `x` sang phải (mặt R ở x = 1), `y` lên trên (mặt U ở y = 1), `z` về phía người nhìn (mặt F ở z = 1).
- Khối gồm **54 ô màu**. Mỗi ô màu lưu: vị trí viên `(x, y, z)`, **hướng mặt** (một trong 6 hướng ±x, ±y, ±z) và màu.
- **Xoay tầng** = chọn các ô có toạ độ nằm trong tầng đó (ví dụ `R`: các ô có x = 1), rồi quay **cả vị trí lẫn hướng mặt** của chúng 90° quanh trục tương ứng. Chiều quay theo mục 3.3.
- Nhờ cách này, khối sau mọi chuỗi xoay luôn là khối Rubik có thật: tâm luôn 1 màu, cạnh luôn đúng 2 màu, góc luôn đúng 3 màu.
- Để vẽ và để so sánh, có hàm chuyển khối sang dạng **"6 mặt × 9 ô"** theo thứ tự cố định (mặt U, F, R, D, B, L; mỗi mặt đọc từ trái sang phải, trên xuống dưới khi nhìn thẳng vào mặt đó).
- Hàm có sẵn: `solved()`, `move(cube, m)`, `inverse(m)`, `isSolved(cube)`, `scramble(n, rand)`, `shortestSolution(cube, maxDepth)`, `faces(cube)`, `centerColor(cube, face)`.

### 6.2. Giao diện và cấu trúc thư mục
```
app/js/rubik/
├─ rubik-model.js     # mô hình khối (6.1), không phụ thuộc giao diện — test bằng node --test
├─ rubik-view.js      # vẽ khối CSS 3D (kiểu C, mục 6.4); hướng nhìn (view) giữ riêng; hoạt ảnh xoay khối / xoay tầng
├─ rubik-lessons.js   # điều khiển từng màn R1–R5 (nhận chạm, kiểm tra đúng sai, gợi ý)
├─ rubik-paint.js     # bài R4 tô mặt giống mẫu (viết lại từ bản nháp cũ)
└─ rubik-content.js   # danh sách bài, màn, câu thoại (có mã câu)
```
- `rubik-view.js` chỉ **đọc** trạng thái khối từ model để vẽ; không tự sửa khối. Xoay tầng: view chạy hoạt ảnh, xong thì vẽ lại theo khối mới do model tính.
- Lưu tiến độ: dùng chung `storage.js` (đã lưu từng màn), mã bài `rubik-colors`, `rubik-opposite`, `rubik-centers`, `rubik-paint`, `rubik-turns`. Lưu thêm tab đang chọn ở trang chủ.
- Câu thoại có MP3 (Piper) như phần cờ; thêm file mới vào `sw.js` để chạy offline, test đóng gói kiểm tra đủ.
- Kiểm tra trên Safari iPad và Chrome Android, cả màn hình ngang và dọc (CSS 3D có khác biệt giữa trình duyệt).

### 6.3. Test bắt buộc cho mô hình khối
| # | Kiểm tra |
|---|---|
| M1 | Mỗi kiểu xoay lặp 4 lần thì khối về như cũ |
| M2 | Một nước rồi nước ngược của nó thì khối về như cũ |
| M3 | `R U R' U'` lặp **6 lần** thì khối về như cũ |
| M4 | "Sune" `R U R' U R U U R'` lặp **6 lần** thì khối về như cũ |
| M5 | Ô giữa của mỗi mặt không đổi sau bất kỳ chuỗi xoay nào |
| M6 | Mỗi màu luôn có đúng 9 ô sau bất kỳ chuỗi xoay nào |
| M7 | Xáo N nước (N ≤ 3) rồi đi theo `shortestSolution` thì khối về như cũ; lời giải không dài hơn N |
| M8 | Xoay hướng nhìn (view) không làm thay đổi trạng thái khối |
| M9 | Kiểm tra chiều xoay đúng quy ước mục 3.3: sau `U`, hàng trên của mặt trước mang màu cũ của mặt phải (đỏ), tức các ô xanh lá đã chạy sang trái; sau `R`, cột phải của mặt trên mang màu cũ của mặt trước (xanh lá) |
| M10 | Lùi một nước trả về đúng trạng thái ngay trước đó (so sánh toàn bộ 54 ô) |
| M11 | Khối hợp lệ sau mọi chuỗi xoay ngẫu nhiên (thử 1.000 chuỗi): mỗi góc có 3 màu khác nhau thuộc đúng bộ màu của một góc trên khối đã giải, mỗi cạnh có 2 màu thuộc đúng một cạnh |
| M12 | Xáo khối không bao giờ ra khối đã giải, không có hai nước liền nhau triệt tiêu nhau |

M3 và M4 kiểm tra vài chuỗi cụ thể đã biết kết quả; M9 và M11 kiểm tra chiều xoay và tính hợp lệ tổng quát.

### 6.4. Kiểu khối đã chọn: C. Giấy phẳng (CSS 3D)
- **Không dùng thư viện** (không three.js, không WebGL). Khối gồm 27 viên, mỗi viên là một phần tử có 6 mặt; mặt hướng ra ngoài là ô màu, mặt trong màu thân khối.
- **Thân khối** màu than `#2b2b2b`. **Ô màu** bo góc khoảng 9px, viền thân 4px quanh mỗi ô, có lớp sáng chéo nhẹ ở góc trên trái (gradient trắng 35% → trong suốt) để ô trông như được chiếu sáng.
- **Góc nhìn ban đầu:** `perspective: 900px`, khối nghiêng `rotateX(-28deg) rotateY(-38deg)`, thấy 3 mặt trên, trước, phải. Nền khung khối màu kem nhạt `#fdf3e1`.
- **Xoay khối (hướng nhìn):** quay 90° mỗi lần bấm, 0,45 giây, đường cong êm (`cubic-bezier(.3,.7,.3,1)`). Lật lên / xuống (▲ ▼) cùng cách.
- **Xoay tầng:** các viên của tầng quay 90° trong 0,32 giây (`cubic-bezier(.3,.6,.3,1)`) quanh tâm khối; xong thì mô hình (6.1) tính trạng thái mới và vẽ lại các viên ở vị trí mới (không để sai số cộng dồn). Tầng đang quay có viền sáng.
- **Kích thước:** cạnh mỗi viên khoảng 17% bề ngang khung; khối tự co theo màn hình (máy tính bảng ngang / dọc, điện thoại).
- Chế độ giảm chuyển động: bỏ hoạt ảnh, đổi ngay.
- Đã thử trên trang xem thử: chiều xoay của hình vẽ khớp mô hình (sau "Tầng trên quay sang trái", hàng trên mặt trước thành màu đỏ).

---

## 7. Tiêu chí nghiệm thu

| ID | Tiêu chí | Ưu tiên |
|---|---|---|
| RA01 | Trang chủ chuyển được giữa ♟ Cờ vua và 🧊 Rubik, không làm hỏng bố cục phần cờ; tab được nhớ khi mở lại app | Must |
| RA02 | R1: chạm mặt nào Cú đọc đúng tên màu mặt đó (theo hướng nhìn hiện tại); tìm được mặt bị khuất bằng nút xoay khối; gợi ý nhấp nháy đúng nút xoay | Must |
| RA03 | R2: có hình hai mặt đối diện nối mũi tên; chỉ chấp nhận đúng màu đối diện | Must |
| RA04 | R3: chỉ ô giữa được tính đúng; "Mặt này màu gì?" đúng theo ô giữa kể cả khi khối rối | Must |
| RA05 | R4: tô lại thoải mái; Làm lại xoá cả mặt; gợi ý nhấp nháy một ô khác mẫu; đúng 9 ô thì hiện bảng thắng màn; không có âm báo lỗi | Must |
| RA06 | R5: mỗi mũi tên xoay đúng tầng, đúng chiều theo mục 3.3; Lùi một nước, Làm lại đúng; gợi ý chỉ đúng mũi tên tiếp theo | Must |
| RA07 | Bộ test mô hình khối M1–M12 đạt | Must |
| RA08 | Khối 3D không bị méo khi xoay máy; mũi tên, nút, ô màu ≥ 64px trên máy tính bảng | Must |
| RA09 | Chạm loạn (khi tầng đang quay, khi khối đang xoay hướng nhìn, bấm nhiều nút liền): không quay chồng, không hỏng khối, không kẹt | Must |
| RA10 | Mọi câu thoại Rubik có giọng đọc (giọng máy hoặc MP3) và chạy được offline | Must |
| RA11 | Thoát bài giữa chừng rồi vào lại: không mất sao các màn đã xong | Must |
| RA12 | **Thử với bé** (mốc R-3): bé 5 tuổi tự chuyển sang tab Rubik và tự hoàn thành R1–R3 mà không cần bố mẹ hướng dẫn | Must |

---

## 8. Kế hoạch

| Mốc | Nội dung | Điều kiện qua mốc |
|---|---|---|
| R-0 | Chốt spec này | Bạn duyệt |
| R-1 | Mô hình khối + test M1–M12; khối 3D (hướng nhìn, hoạt ảnh); tab Cờ vua / Rubik; bài R1, R2, R3 | RA01–RA04, RA07–RA11. ✅ Bản 0.8.0 |
| R-2 | Bài R4 (tô mặt), R5 (xoay tầng) | RA05, RA06. ✅ Bản 0.9.0 |
| R-3 | Cho bé chơi thử R1–R5 | RA12; ghi lại chỗ bé bị bí |
| R-4 | Viết spec riêng `SPEC-rubik-2x2.md` (nếu muốn làm phần giải 2x2) | Bạn duyệt |

---

## 9. Câu hỏi cần bạn quyết định

| # | Câu hỏi | Mình đề xuất |
|---|---|---|
| 1 | Rubik đặt ở đâu trên trang chủ? | **Hàng chọn ♟ Cờ vua / 🧊 Rubik** ở trên cùng (hai lộ trình riêng) |
| 2 | Xoay khối bằng nút mũi tên hay vuốt? | **Chỉ nút mũi tên** ở bản này (bé 5 tuổi vuốt 3D hay xoay nhầm); thêm vuốt sau nếu cần |
| 3 | Màu theo bảng chuẩn quốc tế (trắng trên, xanh lá trước, đỏ phải)? | **Có**, vì khối Rubik bán ở Việt Nam hầu hết theo bảng màu này |
| 4 | Có muốn làm phần giải 2x2 (spec riêng) sau khi bé chơi thử không? | Quyết định sau mốc R-3 |
| 5 | Kiểu khối 3D | ✅ **Đã chọn C. Giấy phẳng** (CSS 3D, không thư viện) — 2026-12-03 |
