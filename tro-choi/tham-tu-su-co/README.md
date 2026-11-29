# Thám tử sự cố

Game điều tra sự cố nhũ tương bằng tiếng Việt. Mỗi hồ sơ là một mẻ hỏng: người chơi chọn phép thử (tối đa 4), đoán trước kết quả, loại trừ giả thuyết, rồi chốt nguyên nhân và cách sửa. Bản chơi thử có 6 hồ sơ: kem hóa, keo tụ, hợp giọt, Ostwald ripening, đảo pha, oxy hóa lipid.

Người chơi dự kiến: sinh viên và kỹ thuật viên ngành thực phẩm.

**Vị trí tạm:** thư mục này nằm trong repo nhu-tuong nhưng ở ngoài `public/` và `src/`, nên **không** được dựng hay đăng lên web. Muốn đăng thì chuyển (hoặc chép) vào `public/tro-choi/tham-tu-su-co/`; muốn tách repo thì chép nguyên thư mục ra. `package.json` trong thư mục chỉ để Node đọc các tệp `.js` như CommonJS (repo gốc đặt `"type": "module"`).

## Nội dung lấy từ đâu

- Kết quả phép thử là **mô phỏng định tính** theo bảng chẩn đoán của web [Nhũ tương](https://vinh210a1-ship-it.github.io/nhu-tuong/nhu-tuong/su-co-thiet-ke/) (bài "Xử lý sự cố", mục 1 và 2). Bảng đó tự ghi là tổng hợp từ cơ chế, chưa phải số đo của một sản phẩm cụ thể, nên game gắn nhãn **G** cho mọi kết quả.
- Số tính minh họa (Stokes) mang nhãn **T** và được tính bằng hàm `STOKES` trong `du-lieu.js`.
- Câu có nhãn **N** chỉ chép lại câu đã có nguồn trên web (`gumus2017`, `chang2012`).
- Mã mẫu, số ngày, lời khách trong hồ sơ là bối cảnh giả định.

## Không dùng

Chuỗi ngày, bảng xếp hạng, đồng hồ đếm ngược, thông báo đẩy, phần thưởng ngẫu nhiên, mua bán. Tiến độ chỉ lưu trong trình duyệt (localStorage); bị chặn thì vẫn chơi được. Câu ôn của mỗi hồ sơ đã giải hiện ở trang đầu sau ít nhất 20 giờ, không tính điểm.

## Tệp

| Tệp | Việc |
|---|---|
| `index.html`, `kieu.css` | Trang và kiểu (sáng/tối theo máy) |
| `du-lieu.js` | Hồ sơ, nguyên nhân, phép thử, bảng nguyên nhân → kết quả, câu ôn |
| `luat.js` | Luật suy luận (giả thuyết còn khớp, gợi ý nấc 2, cách ngắn nhất) |
| `tro-choi.js` | Giao diện và luồng chơi |
| `kiem/kiem-ho-so.mjs` | Kiểm nội dung: đủ bảng, mọi hồ sơ giải được ≤ 3 phép thử, số Stokes khớp tính tay, không có đồng hồ/thông báo, khóa nguồn hợp lệ |
| `kiem/kiem-trinh-duyet.mjs` | Chơi hết 6 hồ sơ bằng Chromium ở 390 px sáng/tối và 1280 px; kiểm tràn ngang, câu ôn, chặn localStorage |

## Chạy

Mở `index.html` bằng trình duyệt (không cần máy chủ). Địa chỉ `?ho-so=3` mở thẳng hồ sơ 3.

```bash
node kiem/kiem-ho-so.mjs              # không cần cài gì
node kiem/kiem-trinh-duyet.mjs anh/   # cần Playwright + Chromium; ảnh chụp ra thư mục anh/
```

Thêm hồ sơ: thêm một mục vào `HO_SO` trong `du-lieu.js` (nguyên nhân phải có trong `NGUYEN_NHAN`), rồi chạy hai phép kiểm.

## Giấy phép

Theo repo: mã MIT (`LICENSE`), chữ CC BY 4.0 (`LICENSE-NOI-DUNG.md`).
