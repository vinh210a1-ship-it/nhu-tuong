// Phép kiểm của Xưởng Nhũ Tương 3D. Chạy: node kiem/kiem.mjs
// (a) mô hình khoa học là bản chép nguyên văn từ web nhu-tuong (so mã băm SHA-256)
// (b) mọi khuôn đơn, mọi biến thể đều có lời giải, và lời giải mẫu đạt đủ ba sao
// (c) cùng số ca thì cùng đề; ca khác nhau thì đề khác nhau
// (d) công thức mặc định của mỗi đơn KHÔNG đạt (để mẻ đầu có điều để học)
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { MOC } from '../js/moc.js';
import { khoaDon, KHUON, THU_TU_KHUON, taoCa, tinhMoc, chayMe, chamSao, congThucMacDinh, goiY, taoNgauNhien, GIOI_HAN, luoiThu, bienPareto } from '../js/don-hang.js';

const BAN_GOC = {
	// commit 5979d7c của vinh210a1-ship-it/nhu-tuong
	'js/cong-thuc.js': '8eaedfb55e166ad0c81e70d87c0d03483f7f804c86eb92526df9dbb861423a3f', // public/cong-thuc.js
	'js/lab/mo-hinh.js': 'db54e40d4f7d3121251f29f8da00becfafb99356f03e2f7af422063febf78f8f', // public/phong-lab/mo-hinh.js
};

let loi = 0;
const ok = (dk, chu) => {
	if (dk) console.log('  ✓', chu);
	else { console.log('  ✗', chu); loi++; }
};

console.log('(a) Mô hình chép nguyên văn');
for (const [f, h] of Object.entries(BAN_GOC)) ok(createHash('sha256').update(readFileSync(new URL('../' + f, import.meta.url))).digest('hex') === h, f);

console.log('(b) Mọi biến thể đơn hàng có lời giải đủ ba sao');
const trongGioiHan = (ct) => {
	const g = GIOI_HAN;
	const trong = (x, [a, b]) => x >= a - 1e-9 && x <= b + 1e-9;
	return trong(ct.phanTramNhuHoa, g.phanTramNhuHoa) && trong(ct.phanTramXanthan, g.phanTramXanthan) && trong(ct.khuay.rpm, g.rpm) && trong(ct.khuay.phut, g.phut) && trong(ct.dongHoa.bar, g.bar) && trong(ct.dongHoa.soLan, g.soLan);
};
const daThay = new Set();
const t0 = Date.now();
for (const k of THU_TU_KHUON) {
	for (let s = 1; s <= 400; s++) {
		const don = KHUON[k](taoNgauNhien(s));
		const khoa = k + JSON.stringify(don.coDinh) + don.ngay;
		if (daThay.has(khoa)) continue;
		daThay.add(khoa);
		const moc = tinhMoc(don);
		const bang = MOC[khoaDon({ khuon: k, ...don })];
		ok(bang && moc && bang.chiPhi === moc.chiPhi && bang.nangLuong === moc.nangLuong, `   bảng mốc js/moc.js khớp phép dò lưới (${k})`);
		if (!moc) { ok(false, `${k} ${JSON.stringify(don.coDinh)} ${don.ngay} ngày: KHÔNG có lời giải`); continue; }
		const s2 = chamSao(chayMe(don, moc.mauChiPhi), moc);
		const s3 = chamSao(chayMe(don, moc.mauNangLuong), moc);
		const md = chayMe(don, congThucMacDinh(don));
		ok(s2[0].dat && s2[1].dat && s3[0].dat && s3[2].dat && trongGioiHan(moc.mauChiPhi) && trongGioiHan(moc.mauNangLuong),
			`${k} ${JSON.stringify(don.coDinh)} ${don.ngay} ngày → mốc ${moc.chiPhi} nghìn đ/kg, ${moc.nangLuong} kJ/kg`);
		ok(!md.dat, `   (d) công thức mặc định chưa đạt; gợi ý: "${goiY(don, md, congThucMacDinh(don)).nac[0]}"`);
	}
}
console.log(`   ${daThay.size} biến thể, ${luoiThu(KHUON['omega-3'](taoNgauNhien(1))).length} điểm lưới (omega-3), ${Date.now() - t0} ms`);

console.log('(c) Số ca lặp lại được');
ok(JSON.stringify(taoCa(1234)) === JSON.stringify(taoCa(1234)), 'ca 1234 ra cùng đề hai lần');
const khac = new Set(Array.from({ length: 30 }, (_, i) => JSON.stringify(taoCa(i + 1).map((d) => [d.khuon, d.coDinh, d.ngay]))));
ok(khac.size >= 20, `30 ca cho ${khac.size} bộ đề khác nhau`);
ok(taoCa(77).every((d, i, a) => a.findIndex((x) => x.khuon === d.khuon) === i), 'một ca không lặp khuôn');

console.log('(e) Biên Pareto');
const gia = [{ dat: true, chiPhi: 10, ngayDat: 5 }, { dat: true, chiPhi: 12, ngayDat: 9 }, { dat: true, chiPhi: 13, ngayDat: 8 }, { dat: false, chiPhi: 1, ngayDat: 0 }];
ok(bienPareto(gia).length === 2, 'mẻ 13 nghìn/8 ngày bị mẻ 12/9 lấn, mẻ hỏng không tính');

console.log(loi ? `\n${loi} phép kiểm SAI` : '\nTất cả đạt');
process.exit(loi ? 1 : 0);
