// Tính sẵn mốc sao cho mọi biến thể đơn hàng, ghi js/moc.js (để điện thoại không phải dò lưới).
// Chạy lại khi đổi khuôn đơn hoặc lưới: node kiem/tao-moc.mjs. kiem.mjs so bảng này với tinhMoc().
import { writeFileSync } from 'node:fs';
import { KHUON, THU_TU_KHUON, tinhMoc, taoNgauNhien, khoaDon } from '../js/don-hang.js';
const bang = {};
for (const k of THU_TU_KHUON)
	for (let s = 1; s <= 400; s++) {
		const don = { khuon: k, ...KHUON[k](taoNgauNhien(s)) };
		const khoa = khoaDon(don);
		if (bang[khoa]) continue;
		const m = tinhMoc(don);
		bang[khoa] = { chiPhi: m.chiPhi, nangLuong: m.nangLuong };
	}
const dong = Object.keys(bang).sort().map((k) => `\t'${k}': { chiPhi: ${bang[k].chiPhi}, nangLuong: ${bang[k].nangLuong} },`);
writeFileSync(new URL('../js/moc.js', import.meta.url), `// Sinh bởi kiem/tao-moc.mjs — không sửa tay. Mốc ★2 (nghìn đ/kg) và ★3 (kJ/kg) của từng biến thể đơn [T, luật chơi].\nexport const MOC = {\n${dong.join('\n')}\n};\n`);
console.log(Object.keys(bang).length, 'biến thể');
