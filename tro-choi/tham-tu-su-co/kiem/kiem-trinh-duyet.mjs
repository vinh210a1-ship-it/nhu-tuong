// Chơi hết 6 hồ sơ bằng trình duyệt thật, kiểm lỗi, tràn ngang, và chụp ảnh.
// Chạy: node kiem/kiem-trinh-duyet.mjs [thư-mục-ảnh]   (cần Playwright và Chromium)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const D = require('../du-lieu.js');
const { taoLuat } = require('../luat.js');
const L = taoLuat(D);

const goc = pathToFileURL(fileURLToPath(new URL('../index.html', import.meta.url))).href;
const anh = process.argv[2];
if (anh) mkdirSync(anh, { recursive: true });
let loi = 0;
const sai = (m) => { loi++; console.error('SAI: ' + m); };

const trinh = await chromium.launch();
for (const [rong, nen] of [[390, 'light'], [390, 'dark'], [1280, 'light']]) {
	const ctx = await trinh.newContext({ viewport: { width: rong, height: 900 }, colorScheme: nen });
	const trang = await ctx.newPage();
	const loiTrang = [];
	trang.on('pageerror', (e) => loiTrang.push(e.message));
	trang.on('console', (m) => { if (m.type() === 'error') loiTrang.push(m.text()); });
	await trang.goto(goc);
	const tran = async (o) => {
		const w = await trang.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
		if (w > 0) sai(`${rong}px ${nen}, ${o}: tràn ngang ${w}px`);
	};
	await tran('trang đầu');
	if (anh && rong === 390) await trang.screenshot({ path: `${anh}/dau-${rong}-${nen}.png`, fullPage: true });

	for (const h of D.HO_SO) {
		await trang.click(`[data-ho-so="${h.id}"]`);
		const ngan = L.nganNhat(h.nn).phepThu;
		// thêm một phép thử "lạc đề" trước để có lượt đoán sai
		const lac = D.PHEP_THU.find((p) => !ngan.includes(p.id)).id;
		for (const pt of [lac, ...ngan]) {
			await trang.click(`[data-chay="${pt}"]`);
			const lopDung = L.ketQuaCua(pt, h.nn);
			const lopKhac = Object.keys(L.phepThu(pt).lop).find((k) => k !== lopDung);
			await trang.click(`[data-doan="${pt === lac ? lopKhac : lopDung}"]`);
		}
		await tran(`hồ sơ ${h.id}`);
		for (let i = 0; i < 3; i++) await trang.click('[data-goi-y]');
		const goiY = await trang.textContent('#goi-y');
		if (!goiY.includes('Nấc 3')) sai(`hồ sơ ${h.id}: gợi ý nấc 3 không hiện`);
		if (anh && h.id === 2) await trang.screenshot({ path: `${anh}/ho-so-2-${rong}-${nen}.png`, fullPage: true });
		await trang.click('[data-chot]');
		const saiNn = D.NGUYEN_NHAN.find((n) => n.id !== h.nn).id;
		await trang.click(`[data-chon="${saiNn}"]`);
		const ph = await trang.textContent('#phan-hoi');
		if (!ph.includes('Chưa đúng')) sai(`hồ sơ ${h.id}: chốt sai không báo`);
		await trang.click(`[data-chon="${h.nn}"]`);
		await trang.click(`[data-sua="${h.nn}"]`);
		await trang.click('[data-tong-ket]');
		const tk = await trang.textContent('main');
		if (!tk.includes('Phá án')) sai(`hồ sơ ${h.id}: không tới tổng kết`);
		if (!tk.includes('Bạn đoán trước')) sai(`hồ sơ ${h.id}: tổng kết thiếu dòng đoán trước`);
		await tran(`tổng kết ${h.id}`);
		if (anh && h.id === 2) await trang.screenshot({ path: `${anh}/tong-ket-2-${rong}-${nen}.png`, fullPage: true });
		await trang.click('[data-dung-lai]');
		await trang.click('[data-ve-dau]');
	}
	const dau = await trang.textContent('main');
	if (!dau.includes('đã giải 6/6')) sai(`${rong}px ${nen}: không ghi đủ 6 hồ sơ đã giải`);

	// câu ôn: giả lập đã qua 21 giờ
	await trang.evaluate(() => {
		const t = JSON.parse(localStorage.getItem('tts:tien-do'));
		for (const k in t.on) t.on[k].luc -= 21 * 3600 * 1000;
		localStorage.setItem('tts:tien-do', JSON.stringify(t));
	});
	await trang.reload();
	if (!(await trang.$('[data-on]'))) sai(`${rong}px ${nen}: câu ôn không hiện sau 21 giờ`);
	else {
		if (anh && rong === 390) await trang.screenshot({ path: `${anh}/cau-on-${rong}-${nen}.png` });
		await trang.click('[data-on][data-dung="1"]');
		if (!(await trang.textContent('#on-kq')).includes('Đúng')) sai('câu ôn đúng không báo đúng');
	}
	// xóa tiến độ phải hỏi lại trước khi xóa
	await trang.click('[data-xoa-hoi]');
	await trang.click('[data-xoa-thoi]');
	if (!(await trang.textContent('main')).includes('đã giải 6/6')) sai('bấm "Thôi" mà vẫn bị xóa');
	await trang.click('[data-xoa-hoi]');
	await trang.click('[data-xoa]');
	if (!(await trang.textContent('main')).includes('đã giải 0/6')) sai('xác nhận xóa mà không xóa');
	if (loiTrang.length) sai(`${rong}px ${nen}: lỗi trang: ${loiTrang.join(' | ')}`);
	await ctx.close();
}

// localStorage bị chặn: vẫn chơi được
const ctx = await trinh.newContext();
await ctx.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('chặn'); } }); });
const tr = await ctx.newPage();
const loi2 = [];
tr.on('pageerror', (e) => loi2.push(e.message));
await tr.goto(goc + '?ho-so=3');
await tr.click('[data-chay="lac"]');
await tr.click('[data-doan=""]');
if (!(await tr.textContent('main')).includes('Dầu vẫn tách')) sai('không chơi được khi chặn localStorage');
if (loi2.length) sai('lỗi khi chặn localStorage: ' + loi2.join(' | '));
await trinh.close();

if (loi) { console.error(`\n${loi} lỗi.`); process.exit(1); }
console.log('Đạt: chơi hết 6 hồ sơ ở 390 px sáng/tối và 1280 px; câu ôn; chặn localStorage.');
