// Phép kiểm nội dung và luật của game (chạy: node kiem/kiem-ho-so.mjs). Không cần cài gì.
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
const require = createRequire(import.meta.url);
const D = require('../du-lieu.js');
const { taoLuat } = require('../luat.js');
const L = taoLuat(D);

let loi = 0;
const sai = (m) => { loi++; console.error('SAI: ' + m); };
const ids = D.NGUYEN_NHAN.map((n) => n.id);

// 1. Bảng phép thử đủ và không lộ đáp án qua chữ
for (const p of D.PHEP_THU) {
	for (const id of ids) {
		if (!(id in p.theo)) sai(`${p.id}: thiếu kết quả cho ${id}`);
		else if (!p.lop[p.theo[id]]) sai(`${p.id}: lớp "${p.theo[id]}" không có chữ`);
	}
	const dung = new Set(Object.values(p.theo));
	for (const k of Object.keys(p.lop)) if (!dung.has(k)) sai(`${p.id}: lớp "${k}" không nguyên nhân nào dùng`);
	const ngan = Object.values(p.lop).map((x) => x[0]);
	if (new Set(ngan).size !== ngan.length) sai(`${p.id}: hai lớp trùng tên ngắn`);
}

// 2. Hồ sơ: đủ 6 nguyên nhân, id không trùng, câu ôn đủ
const nnHoSo = D.HO_SO.map((h) => h.nn);
for (const id of ids) if (!nnHoSo.includes(id)) sai(`không hồ sơ nào có nguyên nhân ${id}`);
if (new Set(D.HO_SO.map((h) => h.id)).size !== D.HO_SO.length) sai('trùng id hồ sơ');
for (const h of D.HO_SO) {
	if (!ids.includes(h.nn)) sai(`hồ sơ ${h.id}: nguyên nhân lạ ${h.nn}`);
	if (!h.onTap || h.onTap.chon.length !== 3 || !h.onTap.giai) sai(`hồ sơ ${h.id}: câu ôn thiếu`);
	for (const k of ['ten', 'boiCanh', 'trieuChung', 'mangVe']) if (!h[k]) sai(`hồ sơ ${h.id}: thiếu ${k}`);
}

// 3. Mọi hồ sơ giải được trong ngân sách, cách ngắn nhất ≤ 3
for (const h of D.HO_SO) {
	const r = L.nganNhat(h.nn);
	if (!(r.so <= 3)) sai(`hồ sơ ${h.id}: cần ${r.so} phép thử (> 3)`);
	if (!(r.so <= D.NGAN_SACH)) sai(`hồ sơ ${h.id}: vượt ngân sách`);
	console.log(`Hồ sơ ${h.id} (${h.nn}): ngắn nhất ${r.so} phép thử: ${r.phepThu.join(' + ')}`);
}

// 4. Chạy hết 7 phép thử luôn chỉ còn đúng 1 nguyên nhân (bảng tách được mọi cặp)
for (const id of ids) {
	const kq = D.PHEP_THU.map((p) => ({ pt: p.id, lop: p.theo[id] }));
	const con = L.conLai(kq);
	if (con.length !== 1 || con[0] !== id) sai(`chạy hết phép thử vẫn không tách được ${id}: ${con}`);
}

// 5. Số [T] Stokes so với số tính tay độc lập: d = 0,5 µm, Δρ = 80, η = 1 mPa·s
//    r = 0,25e-6 m; v = 2·(0,25e-6)²·80·9,81/(9·1e-3) = 1,09e-8 m/s ≈ 0,9418 mm/ngày
const tay = (2 * 0.0625e-12 * 80 * 9.81) / 9e-3 * 86400 * 1000;
if (Math.abs(D.STOKES(0.5, 80, 1) - 0.9418) > 0.001 || Math.abs(tay - 0.9418) > 0.001) sai(`Stokes lệch: ${D.STOKES(0.5, 80, 1)} / tay ${tay}`);

// 6. Không có cơ chế cấm
const ma = readFileSync(new URL('../tro-choi.js', import.meta.url), 'utf8');
for (const [m, ly] of [[/setInterval|setTimeout/, 'đồng hồ, đếm giờ'], [/Notification|serviceWorker|PushManager/, 'thông báo đẩy'], [/fetch\(|XMLHttpRequest/, 'gửi dữ liệu ra ngoài']]) {
	if (m.test(ma)) sai(`tro-choi.js có ${ly}`);
}

// 7. Nhãn N chỉ dùng khóa có trong nguon/nguon.json của repo nhu-tuong.
//    Nếu thư mục game bị tách khỏi repo (không còn nguon.json) thì dùng danh sách dự phòng đã đối chiếu tay.
const DU_PHONG = ['gumus2017', 'chang2012'];
let KHOA_WEB;
const duongNguon = new URL('../../../nguon/nguon.json', import.meta.url);
if (existsSync(duongNguon)) {
	KHOA_WEB = JSON.parse(readFileSync(duongNguon, 'utf8')).map((x) => x.khoa);
} else {
	console.warn('Không thấy nguon/nguon.json: dùng danh sách khóa dự phòng ' + DU_PHONG.join(', '));
	KHOA_WEB = DU_PHONG;
}
const tatCa = readFileSync(new URL('../du-lieu.js', import.meta.url), 'utf8');
for (const m of tatCa.matchAll(/nhan\('N', '([^']+)'/g)) if (!KHOA_WEB.includes(m[1])) sai(`khóa nguồn lạ ${m[1]}`);
for (const n of D.NGUYEN_NHAN) if (n.nguon && !KHOA_WEB.includes(n.nguon[0])) sai(`khóa nguồn lạ ${n.nguon[0]}`);

if (loi) { console.error(`\n${loi} lỗi.`); process.exit(1); }
console.log('\nĐạt: nội dung và luật của 6 hồ sơ.');
