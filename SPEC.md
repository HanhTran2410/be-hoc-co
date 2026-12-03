# Bé Học Cờ — Ý tưởng & Đặc tả (Spec) v0.7

> Trạng thái: **ĐÃ CHỐT v0.7** (2026-12-03). Đã xong: mốc 1, 3, 3b, 3c, giọng đọc (0.6.0). Đã xong thêm: chọn quân khi phong cấp + Cú mức "vừa" (bản 0.7.0). Còn: mốc 2 (cho bé chơi thử), mốc 4 (QA máy thật).

---

## 0. Lịch sử thay đổi

### v0.7 (bạn chọn từ danh sách v2, 2026-12-03)
| # | Thay đổi | Lý do |
|---|---|---|
| 1 | Chơi với Cú: **bé chọn quân khi phong cấp** (Hậu, Xe, Tượng, Mã). Bài "Lấy ngôi sao" Tốt 4 vẫn tự thành Hậu | Đúng luật thật; chuyển từ v2 lên |
| 2 | **Cú có 2 mức: 🐣 Dễ (như cũ) và 🦉 Vừa.** Chọn khi bấm "Ván mới"; số ván thắng / thua / hoà tính riêng từng mức | Bé học xong cần đối thủ khó hơn; chuyển từ v2 lên |

### v0.6 (giọng đọc, 2026-12-03)
| # | Thay đổi | Lý do |
|---|---|---|
| 1 | **Giọng mặc định = giọng tiếng Việt của máy** (iPad "Linh", Android Google, Edge "HoaiMy"…). MP3 có sẵn là **dự phòng**: dùng khi máy không có giọng tiếng Việt, hoặc giọng của máy chỉ chạy khi có mạng mà đang offline | Bạn nghe trên iPad thấy giọng của máy tốt; giọng cài sẵn của iPad chạy được cả khi offline |
| 2 | MP3 tạo bằng **Piper, giọng `vi_VN-vais1000-medium`** (dữ liệu VAIS-1000, CC BY 4.0), **không dùng `edge-tts`** | Microsoft không công bố quyền phát lại âm thanh tạo bằng `edge-tts`; giọng Piper này được phép phát lại khi ghi công |
| 3 | Góc bố mẹ có lựa chọn **Giọng của máy** (mặc định) / **Giọng Cú có sẵn** (luôn MP3) và nút Nghe thử | Bố mẹ tự chọn giọng bé thích |
| 4 | Tắt tiếng: mỗi câu vẫn hiện trong bong bóng đủ lâu để đọc rồi mới sang câu sau | Trước đây các câu lướt qua ngay |

### v0.5 (bạn đề xuất sau khi xem bản 0.3)
| # | Thay đổi | Lý do |
|---|---|---|
| 1 | Thêm bài **"Bàn cờ"** (mục 6.1) học trước quân Xe: ô sáng / ô tối, góc dưới bên phải là ô sáng, xem đủ 32 quân và chạm để nghe tên | Bé cần nhìn tổng quan bàn cờ trước khi học từng quân |
| 2 | Thêm bài **"Xếp quân"** (mục 6.2) học sau quân Tốt | Lúc đó bé đã biết tên cả 6 quân nên xếp được |
| 3 | Thêm **"Chơi với Cú"** (mục 6.3): ván cờ vua đầy đủ luật với máy chơi rất dễ. Chuyển từ v3 lên | Học xong bé chưa có chỗ chơi thật |
| 4 | Nút 🏠 về trang chủ ở mọi màn; nút đáp án ở cổng bố mẹ đổi màu khi bấm (bản 0.3.1) | Góp ý giao diện |

### v0.4 (bạn đề xuất sau khi xem quân Xe)
| # | Thay đổi | Lý do |
|---|---|---|
| 1 | Thêm **quân bạn**: quân trắng đứng yên, chắn đường như mọi quân khác nhưng **không ăn được**, không đi qua được (trừ Mã nhảy qua). Bé chạm vào quân bạn thì Cú giải thích. Quân bạn cũng chặn đường tấn công của quân đen | Ở v0.3, quân chắn đường luôn là quân đen nên lúc nào cũng ăn được. Bé chưa học được việc bị **chính quân mình** chắn, trong khi trên bàn cờ thật Xe và Tượng bị Tốt của mình chặn ngay từ đầu ván |
| 2 | Thêm màn **Xe 4** (Tốt trắng a4 chắn đường lên a8) và **Tượng 3** (Tốt trắng d2 chắn đường chéo c1–h6). Thử thách của Xe, Tượng, Hậu có quân bạn. Mã 3 nhảy qua 4 Tốt trắng như đầu ván thật. Tổng cộng **24 màn chơi** | |

### v0.3 (theo review v0.2)
| # | Thay đổi | Lý do |
|---|---|---|
| 1 | Vua có **4 màn**: màn 3 dạy "ô nguy hiểm", màn 4 là thử thách. Tổng cộng **22 màn chơi** (không tính 6 màn giới thiệu) | Ở v0.2, màn Vua 3 đi thẳng e2→e3→e4→e5 là xong, bé không gặp ô nguy hiểm nào. Bảng v0.2 cũng chỉ có 21 màn dù ghi 22 |
| 2 | Sửa phần "bé học được gì" của Xe 3, Tượng 3, Hậu 3 thành "ăn quân **hoặc đi vòng**" | Kiểm tra lại toạ độ thì cả ba màn đều có đường đi vòng không cần ăn quân. Ví dụ Xe a1→b1→b8→a8. Chỉ có Tốt 3 là bắt buộc phải ăn quân |
| 3 | Thêm quy tắc chung (mục 5.1), cách tính ô bị tấn công (mục 5.3), thứ tự xử lý phong cấp, hai hàm luật tách riêng và bộ test cho luật Vua (mục 5.5) | Để lập trình viên không phải tự suy luận |
| 4 | Âm thanh: thêm file danh sách câu thoại + test kiểm tra đủ file, thêm file ghi nguồn và giấy phép, **kiểm tra giấy phép trước khi commit MP3** | Repo và GitHub Pages là công khai ngay từ mốc 1 |
| 5 | PWA: chỉ xoá cache có tiền tố `be-hoc-co-`, dùng đường dẫn tương đối, có test chạy dưới thư mục con `/be-hoc-co/` | Tránh lỗi thường gặp khi chạy trên GitHub Pages |
| 6 | Bố cục theo hướng màn hình, máy tính bảng nhỏ nhất cần hỗ trợ, xử lý khi localStorage bị lỗi hoặc không ghi được | |
| 7 | Thêm AC15–AC19. Mốc 1 chỉ làm PWA cơ bản, phần QA trên máy thật để đến mốc 4 | |
| 8 | Quân cờ dùng bộ SVG **cburnett** trên bàn cờ màu cổ điển. App phát hành theo giấy phép GPL-2.0-or-later | Bạn chọn sau khi xem thử 3 kiểu. Unicode thì mỗi máy một kiểu |

