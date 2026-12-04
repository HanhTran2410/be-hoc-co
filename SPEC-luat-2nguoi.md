# SPEC — Luật đặc biệt + Chơi 2 người (v0.2, ĐÃ CHỐT)

Bổ sung cho `SPEC.md` (cờ vua). Hai phần độc lập:
- **Phần A — Bài "Luật đặc biệt"**: dạy những luật bé đang gặp khi "Chơi với Cú" mà chưa được học: **chiếu, cứu Vua, chiếu hết, nhập thành, bắt tốt qua đường, hoà vì hết nước**.
- **Phần B — "Hai bạn chơi"**: ván cờ đầy đủ luật cho 2 người trên **cùng một máy** (chuyền tay / ngồi đối diện).

**Thay đổi so với v0.1 (theo review):** sửa lời giải thích Chiếu / Nhập thành / Hoà; ghi rõ từng nước đạt mục tiêu vào dữ liệu test; tách 3 loại hoà; thêm màn ôn "3 cách cứu Vua"; nhấn mạnh "chỉ ngay lượt này" ở Qua đường; nút Hoà và Gợi ý của ván 2 người; đi lại sau khi kết thúc ván; tách dữ liệu hai chế độ; thêm test L5–L9, LA10–LA14; chia 4 mốc; chốt 3 câu hỏi.

## 1. Hiện trạng

- Bộ luật đầy đủ (`chess-full.js`) đã có và đã kiểm bằng perft. Test sẵn có: chiếu hết, hết nước = hoà, hoà không đủ quân, quân bị ghim, chỉ còn nước cứu Vua khi bị chiếu, nhập thành (đúng chỗ Xe; cấm khi bị chiếu / đi qua ô bị tấn công / mất quyền), qua đường chỉ ngay nước sau, phong cấp 4 lựa chọn.
- **Các loại hoà bộ luật hỗ trợ** (`gameStatus().result`): `stalemate` (hết nước đi mà không bị chiếu), `insufficient` (không đủ quân chiếu hết: chỉ còn hai Vua, hoặc Vua + một Mã / một Tượng). **Không** xét lặp 3 lần, luật 50 nước. Hoà do hai bạn đồng ý chỉ có ở phần B (do giao diện, không phải bộ luật).
- Các bài học hiện có chỉ dạy **cách đi của 6 quân** (màn "Lấy ngôi sao"), bài Bàn cờ, bài Xếp quân. Phong cấp đã có ở Tốt màn 4.
- Vì vậy khi chơi với Cú, bé gặp các nước "lạ" (Vua đi 2 ô, Tốt ăn vào ô trống, Vua tô đỏ, không đi được quân) mà chưa được giải thích.

## 2. Phần A — Bài "Luật đặc biệt"

### 2.1. Vị trí trên trang chủ
Tab Cờ vua giữ thứ tự hiện có, chèn bài luật trước các thẻ chơi:

**Bàn cờ → 6 quân → Xếp quân → ⚠️ Chiếu → 🏁 Chiếu hết → 🏰 Nhập thành → 👻 Qua đường → 🤝 Hoà → Chơi với Cú → 👫 Hai bạn chơi**

(Xếp quân giữ sau 6 quân như hiện tại vì bài đó cần bé biết tên quân.)

| Thẻ | Tên | Số màn |
|---|---|---|
| ⚠️ | Chiếu | 5 (4 màn + 1 màn ôn) |
| 🏁 | Chiếu hết | 3 |
| 🏰 | Nhập thành | 3 |
| 👻 | Qua đường | 2 |
| 🤝 | Hoà | 1 |

- **Luôn mở**, không khoá. Nếu bé chưa học xong 6 quân, lần đầu mở một bài luật Cú nói: "Con học bài này được, nhưng Cú khuyên mình làm quen với các quân cờ trước nhé!" rồi vẫn vào bài.
- Sao, tiến độ, màn hình "thắng màn" dùng chung với các bài quân cờ. Góc bố mẹ có thêm các dòng này trong bảng tiến độ.

