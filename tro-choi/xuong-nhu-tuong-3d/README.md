# Xưởng Nhũ Tương 3D

Trò chơi 3D chạy trên trình duyệt: bạn là kỹ sư ca của một xưởng pilot nhỏ, chỉnh dây chuyền (bồn pha, máy khuấy rotor–stator, máy đồng hóa áp cao, bộ làm lạnh, chai) để giao 3 đơn hàng mỗi ca. Mỗi mẻ được chấm bằng **ba chỉ tiêu riêng**: chi phí, năng lượng đồng hóa, số ngày còn đạt. Không có điểm tổng, không bảng xếp hạng, không đồng hồ, không chuỗi ngày, không mua bán.

Thiết kế: `THIET-KE.md`. Không cần cài gì: mở `index.html` qua một máy chủ tĩnh (GitHub Pages, hoặc `npx serve .`).

## Khoa học lấy từ đâu
`js/lab/mo-hinh.js` và `js/cong-thuc.js` là bản **chép nguyên văn** từ repo [nhu-tuong](https://github.com/vinh210a1-ship-it/nhu-tuong) (commit 5979d7c, phòng lab ảo đã qua Kiểm định). Không sửa hai file này ở đây; muốn đổi mô hình thì đổi ở nhu-tuong rồi chép lại và cập nhật mã băm trong `kiem/kiem.mjs`.
Phần mới của trò chơi (`js/don-hang.js`) chỉ là **luật chơi** [T]: ngưỡng đơn hàng, cách chấm sao, cách sinh ca. Nhãn: N có nguồn, K sách nền/định nghĩa, T số minh họa hoặc luật chơi, G suy luận.

## Thư mục
| File | Việc |
|---|---|
| `index.html` | Khung trang, kiểu chữ, màu |
| `js/tro-choi.js` | Vòng chơi, bảng chỉnh máy, màn kết quả, sổ tay |
| `js/canh-3d.js` | Cảnh 3D (Three.js 0.160.0 nạp từ jsDelivr) |
| `js/don-hang.js` | Đơn hàng, ca (seed), 3 chỉ tiêu, sao, gợi ý 3 nấc |
| `js/moc.js` | Mốc sao tính sẵn (sinh bởi `kiem/tao-moc.mjs`) |
| `kiem/kiem.mjs` | Phép kiểm: mô hình đúng bản gốc, mọi đơn có lời giải 3 sao, seed lặp lại được |
| `kiem/chup.mjs` | Kiểm bằng trình duyệt (Playwright): chạy một mẻ ở 1280 px và 390 px, bắt lỗi console |

## Lệnh
```bash
node kiem/kiem.mjs          # phép kiểm luật chơi (~6 giây)
node kiem/tao-moc.mjs       # tính lại mốc sao khi đổi khuôn đơn
node kiem/chup.mjs <thư-mục-ảnh>   # cần playwright
```

Giấy phép: MIT (mã), giống repo nhu-tuong.