### v0.2 (theo review v0.1)
| # | Thay đổi | Lý do |
|---|---|---|
| 1 | **Thiết bị chính: máy tính bảng.** Bàn cờ **8x8** ở mọi màn | Bé học đúng trên bàn cờ thật. Trên máy tính bảng mỗi ô vẫn ≥ 64px |
| 2 | MVP là trò **luyện cách đi quân**, chưa phải một ván cờ vua hoàn chỉnh | Tránh dạy sai luật, giữ phạm vi nhỏ |
| 3 | Viết rõ luật đi của từng quân và luật "Lấy ngôi sao" (mục 5, 6) | Trước đây còn mơ hồ: có đi qua sao không, ăn quân có bắt buộc không… |
| 4 | **Bỏ Rubik khỏi MVP**, chuyển sang v2 (code tô màu cũ được ẩn đi, không xoá) | Tập trung cho cờ vua |
| 5 | Giọng nói: **file MP3 đóng gói sẵn là chính**, giọng máy (TTS) chỉ dùng dự phòng | Giọng Natural của Edge cần mạng nên không chạy offline. Giọng máy khác nhau tuỳ thiết bị |
| 6 | Gợi ý tăng dần theo 3 bậc. Đi sai không phát âm báo lỗi, không rung mạnh | Bé không thấy mình "làm sai" |
| 7 | Tốt học thành 4 bài nhỏ | Tốt có nhiều luật đặc biệt nhất |
| 8 | Khoá Góc bố mẹ: nhấn giữ 3 giây + phép nhân | Bé 6 tuổi giải được "3 + 4" |
| 9 | Làm theo từng **mốc (milestone)**, mốc 1 chỉ làm quân Xe | Kiểm chứng bé tự chơi được trước khi làm thêm quân khác |
| 10 | Thêm tiêu chí nghiệm thu có mã (AC) và kiểm thử "chạm loạn" | Dễ QA hơn |

---

## 1. Ý tưởng
Ứng dụng web giúp **bé 5–6 tuổi** làm quen **cờ vua** qua các màn chơi ngắn. **Bạn Cú 🦉** hướng dẫn bằng giọng tiếng Việt. Bé chỉ cần chạm là chơi, không cần biết đọc.

**Thông điệp:** "Mỗi ngày 10 phút, bé tự học cờ cùng bạn Cú."

**Phạm vi MVP:** bé làm quen bàn cờ, học **cách đi của 6 quân cờ** trên bàn 8x8 thật (các màn "Lấy ngôi sao" không có chiếu, nhập thành, qua đường), học xếp quân, rồi **chơi ván cờ đầy đủ luật với bạn Cú** (từ v0.5).

Rubik được dời sang v2 (xem mục 10).

---

## 2. Người dùng
| Ai | Cần gì |
|---|---|
| **Bé 5–6 tuổi** (người chơi) | Chưa đọc thạo → mọi hướng dẫn phải **có giọng nói + hình**. Nút to, màu sáng, khen nhiều, không có cảm giác "thua". |
| **Bố mẹ** (người chọn app) | Miễn phí, không quảng cáo, không đăng ký, xem bé học tới đâu, biết cách cho bé chơi. |

**Thiết bị:**
- **Chính:** máy tính bảng (iPad / Android tablet), dùng được cả màn hình dọc lẫn ngang.
- **Phụ:** máy tính (Chrome/Edge/Safari).
- **Điện thoại:** chỉ cần chơi được, không tối ưu. Trên điện thoại ô cờ sẽ nhỏ hơn 64px.

---

## 3. Nguyên tắc thiết kế cho bé 5–6 tuổi
1. **Nghe trước, đọc sau:** mọi câu hướng dẫn đều được đọc to. Chữ trong bong bóng thoại là để bố mẹ xem.
2. **Một màn = một mục tiêu:** mục tiêu duy nhất của mỗi màn là **lấy hết ngôi sao**.
3. **Thời lượng:** màn giới thiệu 30–60 giây, màn luyện tập 1–2 phút, màn thử thách tối đa 3 phút. Bé có thể thoát giữa chừng và chơi tiếp sau.
4. **Không có "thua":** đi sai thì không phát âm báo lỗi, không trừ điểm. Bạn Cú nhắc nhẹ nhàng, quân cờ chỉ lắc nhẹ.
5. **Khen ngay:** có âm thanh vui, sao bay lên, pháo hoa khi xong màn.
6. **Chạm, không kéo:** chạm quân rồi chạm ô đích, hoặc chạm thẳng vào ô đích (vì mỗi màn chỉ có 1 quân của bé).
7. **Ô cờ và nút ≥ 64px.** Không quảng cáo, không có link ra ngoài trong khu vực của bé.
8. **Không dạy sai luật:** được đơn giản hoá (ví dụ quân đen đứng yên), nhưng mọi nước đi của quân trắng phải đúng luật cờ vua.

---

## 4. Tính năng

### 4.1. MVP
**A. Cờ vua – "Lấy ngôi sao"**: 6 quân, mỗi quân 1 màn giới thiệu, tổng cộng **24 màn chơi** (chi tiết ở mục 6).

**A2. Bài "Bàn cờ"** (trước quân Xe, mục 6.1) và **bài "Xếp quân"** (sau quân Tốt, mục 6.2).

**A3. Chơi với Cú** (mục 6.3): ván cờ vua đầy đủ luật, Cú là máy chơi rất dễ.

**B. Chung**
- Màn chào có nút ▶ Bắt đầu (cần 1 lần chạm để trình duyệt cho phát âm thanh).
- Bạn Cú 🦉 có bong bóng thoại. Chạm vào Cú để nghe lại câu vừa nói.
- Sao và tiến độ lưu trên máy, không cần tài khoản.
- Nút bật/tắt tiếng.
- **Góc bố mẹ** (có khoá): xem tiến độ, gợi ý chơi cùng con, xoá tiến độ (có hỏi xác nhận).
- Cài lên màn hình chính như app (PWA). **Chơi được khi không có mạng**, kể cả phần giọng đọc.

### 4.2. Phiên bản 2
- Tên hàng và cột (a–h, 1–8).
- Cú mức "khó".
- **Rubik:** đặc tả riêng ở [SPEC-rubik.md](SPEC-rubik.md) (v0.3, chờ duyệt; đã chọn khối CSS 3D "Giấy phẳng"): màu, mặt đối diện, ô giữa, tô mặt giống mẫu, xoay tầng. Giải Rubik 2x2 với khối thật sẽ là spec riêng sau.
- Mini game: "Chỉ có Tốt", "Ô nào đang bị tấn công?".
- Câu đố "Chiếu hết trong 1 nước" ở mức dễ.
- Hẹn giờ chơi (ví dụ sau 15 phút Cú nói "Mình nghỉ mắt nhé!").
- Nhiều hồ sơ bé dùng chung một máy.

### 4.3. Phiên bản 3
- Rubik 2x2: hướng dẫn từng bước để bé làm theo trên khối Rubik thật.
- Huy hiệu, sticker, "bằng khen" in ra được.

---

## 5. Luật chơi "Lấy ngôi sao"