### 2.2. Kiểu màn mới: "thế cờ" (`kind: 'rule'`)
- Bàn 8×8 thật, bày sẵn một thế cờ (FEN), **dùng bộ luật đầy đủ** `chess-full.js`. Bé cầm trắng.
- Thao tác giống "Chơi với Cú": chạm quân → chấm xanh các ô đi được (chỉ nước hợp lệ) → chạm ô đích. Nhập thành: chạm Vua, chấm xanh ở ô Vua sẽ tới (g1 / c1), Xe tự nhảy theo.
- Mỗi màn có **mục tiêu** và **danh sách nước đạt mục tiêu** ghi sẵn trong dữ liệu màn (`win: ['a1a8']`), test kiểm tra danh sách này khớp đúng với bộ luật (mục 5). Mục tiêu: `check`, `escape`, `mate`, `castleK`, `castleQ`, `ep`.
  - Đúng → hoạt ảnh + Cú khen → thắng màn.
  - Nước hợp lệ nhưng chưa đúng → quân đi rồi **tự lùi lại**, Cú nói câu gợi ý của màn. Gợi ý tăng dần như SPEC 5.6: lần 2 câu rõ hơn, lần 3 nhấp nháy quân đúng + ô đúng.
  - Nước làm **hết nước** (màn Hoà) → câu riêng giải thích, rồi lùi lại.
- Màn có thể có **nước của Cú trước** (Qua đường) rồi mới tới lượt bé.
- Đầu màn Cú nói câu giới thiệu; nút 🔊 nghe lại, ↩ làm lại màn như các bài khác.

### 2.3. Nội dung các màn (đã chạy thử bằng `chess-full.js` — danh sách nước là toàn bộ nước hợp lệ đạt mục tiêu)

**⚠️ Chiếu**
- Mở bài: "Khi quân bên kia **đang tấn công** Vua, Vua bị **chiếu**! Vua bị chiếu thì con phải **cứu Vua** ngay nhé."

| Màn | Thế (FEN) | Mục tiêu | Nước đạt | Ghi chú |
|---|---|---|---|---|
| 1 | `4k3/8/8/8/8/8/8/R3K3 w - - 0 1` | Chiếu Vua đen | `a1a8` | Chỉ có nước Xe a1 lên a8 mới chiếu; 14 nước còn lại không chiếu |
| 2 | `4r1k1/8/8/8/8/8/8/4K3 w - - 0 1` | Cứu Vua: **chạy** | `e1d1 e1f1 e1d2 e1f2` | Vua trắng tô đỏ; mọi nước hợp lệ đều là chạy |
| 3 | `6k1/5ppp/8/8/8/8/5PPP/R3r1K1 w - - 0 1` | Cứu Vua: **ăn quân đang chiếu** | `a1e1` | Nước hợp lệ duy nhất |
| 4 | `6k1/5ppp/8/8/8/8/4BPPP/r5K1 w - - 0 1` | Cứu Vua: **chắn đường** | `e2f1 e2d1` | Hai nước hợp lệ, đều là chắn |
| 5 | (màn ôn, không có bàn cờ) | Chạm đủ 3 hình | — | Xem dưới |

- Màn 2–4: Cú nói "Có 3 cách cứu Vua: **chạy đi**, **ăn quân đang chiếu**, hoặc **lấy quân khác chắn đường**." Chỉ nước cứu Vua mới có chấm xanh, nên bé không thể đi sai — bài học là *thấy* từng cách. Mỗi màn có hai ô nổi bật: Vua bị chiếu (đỏ) và quân đang chiếu (viền cam).
- Màn 5 (ôn): Cú hỏi "Khi Vua bị chiếu, con có thể làm gì?" — 3 thẻ to, mỗi thẻ là **ảnh thu nhỏ của màn 2 / 3 / 4** (vẽ lại từ FEN, có mũi tên nước cứu) với chữ "Chạy", "Ăn", "Chắn". Bé chạm từng thẻ, Cú đọc tên cách đó; chạm đủ 3 thẻ là xong. Không có câu trả lời sai.

