# SPEC — Chơi với Cú: thêm mức 🦅 Cú giỏi (v0.1, ĐÃ CHỐT)

Bổ sung cho `SPEC.md` mục 6.3 (Chơi với Cú). Hiện có 2 mức: 🐣 Cú dễ (cố tình đi yếu), 🦉 Cú vừa (tính 2 nước: nước của Cú + nước bé đáp lại).

## 1. Mục tiêu
Mức thứ 3 cho bé đã thắng Cú vừa nhiều lần, hoặc cho bố mẹ / anh chị chơi. Cú giỏi **tính sâu hơn** nên không bỏ quân vô cớ, biết đòn đơn giản (bắt đôi, ghim), biết chiếu hết trong 2 nước.

## 2. Cách chơi của 🦅 Cú giỏi
- **Tìm nước bằng alpha-beta**, sâu dần (2 → 3 → 4 nửa nước…) cho tới khi hết **thời gian nghĩ ~1 giây** (máy yếu thì dừng ở độ sâu thấp hơn, không bao giờ treo).
- **Tính tiếp các nước ăn quân** ở cuối (quiescence) để không bị "ăn rồi bị ăn lại" mà không thấy.
- **Chấm điểm thế cờ**: số quân (Tốt 1, Mã 3, Tượng 3, Xe 5, Hậu 9) + vị trí quân (Mã, Tượng ra giữa bàn; Tốt tiến lên; Vua trốn vào góc khi còn nhiều quân, ra giữa ở tàn cuộc).
- **Luôn chiếu hết khi có thể**, chọn đường chiếu hết nhanh nhất; tránh bị chiếu hết.
- **Hoà**: thế đang hơn thì tránh hoà (hết nước); đang thua nhiều thì chấp nhận hoà.
- **Chút ngẫu nhiên**: các nước bằng điểm (chênh < 0,1 Tốt) chọn ngẫu nhiên, để mỗi ván đi khác nhau.
- Phong cấp luôn thành Hậu (như các mức khác).

Độ mạnh dự kiến: thắng chắc Cú vừa (test tự động: ≥ 18/20 ván, mục 5), mạnh ngang người mới chơi vài tháng. Không nhằm mạnh như máy cờ thật.

## 3. Giao diện
- Bảng "Ván mới" và thẻ kết thúc ván: thêm nút thứ 3 **🦅 Cú giỏi** cạnh 🐣 Cú dễ / 🦉 Cú vừa (3 nút cùng một hàng; điện thoại thì xuống dòng gọn gàng).
- Ô trạng thái: "🦅 Cú giỏi". Khi Cú nghĩ: "💭 Cú đang nghĩ…" như cũ (có thể lâu hơn, tối đa ~1,5 giây kể cả hoạt ảnh).
- Chọn mức giỏi, Cú nói: "Cú chơi khó nhé! Cú sẽ tính rất kỹ, con cố gắng lên nha!".
- Mức được nhớ và lưu cùng ván dở như 2 mức kia.
- **💡 Gợi ý** cho bé vẫn dùng cách tính 2 nước như hiện nay (không gợi ý bằng sức Cú giỏi).
- Góc bố mẹ: thống kê thêm dòng "Chơi với 🦅 Cú giỏi: … ván, thắng / thua / hoà".

## 4. Kỹ thuật
- `cu-ai.js`: thêm `cuMoveHard(pos, { timeMs, rand })`, `cuMoveAt('hard', …)`. Thuần JS, không cần thư viện.
- Chạy ngay trong trang (không dùng Web Worker): Cú tính sau khi đã hiện "Cú đang nghĩ…", giới hạn thời gian nên trang không đứng lâu.
- `storage.js`: `CU_LEVELS = ['easy', 'medium', 'hard']`; dữ liệu cũ không có `hard` → số ván 0.
- Câu nói mới có MP3 (gen-audio).

## 5. Kiểm tra
**Unit**
| Mã | Kiểm tra |
|---|---|
| H1 | Có chiếu hết 1 nước → luôn đi nước đó (nhiều thế khác nhau) |
| H2 | Có chiếu hết 2 nước (Cú đi – bé đáp gì cũng thua) → Cú tìm ra |
| H3 | Không đi quân vào chỗ bị ăn không lời; thấy bắt đôi Mã đơn giản |
| H4 | Mỗi nước trả về trong thời gian giới hạn (đo với giới hạn 1 giây, thế cờ giữa ván nhiều quân) |
| H5 | Đấu tự động Cú giỏi vs Cú vừa (150 ms mỗi nước; `npm test` chạy 4 ván, `CU_FULL=1` chạy đủ 20 ván): Cú giỏi thắng ≥ 18 ván, không thua ván nào |
| H6 | Storage: mức `hard` được nhớ; thống kê 3 mức tách riêng; dữ liệu cũ vẫn đọc được |

**Giao diện**
| Mã | Kiểm tra |
|---|---|
| HA1 | "Ván mới" có 3 nút mức; chọn Cú giỏi → ô trạng thái "Cú giỏi", nhớ sau khi tải lại |
| HA2 | Cú giỏi đáp lại trong ≤ 2 giây; bàn không bị khoá sau nước của Cú |
| HA3 | Cú giỏi ăn ngay quân bị bỏ trống; Góc bố mẹ có dòng thống kê Cú giỏi |
| HA4 | Điện thoại / iPad dọc: 3 nút mức nằm gọn trong màn hình |

## 6. Kế hoạch
Một mốc: **C-1 ✅** — làm hết mục 2–4, qua H1–H6, HA1–HA4 → nâng phiên bản, commit & đẩy lên.

## 7. Đã chốt
1. Tên mức: **🦅 Cú giỏi**.
2. Thời gian nghĩ ~1 giây mỗi nước.