### 5.1. Luật chung cho mọi màn
| Câu hỏi | Quy định |
|---|---|
| Bàn cờ | 8x8. Quân trắng của bé ở phía dưới. Có ghi chữ a–h và số 1–8 cỡ nhỏ ở mép bàn |
| Quân của bé | Mỗi màn bé điều khiển **1 quân trắng** (ô của nó có nền vàng) |
| Quân bạn (từ v0.4) | Một số màn có thêm **quân trắng đứng yên** gọi là "bạn". Bé không điều khiển được. Quân bạn chắn đường, **không ăn được**, không đi qua được (trừ Mã nhảy qua). Bé chạm vào quân bạn thì tính là một lần đi sai, và Cú nói: "Đó là quân trắng, bạn của mình. Mình không ăn bạn, cũng không đi qua bạn được đâu!" |
| Quân đen | **Đứng yên**, không bao giờ di chuyển. Không bao giờ có **Vua đen** |
| Mục tiêu | **Lấy hết ngôi sao.** Ngôi sao cố định, không di chuyển |
| Lấy sao | Quân phải **dừng đúng ô có sao**. Đi ngang qua ô có sao thì không lấy được |
| Sao có chặn đường không | Không |
| Quân đen có chặn đường không | Có. Các quân đi xa (Xe, Tượng, Hậu) không đi xuyên qua được. Riêng Mã nhảy qua được |
| Ăn quân đen | Đi đến ô có quân đen theo đúng luật thì ăn được, và được khen. **Không bắt buộc**, trừ khi quân đen chặn con đường duy nhất tới sao |
| Số nước đi | Không giới hạn. Quân được đi lùi (trừ Tốt) |
| Mép bàn cờ | Không quân nào được đi ra ngoài bàn |
| Sau khi ăn | Quân đen bị ăn biến mất, ô đó trở thành ô trống. Các quân đen còn lại vẫn đứng yên, không phản ứng gì |
| Sao nằm ở đâu | Không bao giờ đặt sao trên ô có quân đen hoặc ô xuất phát. Quân đi ngang qua ô có sao thì sao vẫn ở nguyên chỗ |
| Kẹt, không thể lấy hết sao (Tốt đi quá sao) | Cú nói: "Ồ, Tốt không đi lùi được. Mình chơi lại nhé!", rồi tự đặt lại màn |
| Hoàn thành màn | Lấy được ngôi sao cuối cùng → khen, pháo hoa, chuyển màn |
| Nút luôn có | 💡 Gợi ý, 🔄 Chơi lại, ⬅ Quay về |

### 5.2. Luật đi của từng quân (bộ kiểm tra luật phải xét cả đường đi, không chỉ ô đích)
| Quân | Luật đi trong MVP |
|---|---|
| **Xe** ♖ | Đi ngang hoặc dọc, bao nhiêu ô cũng được. Không đi xuyên qua quân khác. Dừng ở ô có quân đen = ăn quân đó |
| **Tượng** ♗ | Như Xe nhưng đi chéo |
| **Hậu** ♕ | Như Xe **hoặc** như Tượng |
| **Vua** ♔ | Đi 1 ô theo 8 hướng. **Không được đi vào ô đang bị quân đen tấn công**, kể cả khi ăn một quân đen đang được quân đen khác bảo vệ. Ô nguy hiểm không hiện chấm xanh. Nếu bé chạm vào ô đó, Cú nói: "Ô đó nguy hiểm, quân đen ăn được Vua đấy!" |
| **Mã** ♘ | Nhảy hình chữ L (2 ô theo một hướng rồi rẽ 1 ô). Nhảy qua được mọi quân |
| **Tốt** ♙ | Đi thẳng lên 1 ô nếu ô đó trống. **Chỉ khi đang ở hàng 2** mới được đi 2 ô (cả 2 ô phải trống). Ăn chéo lên phía trước 1 ô. Không ăn thẳng, không đi lùi. Lên đến hàng 8 thì **tự biến thành Hậu** (thứ tự xử lý ở mục 5.4) |

Không quân nào được đi vào ô có quân bạn: Xe, Tượng, Hậu dừng ngay trước quân bạn; Mã không nhảy vào ô có quân bạn; Vua không bước vào; Tốt không đi thẳng hay đi 2 ô qua quân bạn, và không ăn quân bạn.

### 5.3. Cách tính ô bị quân đen tấn công (dùng cho luật Vua)
| Quân đen | Các ô nó tấn công |
|---|---|
| Xe | Theo hàng ngang và hàng dọc, cho tới **và tính cả** ô có quân đầu tiên chặn đường. Không tính các ô phía sau quân đó |
| Tượng | Như Xe nhưng theo đường chéo |
| Hậu | Gộp cách tính của Xe và Tượng |
| Mã | 8 ô hình chữ L. Quân khác đứng giữa không cản được |
| Tốt | 2 ô chéo **phía dưới** (hướng về quân trắng). Ô thẳng phía trước Tốt **không** bị tấn công |
| Vua đen | Không có trong MVP |

Quân bạn (quân trắng đứng yên) **chặn** đường tấn công của Xe, Tượng, Hậu đen, giống như mọi quân khác.

Hai trường hợp đặc biệt:
- **Khi tính có cho Vua trắng đi tới một ô hay không**, phải coi như Vua trắng không có trên bàn. Lý do: nếu Xe đen đang nhắm theo cột e vào Vua ở e2, thì ô e1 phía sau Vua cũng nguy hiểm, Vua không được lùi về đó.
- **Khi Vua ăn một quân đen**, quân đó coi như đã bị bỏ khỏi bàn trước khi tính. Nếu ô đó vẫn bị một quân đen khác tấn công (tức là quân bị ăn đang được bảo vệ) thì Vua không được ăn.

### 5.4. Thứ tự xử lý khi Tốt phong cấp
Ngay khi Tốt đến hàng 8:
1. Nhặt sao ở ô đó (nếu có).
2. **Đổi quân thành Hậu**: hình đổi từ ♙ sang ♕ kèm hoạt ảnh lấp lánh. Cú nói: "Ồ! Tốt đến cuối bàn cờ đã biến thành Hậu!"
3. Từ nước tiếp theo, quân đi theo luật Hậu. Tốt không bao giờ đi tiếp như một quân Tốt.
4. Sau đó mới kiểm tra hai việc: màn đã xong chưa, và có bị kẹt không.

Trong lúc chạy hoạt ảnh, bàn cờ bị khoá, bé chạm vào không có tác dụng (xem AC10).

### 5.5. Bộ luật trong code (`chess-rules.js`, hàm thuần, không đụng đến giao diện)
- `getLegalMoves(state)`: các ô quân của bé **được đi tới**. Đã loại ô có quân bạn; với Vua thì đã loại thêm các ô nguy hiểm.
- `isFriendSquare(state, sq)`: ô có quân bạn không, để Cú giải thích khi bé chạm vào.
- `getAttackedSquares(board, ignoreSquare?)`: các ô **bị quân đen tấn công**. Tham số `ignoreSquare` là ô coi như trống khi tính, dùng cho ô của Vua và ô quân đen sắp bị ăn.
- Hai hàm này phải tách riêng. Lý do: với Tốt, ô nó đi tới (thẳng lên) và ô nó tấn công (chéo) là khác nhau.
- `solveLevel(level)`: tìm một chuỗi nước đi lấy hết sao, có xét phong cấp và xét việc quân đen biến mất sau khi bị ăn. Hàm này dùng cho test (AC12) và cho gợi ý bậc 3.

**Test bắt buộc cho luật Vua:**

| # | Tình huống | Kết quả mong đợi |
|---|---|---|
| K1 | Vua đi vào ô bị Tốt đen tấn công | Không được |
| K2 | Vua đi vào ô ngay phía trước Tốt đen (không bị tấn công) | Được |
| K3 | Vua đi vào ô bị Mã đen tấn công | Không được |
| K4 | Vua đi vào ô bị Xe, Tượng hoặc Hậu đen tấn công | Không được |
| K5 | Có quân chặn giữa Xe đen và một ô | Ô phía sau quân chặn không bị Xe tấn công, Vua đi vào được |
| K6 | Vua lùi theo đúng đường Xe đen đang nhắm vào | Không được |
| K7 | Vua ăn quân đen không được bảo vệ | Được |
| K8 | Vua ăn quân đen đang được quân đen khác bảo vệ | Không được |