**🏁 Chiếu hết**
- Mở bài: "Chiếu mà Vua bên kia **không cứu được** — không chạy được, không ăn được, không chắn được — gọi là **chiếu hết**. Chiếu hết là thắng!"

| Màn | Thế (FEN) | Nước chiếu hết (đủ) | Nước chiếu thường (bẫy) |
|---|---|---|---|
| 1 | `6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1` | `a1a8` | — |
| 2 | `4k3/R7/8/8/8/8/8/1R4K1 w - - 0 1` | `b1b8` | `b1e1 a7e7 a7a8` |
| 3 | `4k3/8/4K3/8/8/8/8/7Q w - - 0 1` | `h1h8 h1a8` | `h1h5 h1c6` |

- Màn 3 (Vua trắng e6 giữ d7, e7, f7; Hậu chiếu theo hàng 8 giữ d8, f8): đã kiểm từng nước bằng bộ luật — đúng 2 nước chiếu hết, 2 nước chỉ chiếu thường, **không có nước nào làm hoà** (để bé chưa gặp bẫy hoà trước bài Hoà).
- **Đã sửa so với v0.1:** thế cũ `7k/8/6K1/8/8/8/8/Q7` **không hợp lệ** — Hậu a1 đã đang chiếu Vua đen h8 theo đường chéo ngay từ đầu (bộ luật báo "a1h8 chiếu hết" thực ra là ăn Vua). Test L1 (bên không tới lượt không bị chiếu) bắt được lỗi này; cả 15 thế còn lại đã chạy lại và hợp lệ.
- Nước chiếu nhưng chưa hết → quân lùi lại, Cú nói "Chiếu rồi, nhưng Vua bên kia **vẫn cứu được**. Con tìm nước khác nhé!".
- Màn 3 thắng xong, Cú chốt bài: "Nhớ nhé: **có chiếu chưa chắc đã thắng**. Chỉ khi Vua không cứu được nữa mới là chiếu hết."

**🏰 Nhập thành**
- Mở bài: "Nhập thành là nước đặc biệt: **Vua đi 2 ô** về phía Xe, **Xe nhảy qua** đứng cạnh Vua. Để Vua trốn vào góc an toàn!"

| Màn | Thế (FEN) | Mục tiêu | Nước đạt | Sau nước đi |
|---|---|---|---|---|
| 1 | `4k3/8/8/8/8/8/PPPPPPPP/RNBQK2R w K - 0 1` | Nhập thành **gần** | `e1g1` | Vua g1, Xe f1 |
| 2 | `4k3/8/8/8/8/8/PPPPPPPP/R3KBNR w Q - 0 1` | Nhập thành **xa** | `e1c1` | Vua c1, Xe d1 |
| 3 | `4kr2/8/8/8/8/8/PPPPP1PP/R3K2R w KQ - 0 1` | Phía gần bị cấm → nhập thành xa | `e1c1` | Vua c1, Xe d1; `e1g1` **không** hợp lệ |

- Khi bé chạm Vua ở cả 3 màn: tô **3 ô** trên đường nhập thành mỗi phía — ô Vua đứng, ô Vua đi qua, ô Vua đến. Ô an toàn viền xanh, ô bị quân bên kia tấn công tô **đỏ**.
- Màn 3: ô f1 (đi qua) đỏ; Cú nói "Xe đen đang tấn công ô này, Vua không được đi qua. Nhưng phía bên kia thì được!"
- Câu chốt bài: "Muốn nhập thành: Vua và Xe **chưa đi lần nào**, ở giữa **không có quân**. Vua **không đang bị chiếu**, **không đi qua** ô bị tấn công và **không đến** ô bị tấn công nhé!"

**👻 Qua đường**
- Mở bài: "Khi Tốt bên kia đi 2 ô và đứng **ngay cạnh** Tốt của con, Tốt của con được ăn chéo vào ô Tốt kia vừa **đi qua**."

