# Bé Học Cờ

PWA miễn phí giúp bé 5–6 tuổi học **cách đi quân cờ vua** cùng bạn Cú: chạm là chơi, có giọng đọc tiếng Việt, chơi được khi không có mạng. Không quảng cáo, không tài khoản, không gửi dữ liệu đi đâu.

Đặc tả: [SPEC.md](SPEC.md).

## Chạy thử trên máy

```
node scripts/serve.mjs 8080
```
Mở http://localhost:8080/be-hoc-co/ (giống đường dẫn trên GitHub Pages).

## Test

```
npm test          # test unit: luật cờ, 24 màn giải được, lưu tiến độ, đóng gói (không cần cài gì)
npm install       # một lần, để có Playwright
npx playwright test   # test giao diện (cổng 4175)
```

## Giọng bạn Cú

Mặc định app dùng giọng tiếng Việt của máy (iPad, Android, Edge). Máy không có giọng tiếng Việt thì phát file MP3 trong `app/audio/` (tạo bằng Piper, xem `app/audio/CREDITS.md`).

Thêm hoặc sửa câu thoại trong `app/js/content.js` thì tạo lại MP3 (cần Python + `pip install piper-tts lameenc`):

```
python scripts/gen-audio.py --engine piper
```

`npm test` sẽ báo lỗi nếu câu thoại nào chưa có MP3.

## Sửa nội dung bài học

Mọi màn chơi và câu thoại nằm trong `app/js/content.js`. Sửa xong chạy `npm test` để kiểm tra màn vẫn giải được.
Thêm/bớt file trong `app/` thì cập nhật danh sách `ASSETS` trong `app/sw.js`; mỗi lần phát hành tăng số phiên bản ở `app/js/app.js`, `app/sw.js`, `package.json`.

## Giấy phép

GPL-2.0-or-later — xem [LICENSE](LICENSE) và [CREDITS.md](CREDITS.md).