**Test bắt buộc cho quân bạn (v0.4):** F1 Xe/Tượng/Hậu dừng trước quân bạn · F2 Mã nhảy qua nhưng không nhảy vào ô quân bạn · F3 Vua không bước vào ô quân bạn · F4 Tốt bị quân bạn chặn, không ăn quân bạn · F5 quân bạn chặn đường tấn công của quân đen nên Vua đi được ô phía sau · F6 ăn quân, lấy sao không làm mất quân bạn.

Các quân khác cũng có test riêng:
- Xe, Tượng, Hậu: không đi xuyên quân chặn, ăn được quân chặn, không đi ra ngoài bàn.
- Mã: nhảy qua quân chặn.
- Tốt: không đi thẳng vào ô có quân đen; chỉ đi 2 ô khi ở hàng 2 và cả 2 ô đều trống; ăn chéo; phong cấp.

### 5.6. Gợi ý tăng dần
| Tình huống | Bạn Cú làm gì |
|---|---|
| Ở màn luyện tập | Chấm xanh luôn hiện trên các ô đi được |
| Ở màn thử thách | Ẩn chấm xanh |
| Sai lần 1 | "Chưa đúng rồi, mình thử ô khác nhé!" |
| Sai lần 2 | Nhắc lại luật của quân ("Xe đi thẳng…") + hiện chấm xanh |
| Sai lần 3 trở đi | Làm nhấp nháy **1 ô đúng** trên đường tới ngôi sao gần nhất |
| 15 giây không chạm | Cú nhắc nhẹ: "Con chạm vào chấm xanh nhé!" |
| Chạm vào quân của mình | Cú nhắc lại cách đi |

Bộ đếm số lần sai trở về 0 sau mỗi nước đi đúng.

---

## 6. Nội dung bài học
Thứ tự: **Xe → Tượng → Hậu → Vua → Mã → Tốt** (giữ như v0.1. Tốt học cuối vì có nhiều luật đặc biệt nhất).

Mỗi quân có:
- **Màn giới thiệu:** hình quân cờ to, Cú đọc 3–4 câu, bàn cờ mẫu có chấm xanh.
- Sau đó là các màn chơi. Màn có ký hiệu 🏆 là màn thử thách (ẩn gợi ý).

Toạ độ ghi theo ký hiệu cờ vua: a1 là góc dưới bên trái, phía quân trắng.

| Quân | Màn | Quân của bé | Sao ⭐ | Quân đen / **quân bạn** (trắng) | Bé học được gì |
|---|---|---|---|---|---|
| Xe | 1 | a1 | a6 | — | Đi dọc |
| | 2 | a1 | h1, h8 | — | Đi ngang, rồi đi dọc |
| | 3 | a1 | a8 | Tốt a5 | Không đi xuyên qua quân khác → ăn quân chắn đường hoặc đi vòng (a1→b1→b8→a8). Cú gợi ý cách ăn quân |
| | 4 | a1 | a8 | **bạn: Tốt a4** | Quân của mình chắn đường: không ăn bạn, không đi qua bạn → đi vòng a1→b1→b8→a8 |
| | 5 🏆 | a1 | a8, h8, h4, d4 | **bạn: Tốt e4** | Tự tìm đường. Từ h4 sang d4 bị bạn e4 chắn |
| Tượng | 1 | c1 | h6 | — | Đi chéo |
| | 2 | c1 | a3, e7 | — | Đổi hướng chéo |
| | 3 | c1 | h6 | **bạn: Tốt d2** | Tốt của mình chắn đường chéo c1–h6 (như đầu ván thật) → đi đường chéo khác c1→b2→g7→h6 |
| | 4 🏆 | c1 | g5, d8 | Tốt e7; **bạn: Tốt d2** | Tự tìm đường: c1→a3, ăn e7, rồi d8, g5 |
| Hậu | 1 | d1 | d7, h3 | — | Đi thẳng, rồi đi chéo |
| | 2 | d1 | a4, a8, h8 | — | Kết hợp các hướng |
| | 3 🏆 | d1 | d8, h4 | Mã d5, Tốt f6; **bạn: Tốt c2, e2** | Hai đường chéo bị bạn chắn; ăn quân hoặc đi vòng |
| Vua | 1 | e1 | e2, e3 | — | Đi từng bước |
| | 2 | e1 | f2, g3, h4 | — | Đi chéo từng bước |
| | 3 | e1 | e5 | Tốt d4 | **Ô nguy hiểm.** Ô e3 nằm ngay trên đường thẳng lên sao nhưng bị Tốt d4 tấn công, nên không có chấm xanh. Bé chạm vào e3 thì Cú nói "Ô đó nguy hiểm…". Phải đi vòng qua d3 hoặc f3 |
| | 4 🏆 | e1 | e6 | Tốt d4, Mã e4 | Tự tránh các ô nguy hiểm: e3, c3 (Tốt tấn công); d2, f2, d6, f6 (Mã tấn công). Được phép ăn Mã vì không có quân nào bảo vệ nó |
| Mã | 1 | b1 | c3 | — | Nhảy chữ L |
| | 2 | b1 | c3, e4 | — | Nhảy 2 lần |
| | 3 | b1 | c3 | **bạn: Tốt a2, b2, c2, d2** | Nhảy qua đầu các bạn (như đầu ván thật); không nhảy vào d2 vì có bạn đứng |
| | 4 🏆 | g1 | d4, c6 | Tốt e2 | Tự tìm đường |
| Tốt | 1 | e3 | e4, e5 | — | Đi thẳng 1 ô (không ở hàng 2 nên không đi 2 ô) |
| | 2 | d2 | d4 | — | Nước đầu tiên được đi 2 ô |
| | 3 | c2 | d5 | Tốt c3, d3 | Không ăn thẳng (c3 chặn đường), phải ăn chéo d3 |
| | 4 | e6 | e8, a4 | — | Lên hàng 8 biến thành Hậu, rồi đi như Hậu lấy sao a4 |

**Tổng số màn chơi:** Xe 5 + Tượng 4 + Hậu 3 + Vua 4 + Mã 4 + Tốt 4 = **24 màn**, cộng thêm 6 màn giới thiệu.

**Màn giới thiệu Vua** có thêm câu: "Vua không được đi vào ô mà quân đen ăn được. Đó là ô nguy hiểm!"

Mọi màn phải được kiểm tra tự động trước khi phát hành:
- Có đường lấy hết sao.
- Vị trí xuất phát của Vua không bị tấn công.
- Không có sao nằm trên ô bị tấn công trong các màn Vua.
- Tốt chỉ đi 2 ô khi đứng ở hàng 2.

Câu thoại của từng quân (giới thiệu, nhắc khi sai, khen) nằm trong `app/js/content.js`. Muốn sửa nội dung chỉ cần sửa file đó.

### 6.1. Bài "Bàn cờ" — làm quen tổng quan (v0.5, học TRƯỚC quân Xe)
Thẻ đầu tiên trên trang chủ, đứng trước 6 quân. Có 2 màn, mỗi màn 1 sao.