| Màn | Thế trước nước của Cú | Cú đi | Nước đạt |
|---|---|---|---|
| 1 | `4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1` | d7 → d5 | `e5d6` (qua đường) |
| 2 | `4k3/5p2/8/4P3/8/8/8/4K3 b - - 0 1` | f7 → f5 | `e5f6` (qua đường) |

- Trình tự mỗi màn: (1) Tốt đen đi 2 ô (hoạt ảnh); (2) Tốt trắng cạnh đó nhấp nhẹ; (3) ô Tốt đen vừa đi qua có vòng tròn đứt nét màu cam (thay cho mũi tên — gọn hơn trên bàn nhỏ); (4) bé ăn; (5) Tốt đen mờ dần rồi biến mất (để bé thấy quân bị ăn không nằm ở ô đích).
- Đi nước khác (vd. Tốt e6, nước Vua) → lùi lại, Cú nói: "Nếu con không ăn **ngay lượt này**, cơ hội ăn qua đường sẽ **hết** đấy!"

**🤝 Hoà**
- Mở bài: "Có khi ván cờ **không ai thắng, không ai thua** — đó là **hoà**. Một kiểu hoà là: bên kia **không bị chiếu** mà cũng **không còn nước nào đi**. Mình cùng học cách nhận ra nhé!"

| Màn | Thế (FEN) | Nước đạt (chiếu hết) | Nước làm hết nước (hoà) |
|---|---|---|---|
| 1 | `7k/8/6K1/8/8/8/8/5Q2 w - - 0 1` | `f1f8` | `f1f7 f1c4` |

- Đi vào nước hết nước: bàn giữ nguyên 2 giây, Vua đen nhấp nháy, các ô quanh Vua đen hiện dấu ✕ nhỏ, Cú nói "Vua đen không bị chiếu mà chẳng đi đâu được — thế là **hoà**. Không ai thua cả! Nhưng lần này con thử tìm nước **chiếu hết** xem nào." rồi lùi lại.
- Bài chỉ dạy **hết nước đi**. Hoà vì "không đủ quân" và "hai bạn đồng ý" không dạy cho bé ở đây; chúng được giải thích ở Góc bố mẹ (mục 2.5) và có câu riêng khi xảy ra trong ván (mục 3.5).

### 2.4. Câu nhắc tên luật trong ván ("Chơi với Cú" và "Hai bạn chơi")
Lần đầu trong mỗi ván xảy ra tình huống, Cú nói thêm một câu ngắn:
- Nhập thành: "Vừa **nhập thành** đấy — Vua đi 2 ô, Xe nhảy qua."
- Ăn qua đường: "Vừa **ăn qua đường** đấy — Tốt ăn vào ô Tốt kia vừa đi qua."
- Không nhắc khi bé *có* nước đặc biệt mà chưa đi (để bé tự khám phá; nút 💡 Gợi ý như cũ).

### 2.5. Góc bố mẹ
Thêm mục "♟️ Các luật đặc biệt" (ngắn, cho người lớn): chiếu / chiếu hết; nhập thành (đủ 5 điều kiện); bắt qua đường (chỉ ngay nước sau); phong cấp; **3 loại hoà trong app**: hết nước đi, không đủ quân chiếu hết (chỉ còn hai Vua, hoặc Vua + một Mã / một Tượng), hai bạn đồng ý (chỉ ở Hai bạn chơi). Ghi rõ app không xét lặp 3 lần và luật 50 nước.

## 3. Phần B — "Hai bạn chơi"

### 3.1. Vị trí và vào chơi
Thẻ **"👫 Hai bạn chơi"** ngay sau thẻ "Chơi với Cú", luôn mở. Có dấu "đang chơi dở" khi có ván dở.

### 3.2. Dữ liệu tách riêng hai chế độ

| Dữ liệu | Chơi với Cú | Hai bạn chơi |
|---|---|---|
| Ván dở (lịch sử thế cờ FEN, nước cuối) | `play.game` (như cũ) | `two.game` |
| Thống kê | `play.stats` (theo mức Cú) | `two.stats` = { trắng thắng, đen thắng, hoà } |
| Tuỳ chọn | mức Cú | hướng bàn (`two.facing`) |

