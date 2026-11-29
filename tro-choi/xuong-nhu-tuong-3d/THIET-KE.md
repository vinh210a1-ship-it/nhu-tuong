# Game 3D thứ hai: "Xưởng Nhũ Tương 3D" — thiết kế gói 1 (29/11/2026)

Đọc trước: `game/3-MO-TIP-GAME-CUON-NHAT-2026-11-29.md`, `game/DE-XUAT-DE-TAI-GAME-CHO-VINH-2026-11-28.md`.
Nhãn: [N] có nguồn (đã kiểm ở web nhu-tuong), [K] sách nền/định nghĩa, [T] số minh họa/luật chơi, [G] suy luận chưa kiểm trên người chơi.

## 1. Chốt (phương án luồng nghiêng về, theo toàn quyền)
- **Mô típ:** số 2 "Tối ưu nhiều chỉ tiêu" làm lõi + số 3 "lượt ngắn" làm khung nhịp. Khác hẳn game 1 (bí ẩn cần giải). [G]
- **Bối cảnh 3D:** một xưởng pilot nhỏ nhìn từ trên xuống, xoay được: bồn dầu, bồn nước, bồn khuấy rotor–stator, máy đồng hóa áp suất cao, bộ làm lạnh, chai thành phẩm. Bấm vào máy để chỉnh.
- **Công nghệ:** trang web tĩnh, Three.js 0.160.0 (thư viện vẽ 3D trên trình duyệt) nạp từ CDN jsDelivr, không cần cài gì. Đăng GitHub Pages khi có repo riêng.
- **Bộ máy khoa học:** chép NGUYÊN VĂN `public/phong-lab/mo-hinh.js` + `public/cong-thuc.js` của repo nhu-tuong (commit 5979d7c, MIT, cùng chủ) — mọi nhãn N/K/T đã được Kiểm định ở web. Game KHÔNG thêm định luật mới ở gói 1. Phần mới chỉ là luật chơi [T].
- **Người chơi:** sinh viên, kỹ thuật viên thực phẩm (giống game 1).

## 2. Vòng lặp lõi (lời thường)
1. Nhận **đơn hàng** (ví dụ "sữa hạt 3% dầu, bán 7 ngày, không tách lớp").
2. Bấm từng máy trong xưởng 3D để chỉnh: chất nhũ hóa và %, xanthan %, tốc độ và thời gian khuấy, áp suất và số lần đồng hóa, làm lạnh giữa các lần.
3. (Tùy chọn) **đoán trước**: "mẻ này đạt hay không?" — cơ chế đoán trước tăng tò mò và nhớ (Brod 2019, 2022) [A-abs theo sổ nguồn game].
4. Bấm **Chạy mẻ**: dòng chảy qua ống, giọt nhỏ dần qua từng máy; chai cuối "tua" tới ngày bán, hiện các lớp (váng dầu, kem, đục, nước trong) theo `ongNghiem()`.
5. Nhận **3 số độc lập**: Chi phí (nghìn đ/kg) [T], Năng lượng đồng hóa (kJ/kg, E_V ≈ ΔP) [K], Số ngày còn đạt (biên ổn định) [T theo mô hình]. Không có điểm tổng.
6. **Biểu đồ các mẻ của chính bạn** (chi phí × ngày ổn định), đường "biên tốt nhất" (Pareto: không mẻ nào khác vừa rẻ hơn vừa bền hơn). Không bảng xếp hạng (sổ nguồn: bảng xếp hạng hay gây nản) [A-abs].

## 3. Chỉ tiêu "xong" và sao (luật chơi [T])
- ★1: đạt yêu cầu đơn hàng (CI < ngưỡng sau N ngày, không váng, không vón, đủ điều kiện riêng).
- ★2: đạt yêu cầu VÀ chi phí ≤ mốc rẻ. ★3: đạt yêu cầu VÀ năng lượng ≤ mốc tiết kiệm.
- Mốc rẻ/tiết kiệm = giá trị tốt nhất do máy tự **dò lưới** (thử hàng chục nghìn tổ hợp) × 1,15, nên luôn đạt được; phép kiểm `kiem/kiem.mjs` chứng minh mọi đơn có lời giải.

## 4. Khung lượt ngắn (roguelike nhẹ, không bẫy)
- Một **ca** = 3 đơn hàng, sinh theo **số ca** (seed: cùng số ca thì cùng đề, chia sẻ cho bạn được, địa chỉ `#ca-1234`). Mỗi ca 10–20 phút [G].
- Hết ca: **màn tổng kết** "hôm nay bạn đã gặp các hiện tượng…" = điểm dừng tự nhiên.
- **Giữ lại giữa các ca:** Sổ tay kỹ sư (mỗi hiện tượng gặp lần đầu ghi một trang, kèm nhãn nguồn). Chỉ là kiến thức, không phải sức mạnh.
- **Không có:** chuỗi ngày, đồng hồ đếm ngược, năng lượng chờ, mua bán, thông báo, bảng xếp hạng.
- **Gợi ý 3 nấc** khi trượt (Alfieri 2011: khám phá có hướng dẫn +0,30, không hướng dẫn −0,38) [A]: nấc 1 chuyện gì xảy ra, nấc 2 máy nào, nấc 3 chỉnh chiều nào.

## 5. Đơn hàng mẫu (5 khuôn, biến thể theo seed)
| Khuôn | Dầu | Ngày, nhiệt độ | Yêu cầu chính | Hiện tượng học được |
|---|---|---|---|---|
| Sữa hạt | 2–4% hướng dương/đậu nành | 7 ngày, 25 °C | CI < 10% | Stokes: giọt nhỏ mới đứng được |
| Kem béo lạnh | 15–20% | 14 ngày, 4 °C | CI < 10%, không vón | Lạnh làm nước đặc, chậm kem hóa; nhiệt đồng hóa làm WPI biến tính |
| Sốt salad | 25–35% | 30 ngày, 25 °C | CI < 10% | Xanthan ít gây keo tụ cạn kiệt, đủ thì tạo mạng |
| Đồ uống MCT | 1–2% MCT | 14 ngày | CI < 5% | Áp suất/số lần và giới hạn chất nhũ hóa 6φΓ/c |
| Sốt omega-3 | 10–20% dầu lanh | 30 ngày | CI < 10% VÀ PV < 10 | Oxy hóa: tocopherol, EDTA, chai tối |

## 6. Kiểm chứng
- `node kiem/kiem.mjs`: (a) mô hình chép khớp nguyên bản (so mã băm với repo nhu-tuong), (b) 50 ca ngẫu nhiên đều có lời giải ★1–★3, (c) seed lặp lại ra cùng đề.
- Trình duyệt (Playwright): 1280 px và 390 px, chạy một mẻ, không lỗi console, ảnh chụp.
- Người thật (sau): 5 người chơi 1 ca; đo có tự nói được quy luật "tăng áp thì bền hơn nhưng tốn năng lượng" không [G].

## 7. Gói sau (chưa làm)
- Gói 2: scale-up "1 L → 1000 L" (máy cỡ pilot/công nghiệp, lưu lượng, nhiệt thải) — cần nguồn thông số máy (`thiet-bi.js` của nhu-tuong đã có thông số hãng).
- Gói 3: thêm microfluidizer/siêu âm vào xưởng (mô hình đã có trong mo-hinh.js).
- Gói 4: âm thanh, hiệu ứng "đã tay" (juice), chế độ người mới.