| Màn | Bàn cờ | Bé làm gì | Cú nói |
|---|---|---|---|
| 1. Ô sáng, ô tối | Bàn trống 8x8 | Chạm vào ô ở **góc dưới bên phải** (h1) | "Bàn cờ có 64 ô vuông, ô sáng và ô tối nằm xen kẽ." → "Con chạm vào ô ở góc dưới bên phải nhé!" → đúng: "Đúng rồi! Khi bày bàn cờ, ô góc dưới bên phải luôn là ô sáng." |
| 2. Hai đội quân | Đủ 32 quân ở vị trí ban đầu | Chạm vào quân cờ để nghe tên. Bên cạnh có 6 ô hình (Xe, Mã, Tượng, Hậu, Vua, Tốt), sáng lên khi bé đã chạm đúng loại đó (quân trắng hay đen đều được). Chạm đủ 6 loại là xong màn | "Đây là bàn cờ lúc bắt đầu chơi. Quân trắng ở dưới là của con, quân đen ở trên là của bạn. Quân trắng luôn đi trước." Chạm quân: "Quân Mã trắng." / "Quân Hậu đen."… |

- Màn 1 đi sai thì dùng gợi ý tăng dần như mục 5.6 (lần 3 nhấp nháy ô h1).
- Màn 2 không có "sai": chạm ô trống thì Cú nhắc "Con chạm vào một quân cờ nhé!".

### 6.2. Bài "Xếp quân" — bày bàn cờ (v0.5, học SAU quân Tốt)
Thẻ đứng sau 6 quân. 1 màn, 1 sao.

- Quân đen đã xếp sẵn ở phía trên làm mẫu (như soi gương). Quân trắng nằm trong **khay** bên cạnh bàn.
- Cú gọi lần lượt từng nhóm: **2 Xe → 2 Mã → 2 Tượng → Hậu → Vua → 8 Tốt**. Khay chỉ hiện quân đang cần xếp (to, nhấp nhẹ). Bé chỉ cần **chạm vào ô đúng trên bàn**, quân tự đi vào ô đó.
- Ô đúng là ô còn trống của nhóm đó: Xe a1 / h1, Mã b1 / g1, Tượng c1 / f1, Hậu d1, Vua e1. Riêng Tốt: chạm một ô bất kỳ ở hàng 2 thì cả 8 Tốt xếp vào (đỡ phải chạm 8 lần).
- Câu gợi ý theo nhóm: Xe "đứng ở hai góc"; Mã "đứng cạnh Xe"; Tượng "đứng cạnh Mã"; Hậu "**Hậu trắng đứng ô sáng**, ô ở giữa còn lại bên trái"; Vua "ô cuối cùng còn trống"; Tốt "cả hàng thứ hai, đứng trước các quân".
- Đi sai: gợi ý tăng dần như mục 5.6 (lần 2 nói câu gợi ý của nhóm, lần 3 nhấp nháy một ô đúng).
- Xếp xong: Cú khen + "Giờ con đã biết bày bàn cờ rồi! Mình chơi một ván với Cú nhé?"

### 6.3. Chơi với Cú — ván cờ vua đầy đủ (v0.5)
Thẻ "Chơi với Cú" trên trang chủ, luôn mở. Nếu bé chưa học xong 6 quân, Cú vẫn cho chơi nhưng nói: "Con học xong các quân cờ thì chơi sẽ dễ hơn đấy!".

**Luật:** đúng luật cờ vua chuẩn: chiếu, không được đi nước làm Vua mình bị chiếu, **chiếu hết**, **hết nước đi = hoà**, **nhập thành**, **bắt tốt qua đường**, **phong cấp**. Hoà khi chỉ còn hai Vua (hoặc Vua + một Mã / một Tượng). Không xét hoà do lặp 3 lần hay luật 50 nước (ván của bé ngắn; có nút "Ván mới").
- Phong cấp (từ v0.7): khi Tốt của bé tới hàng 8, hiện bảng **4 quân to: Hậu, Xe, Tượng, Mã** (Hậu đứng đầu, có viền nổi bật). Cú nói: "Tốt lên tới cuối bàn rồi! Con muốn Tốt biến thành quân gì?". Chạm một quân thì đi nước đó; chạm "↩ Thôi" thì huỷ, Tốt chưa đi. Cú (máy) luôn phong Hậu.

**Thao tác:**
- Bé cầm quân trắng, đi trước. Chạm quân của mình → chấm xanh các ô đi được → chạm ô đích. Chạm quân khác của mình để đổi quân. Chạm ô không đi được thì quân lắc nhẹ, không có âm báo lỗi.
- Nước vừa đi (của bé và của Cú) được tô nhạt hai ô đi / đến để bé thấy Cú vừa đi gì.
- Bị chiếu: ô Vua tô đỏ, Cú nói "Chiếu! Con phải cứu Vua nhé." Lúc đó chỉ những nước cứu Vua mới có chấm xanh.
- Nút: **↩ Đi lại** (lùi một lượt: nước của Cú và nước của bé), **💡 Gợi ý** (nhấp nháy quân nên đi và ô nên đến), **🔄 Ván mới** (hỏi lại một lần).

**Mức của Cú (từ v0.7):** khi bấm **🔄 Ván mới**, bảng hỏi hiện 2 nút to **🐣 Cú dễ** và **🦉 Cú vừa** (và "↩ Chơi tiếp"). Mức được ghi nhớ cho lần sau và lưu cùng ván dở; mặc định là Dễ. Ô trạng thái bên cạnh bàn cờ ghi "Cú dễ" / "Cú vừa".

**🦉 Cú vừa:** luôn chiếu hết khi có thể; với mỗi nước, xét luôn nước bé đáp lại tốt nhất (2 nước), chọn nước giữ được nhiều quân nhất, có thêm chút ngẫu nhiên để không đi giống nhau mọi ván. Vì vậy Cú vừa biết ăn quân bị bỏ trống và không tự dâng quân, nhưng không tính xa hơn.

**🐣 Cú dễ** — cố tình đi yếu để bé có cơ hội thắng:
- Mỗi nước, Cú chọn ngẫu nhiên trong các nước hợp lệ. Có ~40% khả năng Cú ăn quân giá trị cao nhất đang ăn được.
- Cú chỉ đi nước chiếu hết với khả năng ~30% (để ván vẫn có lúc kết thúc).
- Cú suy nghĩ 0,6–1 giây (có hoạt ảnh Cú nghiêng đầu) rồi mới đi. Các con số này nằm trong code, chỉnh được sau khi cho bé chơi thử.
- Gợi ý cho bé dùng cách tính tốt hơn: xét 2 nước (nước của bé + nước Cú đáp lại tốt nhất), chọn nước được nhiều quân nhất.

**Kết thúc ván:**
- Bé chiếu hết: pháo hoa, "Con thắng rồi! Giỏi quá!", +1 ván thắng.
- Cú chiếu hết: "Cú thắng ván này rồi. Mình chơi ván mới nhé!" — không buồn, không trừ gì.
- Hoà: "Hoà rồi! Hai bạn đều giỏi."
- Góc bố mẹ hiện số ván đã chơi / thắng / thua / hoà, **riêng cho Cú dễ và Cú vừa**.
- Ván đang chơi dở được lưu lại (localStorage); mở lại app thì chơi tiếp được.

**Bộ luật đầy đủ** nằm ở file riêng `chess-full.js` (hàm thuần), không đụng tới bộ luật "Lấy ngôi sao". Kiểm tra bằng **perft** (đếm số nước đi theo độ sâu, kết quả chuẩn đã được công nhận):