- Ván dở lưu **toàn bộ lịch sử thế cờ** (danh sách FEN từ đầu ván, cách "Chơi với Cú" đang làm) + nước cuối. Bên tới lượt, quyền nhập thành, ô qua đường, quân phong cấp đều nằm trong FEN, nên **đi lại = bỏ thế cuối** — khôi phục đúng sau nhập thành, qua đường, phong cấp mà không cần cơ chế lùi riêng.
- Mở lại app: thẻ "Chơi với Cú" chỉ đọc `play.game`, thẻ "Hai bạn chơi" chỉ đọc `two.game`. Dữ liệu cũ không có `two` → tạo mặc định. "Xoá tiến độ" xoá cả hai.

### 3.3. Luật và thao tác
- Đầy đủ luật (`chess-full.js`). Phong cấp: **cả hai bên** chọn 1 trong 4 quân ở bảng phong cấp; bảng của bên Đen hiện quân đen (và xoay ngược nếu bật Ngồi đối diện).
- Trắng đi trước. Chỉ quân **của bên đang tới lượt** chạm được; chạm quân bên kia thì Cú nói "Chưa tới lượt bạn Đen đâu!" / "…bạn Trắng…".
- Ô trạng thái: quân Vua của bên đang đi + "**Lượt bạn Trắng**" / "**Lượt bạn Đen**", đổi màu theo bên. Âm "ting" nhẹ khi đổi lượt. Cú **không** nói mỗi lượt, chỉ nói khi: bắt đầu ván, chiếu ("Chiếu! Bạn Đen phải cứu Vua nhé."), phong cấp, nước đặc biệt lần đầu (2.4), kết thúc ván.
- Nước vừa đi tô nhạt; Vua bị chiếu tô đỏ.

### 3.4. Hướng bàn cờ
- Mặc định **Trắng ở dưới, bàn không xoay** (hai bé ngồi cạnh nhau, hoặc chuyền máy). Không bao giờ xoay cả bàn mỗi lượt.
- Nút **🔃 Đối diện** ("Ngồi đối diện"; bật / tắt, được nhớ): quân **đen** vẽ **xoay 180°**; ô trạng thái "Lượt bạn Đen" và bảng phong cấp của Đen hiện ngược ở mép trên. Toạ độ a–h, 1–8 giữ theo phía Trắng.
- Nghiệm thu thật (KA, mục 5): iPad nằm ngang đặt giữa hai người ngồi đối diện.

### 3.5. Nút
- **↩ Đi lại**: lùi **một** nước (nước vừa đi, bên nào cũng được), không giới hạn. Không có tiếng nói nước nào bị lùi.
- **💡 Gợi ý**: chỉ cho bên đang tới lượt; quân nên đi và ô nên đến **nhấp nháy 2,5 giây** (như ván với Cú), Cú **không đọc** nước gợi ý thành tiếng. Gợi ý dùng cách tính của ván với Cú, áp cho bên đang đi.
- **🔄 Ván mới**: hỏi "Bắt đầu ván mới nhé?" — ✔ Ván mới / ↩ Chơi tiếp.
- **🤝 Hoà**: nút nhỏ hơn, đặt cuối hàng nút (khó chạm nhầm). Hỏi: "Hai bạn muốn dừng ván và **cùng hoà** nhé?" — 🤝 Đồng ý hoà / ↩ Chơi tiếp.

### 3.6. Kết thúc ván
| Cách kết thúc | Cú nói |
|---|---|
| Chiếu hết | Pháo hoa. "**Bạn Trắng thắng rồi!** Bạn Đen cũng chơi giỏi lắm!" (đổi tên nếu Đen thắng) |
| Hết nước đi | "Hoà rồi! Bên kia không bị chiếu mà không còn nước đi. Hai bạn đều giỏi." |
| Không đủ quân | "Hoà rồi! Không bên nào còn đủ quân để chiếu hết. Hai bạn đều giỏi." |
| Hai bạn đồng ý | "Hai bạn cùng hoà. Chơi hay lắm!" |

