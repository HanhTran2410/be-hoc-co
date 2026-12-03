# Giọng đọc (file MP3)

Các file `*.mp3` trong thư mục này là **giọng dự phòng** của bạn Cú, dùng khi máy không có giọng tiếng Việt
(hoặc khi bố mẹ chọn "Giọng Cú có sẵn" trong Góc bố mẹ). Mặc định app dùng giọng tiếng Việt của máy (SPEC v0.6 mục 8).

| Mục | Thông tin |
|---|---|
| Công cụ | [Piper TTS](https://github.com/OHF-Voice/piper1-gpl) (`piper-tts` 1.8.0), chạy offline trên máy |
| Giọng | `vi_VN-vais1000-medium` từ [rhasspy/piper-voices](https://huggingface.co/rhasspy/piper-voices/tree/main/vi/vi_VN/vais1000/medium) (MIT) |
| Dữ liệu huấn luyện | VAIS-1000 Vietnamese Speech Synthesis Corpus — https://ieee-dataport.org/documents/vais-1000-vietnamese-speech-synthesis-corpus — giấy phép **CC BY 4.0** (theo MODEL_CARD của giọng) |
| Mô hình gốc | Tinh chỉnh từ giọng tiếng Anh `hifi_tts_92` của Piper (bộ dữ liệu Hi-Fi TTS) |
| Ngày tạo | 2026-12-03 |
| Cách tạo lại | `python scripts/gen-audio.py --engine piper` (chỉ tạo lại câu đã đổi) |

Không dùng `edge-tts` (giọng HoaiMy của Microsoft) cho file đưa lên mạng: Microsoft không công bố quyền phát lại âm thanh tạo theo cách đó.