| Thế cờ | Độ sâu 1 | 2 | 3 |
|---|---|---|---|
| Vị trí ban đầu | 20 | 400 | 8 902 |
| "Kiwipete" (nhiều nhập thành, qua đường, phong cấp) | 48 | 2 039 | 97 862 |
| Thế 3 (tàn cuộc nhiều chiếu, qua đường) | 14 | 191 | 2 812 |

Cùng các test riêng: chiếu hết (ví dụ thế chiếu hết nhanh 4 nước "Scholar's mate"), hết nước = hoà, không nhập thành khi bị chiếu / đi qua ô bị tấn công, bắt tốt qua đường chỉ ngay nước sau, không đi nước để Vua bị chiếu.

---

## 7. Luồng màn hình
```
Màn chào (▶ Bắt đầu)
   └─ Trang chủ (🔒 Góc bố mẹ — nhấn giữ 3 giây; 🏠 ở mọi màn để về đây)
        ├─ [Bàn cờ] → Màn 1 ô sáng/tối → Màn 2 hai đội quân
        ├─ 6 quân, mỗi quân có ⭐ tiến độ
        │     └─ Giới thiệu quân → Màn 1 → … → 🏆 Học xong quân → "Học quân tiếp theo"
        ├─ [Xếp quân] → bày quân trắng vào đúng chỗ
        ├─ [Chơi với Cú] → ván cờ đầy đủ, ván dở được lưu
        └─ Góc bố mẹ: phép nhân (ví dụ "7 × 8 = ?", chọn 1 trong 4 đáp án)
              → tiến độ · gợi ý chơi cùng con · bật/tắt tiếng · xoá tiến độ (hỏi xác nhận 2 lần)
```

---

## 8. Kỹ thuật — miễn phí 100%

| Hạng mục | Lựa chọn | Chi phí |
|---|---|---|
| Ứng dụng | HTML/CSS/JavaScript thuần, không framework, không bước build | 0đ |
| **Giọng nói (mặc định, v0.6)** | Giọng tiếng Việt **của máy** qua Web Speech API (iPad "Linh", Android Google, Edge "HoaiMy"). Giọng online chỉ dùng khi đang có mạng | 0đ |
| Giọng nói (dự phòng) | **File MP3 đóng gói sẵn** cho mọi câu thoại, tạo bằng **Piper** (giọng `vi_VN-vais1000-medium`, dữ liệu CC BY 4.0). Dùng khi máy không có giọng tiếng Việt, đang offline mà giọng máy cần mạng, giọng máy báo lỗi, hoặc bố mẹ chọn "Giọng Cú có sẵn" | 0đ |
| Âm thanh hiệu ứng | Tạo bằng Web Audio API | 0đ |
| Hình quân cờ | **Bộ SVG "cburnett"** của Colin M.L. Burnett, lấy từ repo Lichess, giấy phép **GPLv2 trở lên**. 12 file đặt trong `app/pieces/`. Không dùng ký tự Unicode nữa vì mỗi máy hiển thị một kiểu | 0đ |
| Bàn cờ | Vẽ bằng CSS, màu cổ điển kiểu Lichess (ô sáng `#f0d9b5`, ô tối `#b58863`), có chữ a–h và số 1–8 ở mép bàn. Ngôi sao vẽ bằng SVG (không dùng emoji). Chấm xanh to, dễ thấy. Ô có sao mà quân đi tới được thì có vòng xanh bao quanh | 0đ |
| Giấy phép của app | Vì dùng hình cburnett (GPL), toàn bộ app phát hành theo **GPL-2.0-or-later**: có file `LICENSE` ở gốc repo, ghi công tác giả trong `CREDITS.md` và trong Góc bố mẹ. App vốn miễn phí và mã nguồn công khai nên không ảnh hưởng gì | 0đ |
| Lưu tiến độ | localStorage | 0đ |
| Offline | PWA (manifest + service worker) | 0đ |
| Mã nguồn + đăng lên mạng | Làm **giống kid-english / kid-english-6**: repo riêng `github.com/HanhTran2410/be-hoc-co`, nhánh `main`. Mỗi lần push, GitHub Actions (`deploy.yml`) chạy test, test đạt mới đưa thư mục `app/` lên GitHub Pages | 0đ |
| Google Play | **Không làm** ở MVP | 0đ |

**Giọng nói, chi tiết:**
- **(v0.6) Đã chọn Piper, không dùng `edge-tts`** vì Microsoft không công bố quyền phát lại âm thanh tạo bằng `edge-tts`. Các dòng dưới đây về `edge-tts` giữ lại để tham khảo; script vẫn tạo được giọng HoaiMy vào thư mục riêng để nghe thử, nhưng không cho ghi vào `app/audio/`.
- **Công cụ đã cân nhắc:** `edge-tts` (gói Python miễn phí), giọng `vi-VN-HoaiMyNeural`, đọc chậm hơn một chút (`--rate=-10%`) và cao giọng nhẹ (`--pitch=+10Hz`) cho vui tai.
  - Công cụ này gọi dịch vụ đọc online của Microsoft Edge theo cách không chính thức. Chỉ cần có mạng **lúc tạo file**, còn app chạy hoàn toàn offline.
  - **Việc phải làm trước khi đăng công khai:** đọc lại điều khoản về việc phát lại file âm thanh tạo ra. Nếu không ổn thì chuyển sang công cụ dự phòng bên dưới. Chỉ cần chạy lại script, không phải sửa app.
- **Công cụ dự phòng:** Piper TTS (mã nguồn mở, chạy offline ngay trên máy), dùng một giọng tiếng Việt có sẵn. Giọng kém tự nhiên hơn HoaiMy.
- **Script `scripts/gen-audio.py`** (`--engine piper`):
  - Đọc toàn bộ câu thoại trong `app/js/content.js` (qua Node) và tạo file MP3 cho mỗi câu, cập nhật `manifest.json` và danh sách cache trong `sw.js`.
  - Câu nào chưa đổi nội dung thì bỏ qua, không tạo lại.
  - Sửa câu thoại trong `data.js` thì chạy lại script là xong.
- **Giấy phép:** chưa commit file MP3 nào lên repo (repo công khai) cho tới khi kiểm tra xong điều khoản phát lại. Nếu chuyển sang Piper thì phải kiểm tra **giấy phép của chính model giọng tiếng Việt** (thường do bộ dữ liệu huấn luyện quyết định), không chỉ giấy phép của phần mềm Piper. Kết quả kiểm tra ghi vào `app/audio/CREDITS.md`: công cụ, tên giọng, giấy phép, ngày tạo file.
- **Danh sách âm thanh `app/audio/manifest.json`** do script tạo ra, dạng `{ "rook.intro.1": "rook-intro-1.mp3", … }`.
  - Test unit báo lỗi nếu một câu thoại trong `data.js` không có file MP3 tương ứng, hoặc nếu manifest trỏ tới file không tồn tại (AC18).
  - Lúc phát triển, có thể chạy test với cờ cho phép thiếu MP3.
- Mỗi câu thoại có một mã (ví dụ `rook.intro.1`), và `data.js` gắn mã đó với một file `audio/rook-intro-1.mp3`.
- Nghe lại toàn bộ file sau khi tạo. Câu nào đọc sai dấu hoặc ngắt nghỉ lạ thì viết lại câu đó (thêm dấu phẩy, đổi từ).
- Khoảng 90 câu, mono 32 kbps, tổng dung lượng khoảng 1,5–2 MB.
- Khi phát câu mới thì dừng câu đang phát, không để các câu nói chồng lên nhau.