- Thẻ kết thúc có 2 nút: **🔄 Ván mới** và **↩ Đi lại nước cuối** (lỡ tay đi nhầm nước kết thúc ván). Đi lại từ thẻ kết thúc: bỏ thế cuối, ván tiếp tục, **thống kê được trừ lại** ván vừa tính. Hoà do đồng ý thì "Đi lại" chỉ mở lại ván (không lùi nước).
- Thống kê ván 2 người ghi vào `two.stats`, **không** đụng thống kê ván với Cú. Góc bố mẹ thêm dòng "Hai bạn chơi: Trắng thắng · Đen thắng · Hoà".

### 3.7. Ngoài phạm vi
- Chơi qua mạng hai máy (app là PWA chạy offline, không có máy chủ).
- Đồng hồ cờ, ghi biên bản ván, đặt tên người chơi, hoà lặp 3 lần / luật 50 nước.

## 4. Kỹ thuật (tóm tắt)
- `app/js/board-view.js` (mới): vẽ bàn cờ đầy đủ (ô, quân, chấm xanh, nước cuối, ô bị chiếu, nhấp nháy, xoay quân đen) — dùng chung cho Chơi với Cú, Hai bạn chơi, màn "thế cờ".
- `app/js/play.js`: thêm `mode: 'cu' | 'two'`; phần riêng của từng chế độ (lượt Cú / lượt Đen, lưu, thống kê, câu nói).
- `app/js/rule-lessons.js` (mới): màn "thế cờ"; nội dung 5 bài (`RULE_LESSONS`, câu nói `rule.*`) trong `content.js`.
- `storage.js`: nhánh `two` (game, stats, facing), migrate dữ liệu cũ.
- Câu nói mới có MP3 (gen-audio). File JS mới vào `sw.js` ASSETS (test build đã kiểm).

## 5. Kiểm tra

**Unit**
| Mã | Kiểm tra |
|---|---|
| L1 | Mọi thế cờ trong 5 bài đọc được bằng `fromFEN`; bên không tới lượt không bị chiếu |
| L2 | Với mỗi màn: tập nước hợp lệ đạt mục tiêu **đúng bằng** danh sách `win` trong dữ liệu (tính bằng bộ luật: chiếu / chiếu hết / nhập thành / qua đường / cứu Vua). Màn có nước "chưa đúng" thì có ≥ 1 nước như vậy (trừ Chiếu 2–4) |
| L3 | Màn Hoà: `f1f7`, `f1c4` → `stalemate`; `f1f8` → `checkmate`; không còn nước hết nước nào khác |
| L4 | Nhập thành màn 3: `e1g1` không hợp lệ; màn 1/2: Xe ở f1 / d1 sau nước đi. Qua đường: Tốt đen bị ăn biến khỏi d5 / f5 |
| L5 | (sẵn có) Không nhập thành khi đang bị chiếu / đi qua ô bị tấn công / mất quyền. **Thêm**: không nhập thành khi **ô đến** bị tấn công |
| L6 | (sẵn có) Qua đường chỉ ngay nước sau. **Thêm**: không được ăn qua đường nếu làm Vua mình bị chiếu (thế Vua và Xe đối phương cùng hàng 5) |
| L7 | Ván 2 người: đi lại khôi phục đúng sau **nhập thành** (Vua, Xe, quyền nhập thành), **qua đường** (Tốt bị ăn trở lại), **phong cấp** (Tốt trở lại hàng 7 / 2) |
| L8 | Ván 2 người: phong cấp Đen ra đúng quân đen cho cả 4 lựa chọn; Trắng cũng vậy |
| L9 | Storage: `two` tách khỏi `play`; migrate dữ liệu cũ không có `two`; "Xoá tiến độ" xoá cả hai; dữ liệu `two` hỏng → mặc định |