**Quyền riêng tư (viết đúng như sẽ làm):**
- Không có tài khoản, không quảng cáo, không analytics hay tracking.
- Ứng dụng không gửi dữ liệu nào đi đâu. Tiến độ chỉ lưu trên thiết bị.
- Nhà cung cấp hosting (GitHub) có thể ghi log truy cập theo chính sách riêng của họ.

**Dữ liệu tiến độ (localStorage, key `beHocCo`):**
```json
{
  "version": 1,
  "chess": { "rook": { "stars": 3, "levelsDone": [true, true, true, false, false] }, "board": { … }, "setup": { … } },
  "settings": { "sound": true, "voice": "device" },
  "play": { "game": { "history": ["<FEN>", …], "last": { "from": 12, "to": 28 } }, "stats": { "played": 0, "won": 0, "lost": 0, "drawn": 0 } }
}
```
- Khi `version` thay đổi thì chuyển dữ liệu cũ sang định dạng mới.
- Dữ liệu JSON hỏng thì đặt lại về mặc định, không để app bị treo.
- Trình duyệt không cho ghi (chế độ ẩn danh, bộ nhớ đầy): bé vẫn chơi bình thường. Góc bố mẹ hiện dòng "Máy này không lưu được tiến độ".
- Xoá tiến độ: hộp xác nhận ghi rõ sẽ xoá những gì (sao, ván dở, số ván với Cú), cài đặt âm thanh và giọng được giữ lại.

**PWA / offline** (theo cách `kid-english` đã làm):
- Service worker cache toàn bộ HTML, CSS, JS, icon và **toàn bộ MP3**. Tên cache là `be-hoc-co-<version>`.
- **Cài lần đầu:** chỉ khi đã cache xong mọi tài nguyên thì Góc bố mẹ mới hiện "✅ Đã sẵn sàng chơi không cần mạng". Nếu tải lỗi giữa chừng thì lần mở sau tải lại.
- **Cập nhật:** cache mới phải tải xong hết mới được kích hoạt. Chỉ xoá các cache có tiền tố `be-hoc-co-`, không đụng tới cache của app khác trên cùng domain `HanhTran2410.github.io` (như kid-english).
- **Đường dẫn:** app chạy dưới `https://hanhtran2410.github.io/be-hoc-co/`. Vì vậy mọi đường dẫn (HTML, service worker, manifest, `data.js`) phải là **đường dẫn tương đối**, không viết `/js/...` hay `/audio/...`. Có test UI chạy app dưới thư mục con `/be-hoc-co/` (AC19).

**Bố cục trên máy tính bảng:**
- **Màn hình ngang:** bàn cờ chiếm hết chiều cao, Cú và các nút nằm ở cột bên cạnh.
- **Màn hình dọc:** Cú ở trên, bàn cờ ở giữa, các nút ở dưới.
- Bàn cờ luôn vuông, không bị méo khi xoay máy.
- Máy nhỏ nhất cần hỗ trợ: màn hình rộng 744×1133 (iPad mini) và màn hình rộng 600×960 (Android tablet 7–8 inch). Trên các máy này ô cờ phải ≥ 64px ở cả hai hướng.
- Máy tính: bàn cờ tối đa khoảng 720px.
- Điện thoại và iPad chia đôi màn hình: chơi được, ô ≥ 44px, không bắt buộc đạt 64px.

### Cấu trúc thư mục
Giống kid-english: thư mục `app/` chứa toàn bộ app và được đưa lên mạng nguyên trạng, không có bước build. `npm` chỉ dùng để chạy test và các script.
```
be-hoc-co/
├─ SPEC.md, README.md, LICENSE (GPL-2.0-or-later), CREDITS.md
├─ package.json            # version + script: test, test:ui, serve, gen-audio
├─ playwright.config.js
├─ .github/workflows/deploy.yml
├─ app/                    # ← thư mục được đưa lên GitHub Pages
│  ├─ index.html, manifest.webmanifest, sw.js
│  ├─ icons/
│  ├─ pieces/              # 12 SVG cburnett (wK.svg … bP.svg)
│  ├─ audio/               # MP3 câu thoại + manifest.json + CREDITS.md
│  ├─ fonts/               # Nunito (OFL)
│  ├─ css/app.css
│  └─ js/
│     ├─ app.js            # điều hướng màn hình
│     ├─ storage.js        # tiến độ, version, migrate
│     ├─ sound.js          # âm thanh hiệu ứng
│     ├─ speech.js         # MP3 trước, TTS dự phòng
│     ├─ content.js        # NỘI DUNG bài học + câu thoại
│     ├─ chess-rules.js    # luật "Lấy ngôi sao" (hàm thuần)
│     ├─ game.js           # bàn cờ, sao, gợi ý, trạng thái màn
│     ├─ board-lessons.js  # bài Bàn cờ, bài Xếp quân (6.1, 6.2)
│     ├─ chess-full.js     # luật cờ vua đầy đủ (6.3, perft)
│     ├─ cu-ai.js          # Cú chơi rất dễ + gợi ý cho bé
│     ├─ play.js           # màn Chơi với Cú
│     └─ legacy/           # Rubik tô màu (bản nháp cũ, chưa dùng)
├─ scripts/
│  ├─ serve.mjs            # chạy thử trên máy
│  ├─ make-icons.mjs       # tạo icon PNG từ icon.svg
│  └─ gen-audio.py         # tạo MP3 bằng Piper, chạy trên máy, không chạy trong CI
└─ tests/
   ├─ unit/                # node --test: luật đi, mọi màn giải được, perft, Cú, storage/migrate
   └─ ui/                  # Playwright: luồng chơi, chạm loạn, offline (cổng 4175)
```
- Số phiên bản ghi ở 3 chỗ: `app.js`, `sw.js`, `package.json`. Có một test kiểm tra 3 chỗ này luôn khớp nhau.
- Mỗi bản phát hành là một commit, và commit message ghi rõ thuộc mục nào của SPEC.
- CI chỉ chạy test unit. Test UI chạy trên máy trước khi push.

### Rủi ro
| Rủi ro | Cách xử lý |
|---|---|
| Giọng TTS đọc sai dấu hoặc nghe "robot" | Câu ngắn, nghe lại từng file, sửa câu bị đọc sai. Giọng HoaiMy đọc tiếng Việt khá tự nhiên |
| Điều khoản `edge-tts` không cho phát lại file | Chuyển sang Piper và chạy lại script |
| Bé chạm liên tục hoặc rất nhanh | Khoá thao tác khi đang chạy hoạt ảnh hoặc chuyển màn. Mỗi màn chỉ ghi nhận hoàn thành 1 lần |
| Bé chán nhanh | Màn ngắn, pháo hoa, sao. Có thêm nội dung mới ở v2 |

---

## 9. Tiêu chí nghiệm thu (MVP)
| ID | Tiêu chí | Ưu tiên |
|---|---|---|
| AC01 | Bé 5 tuổi tự bắt đầu chơi được, không cần người lớn giải thích | Must |
| AC02 | Bé tự hoàn thành màn 1 của quân Xe | Must |
| AC03 | Mọi nước đi của quân trắng đều đúng luật ở mục 5.2. Không thể đi nước sai luật | Must |
| AC04 | Đi sai: không có âm báo lỗi, gợi ý tăng dần đúng như bảng 5.6 | Must |
| AC05 | Mọi câu thoại đều có giọng đọc, **kể cả khi offline** | Must |
| AC06 | Bật/tắt tiếng có tác dụng ngay và được ghi nhớ | Must |
| AC07 | Đóng app rồi mở lại vẫn còn tiến độ | Must |
| AC08 | Sau lần mở đầu tiên, tắt mạng vẫn vào bài, chơi, nghe giọng và lưu tiến độ được | Must |
| AC09 | Trên các máy tính bảng ở mục 8 (cả màn hình dọc và ngang): ô cờ ≥ 64px, không phải cuộn trang, bàn cờ không bị méo khi xoay máy | Must |
| AC10 | **Chạm loạn** (chạm 10 lần trong 2 giây, chạm khi đang chuyển màn, bấm "Chơi lại" khi đang chạy hoạt ảnh): không treo, không chuyển nhầm màn, không ghi sai tiến độ | Must |
| AC11 | Chơi liên tục cả 24 màn chơi (và 6 màn giới thiệu) không lỗi | Must |
| AC12 | `npm test` đạt. Với mỗi màn, `solveLevel` tìm được một chuỗi nước đi lấy hết sao, trong đó mọi nước đi lấy từ `getLegalMoves`. Bàn cờ được cập nhật đúng sau mỗi lần ăn quân và sau khi phong cấp | Must |
| AC13 | Xoá tiến độ trong Góc bố mẹ có hỏi xác nhận | Should |
| AC14 | Đăng lên GitHub Pages với link công khai | Must |
| AC15 | Bộ test luật đạt hết: K1–K8 và test của từng quân (mục 5.5) | Must |
| AC16 | Tốt phong cấp đúng thứ tự ở mục 5.4. Sau khi phong cấp, quân đi theo luật Hậu | Must |
| AC17 | Không bao giờ có hai câu thoại phát cùng lúc | Must |
| AC18 | Câu thoại nào cũng có file MP3 trong manifest, và mọi file trong manifest đều tồn tại | Must |
| AC19 | App chạy đúng dưới thư mục con `/be-hoc-co/`, kể cả khi offline | Must |
| AC20 | Bài Bàn cờ: chạm h1 qua màn 1; chạm đủ 6 loại quân qua màn 2 (mục 6.1) | Must |
| AC21 | Bài Xếp quân: xếp đúng thứ tự Xe → Mã → Tượng → Hậu → Vua → Tốt, sai có gợi ý tăng dần, xếp xong ra đúng thế ban đầu (mục 6.2) | Must |
| AC22 | Bộ luật đầy đủ đạt perft ở bảng mục 6.3 và các test chiếu hết / hoà / nhập thành / qua đường / phong cấp | Must |
| AC23 | Chơi với Cú: chỉ có chấm xanh ở nước hợp lệ; bị chiếu thì Vua tô đỏ; Cú đi trong 1,5 giây; Đi lại, Gợi ý, Ván mới hoạt động | Must |
| AC24 | Ván với Cú kết thúc đúng (bé thắng / Cú thắng / hoà) và ván dở được lưu, mở lại chơi tiếp được | Must |
| AC25 | Phong cấp trong ván với Cú: hiện bảng 4 quân, chọn quân nào thành quân đó; "Thôi" thì Tốt chưa đi | Must |
| AC26 | Cú vừa: luôn chiếu hết khi có thể, ăn quân bị bỏ trống, không đi quân vào chỗ bị ăn không lời; mức được nhớ và lưu cùng ván dở; thống kê tách theo mức | Must |

---

## 10. Kế hoạch theo mốc
| Mốc | Nội dung | Điều kiện để qua mốc |
|---|---|---|
| 0 | Chốt spec v0.3, rồi v0.4 (quân bạn) | ✅ Bạn đã duyệt |
| 1 | **Dựng repo:** `git init`, cấu trúc `app/`, `deploy.yml`, tạo repo GitHub `be-hoc-co`, bật GitHub Pages. **Bộ luật của cả 6 quân** (`chess-rules.js`, `solveLevel`) cùng toàn bộ test unit, làm ngay từ đầu. **Kiểm tra giấy phép TTS** trước khi commit MP3. **Làm trọn quân Xe:** màn chào, trang chủ, bàn 8x8, 4 màn Xe, gợi ý tăng dần, script tạo MP3 + MP3 cho các câu của Xe, lưu tiến độ, PWA cơ bản | AC02–AC08, AC10, AC12 (với 4 màn Xe), AC15, AC17–AC19 |
| 2 | Cho 2–3 bé chơi thử mốc 1. Quan sát bé có hiểu lời Cú không, hay chạm sai ở đâu, tốc độ đọc có hợp không | AC01, AC02 với bé thật |
| 3 | Thêm 5 quân còn lại (24 màn chơi), Góc bố mẹ, tạo MP3 cho toàn bộ câu thoại | Toàn bộ test unit + UI đạt. ✅ Đã mở đủ 6 quân (0.2.0) và thêm quân bạn (0.3.0); còn MP3 |
| 3b | Bài Bàn cờ + bài Xếp quân (mục 6.1, 6.2) | AC20, AC21. ✅ Bản 0.4.0 |
| 3c | Bộ luật đầy đủ + Chơi với Cú (mục 6.3) | AC22–AC24. ✅ Bản 0.5.0 |
| 3d | Chọn quân khi phong cấp + Cú mức vừa (mục 6.3) | AC25, AC26. ✅ Bản 0.7.0 |
| 4 | QA trên máy thật (iPad, iPad mini, Android tablet, máy tính): offline, xoay màn hình, âm thanh (giọng máy + MP3), lưu tiến độ, chơi với Cú | AC01–AC24 |
| 5 | Công bố link cho nhóm phụ huynh | Phát hành |
| 6 | Phiên bản 2 | Sau khi có phản hồi |

Ghi chú: link GitHub Pages hoạt động từ mốc 1 (vì repo công khai), nhưng chưa chia sẻ cho ai trước mốc 5.

Ghi chú về code nháp hiện có (bàn 5x5/6x6, có cả Rubik):
- Sẽ được làm lại theo spec này ở mốc 1.
- Phần Rubik được ẩn đi, chưa xoá.
- Bản nháp đang có lỗi: Tốt vẫn đi được 2 ô khi không đứng ở hàng xuất phát. Lỗi này được sửa bằng luật "chỉ khi ở hàng 2" ở mục 5.2.

---

## 11. Các quyết định đã chốt
| Câu hỏi | Quyết định |
|---|---|
| Tên app | **Bé Học Cờ** |
| Hình quân cờ | **Bộ cburnett**, chuẩn như quân cờ thật ✅ (bạn đã chọn ngày 2026-12-02 sau khi so sánh 3 kiểu: Unicode, cburnett, tự vẽ) |
| Nhân vật dẫn | **Bạn Cú 🦉**: mắt to, màu nâu kem và vàng nhạt, biết chớp mắt, vỗ cánh khi bé làm đúng |
| Thiết bị chính | **Máy tính bảng** ✅ (bạn đã chọn) |
| Rubik trong MVP | **Không.** Chuyển sang v2 |
| Giọng nói | ✅ (2026-12-03) **Giọng tiếng Việt của máy là mặc định**; MP3 **Piper** (`vais1000`, CC BY 4.0) là dự phòng và là lựa chọn "Giọng Cú có sẵn" ở Góc bố mẹ. Không dùng `edge-tts` (không có giấy phép phát lại) |
| Google Play | **Chưa làm.** PWA là đủ |

Muốn đổi dòng nào trong bảng trên thì cập nhật spec (thêm một mục ở phần 0. Lịch sử thay đổi) trước khi code.