**Giao diện (Playwright)**
| Mã | Kiểm tra |
|---|---|
| LA01 | Trang chủ: thứ tự thẻ đúng mục 2.1; 5 thẻ luật + Hai bạn chơi mở được; chưa học 6 quân thì có câu khuyên nhưng vẫn vào bài |
| LA02 | Chiếu màn 1: Xe b1 → quân lùi lại + gợi ý; lần 3 nhấp nháy; Xe a8 → thắng màn. Màn 5: chạm đủ 3 thẻ → xong |
| LA03 | Nhập thành màn 1: chạm Vua thấy chấm ở g1 + 3 ô viền; đi → Vua g1, Xe f1, thắng. Màn 3: ô f1 đỏ, không có chấm ở g1 |
| LA04 | Qua đường màn 1: Cú đi d7-d5 trước; bé đi Tốt e6 → lùi lại + câu "ngay lượt này"; bé ăn e5×d6 → Tốt d5 biến mất, thắng |
| LA05 | Hoà: đi Hậu f7 → câu hoà, bàn lùi lại; đi Hậu f8 → thắng |
| LA06 | Hai bạn chơi: Trắng đi, chạm quân trắng lần nữa → nhắc chưa tới lượt; Đen đi được |
| LA07 | Chiếu hết nhanh 4 nước → "Bạn Trắng thắng"; "Đi lại nước cuối" → ván tiếp tục, thống kê trừ lại; tải lại trang → ván dở còn |
| LA08 | Ngồi đối diện: quân đen xoay 180°, nhớ sau khi tải lại |
| LA09 | iPad dọc + điện thoại: không tràn màn hình (bàn, nút, bảng phong cấp) |
| LA10 | Đen phong cấp: bảng hiện quân đen; chọn Mã → Mã đen trên bàn; Đi lại → Tốt đen về hàng 2 |
| LA11 | Hoà do đồng ý: hỏi lại; "Chơi tiếp" thì không kết thúc; "Đồng ý hoà" → câu hoà đồng ý (khác câu hết nước) |
| LA12 | Hoà do hết nước trong ván 2 người (đi đến thế hết nước) → câu hết nước |
| LA13 | Chơi hết một ván 2 người: thống kê ván với Cú không đổi; ván dở với Cú vẫn còn nguyên |
| LA14 | Offline: tải app một lần, tắt mạng, tải lại → mở được bài luật và Hai bạn chơi; ván dở 2 người còn nguyên |

**Nghiệm thu thật (bạn làm)**
| Mã | Kiểm tra |
|---|---|
| KA-2N | Hai bé ngồi đối diện, iPad nằm ngang đặt giữa, bật Ngồi đối diện, chơi một ván: hai bé đều nhìn rõ quân của mình |
| KA-L | Bé học 5 bài luật, sau đó chơi với Cú gặp nhập thành / qua đường thì hiểu |

## 6. Kế hoạch

| Mốc | Nội dung | Điều kiện qua mốc |
|---|---|---|
| H-1 ✅ | Hai bạn chơi: `board-view.js`, chế độ `two`, lưu riêng, phong cấp 2 bên, đi lại kể cả sau kết thúc, hướng bàn, câu nhắc luật 2.4 | L5–L9, LA06–LA14 (phần 2 người) |
| L-1 ✅ | Kiểu màn "thế cờ" + bài Chiếu (gồm màn ôn), Chiếu hết | L1, L2, LA01, LA02 |
| L-2 ✅ | Bài Nhập thành (tô 3 ô) | L4, LA03 |
| L-3 ✅ | Bài Qua đường, Hoà + mục Góc bố mẹ 2.5 | L3, LA04, LA05, LA14 (phần bài luật) |

Mỗi mốc: test đạt → nâng phiên bản → commit & đẩy lên như các mốc trước.

## 7. Đã chốt (theo review)
1. Làm **Hai bạn chơi trước**, rồi Chiếu / Chiếu hết → Nhập thành → Qua đường / Hoà.
2. Hướng bàn 2 người: mặc định không xoay + nút "Ngồi đối diện", được nhớ; nghiệm thu trên iPad thật.
3. 5 bài luật **luôn mở**, có câu khuyên học 6 quân trước nếu bé chưa học.
