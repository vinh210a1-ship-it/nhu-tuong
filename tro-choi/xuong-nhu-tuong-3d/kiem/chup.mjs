// Kiểm bằng trình duyệt: mở trang, chạy một mẻ, chụp ảnh 1280 px và 390 px. Cần Playwright.
// node kiem/chup.mjs <thư-mục-ảnh> [đường-dẫn-three-cục-bộ]
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
const goc = new URL('..', import.meta.url).pathname;
const raAnh = process.argv[2] ?? '/tmp';
const threeCucBo = process.argv[3];
const KIEU = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const sv = createServer(async (q, r) => {
	try { const f = join(goc, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); r.writeHead(200, { 'content-type': KIEU[extname(f)] ?? 'application/octet-stream' }); r.end(await readFile(f)); }
	catch { r.writeHead(404); r.end(); }
}).listen(0);
const cong = sv.address().port;
const trinh = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let loi = 0;
for (const [ten, kt] of [['1280', { viewport: { width: 1280, height: 800 } }], ['390', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
	const ctx = await trinh.newContext({ ...kt, deviceScaleFactor: 1 });
	if (threeCucBo) await ctx.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', async (rt) => {
		const duong = new URL(rt.request().url()).pathname.replace('/npm/three@0.160.0/', '');
		rt.fulfill({ contentType: 'text/javascript', body: await readFile(join(threeCucBo, duong)) });
	});
	await ctx.route('https://fonts.**', (rt) => rt.abort());
	const p = await ctx.newPage();
	const loiTrang = [];
	p.on('pageerror', (e) => loiTrang.push(e.message));
	p.on('console', (m) => { if (m.type() === 'error') loiTrang.push(m.text()); });
	await p.goto(`http://localhost:${cong}/#ca-1234`);
	await p.waitForTimeout(1500);
	await p.screenshot({ path: `${raAnh}/1-huong-dan-${ten}.png` });
	await p.click('#hd-dong');
	await p.waitForTimeout(500);
	await p.screenshot({ path: `${raAnh}/2-xuong-${ten}.png` });
	await p.click('[data-may="dongHoa"]');
	await p.waitForTimeout(700);
	await p.fill('#o-bar', '700');
	await p.dispatchEvent('#o-bar', 'input');
	await p.screenshot({ path: `${raAnh}/3-bang-dong-hoa-${ten}.png` });
	await p.click('[data-doan="dat"]');
	await p.click('#nut-chay');
	await p.waitForTimeout(3200);
	await p.screenshot({ path: `${raAnh}/4-dang-chay-${ten}.png` });
	await p.waitForSelector('#kq-ten', { timeout: 15000 });
	await p.waitForTimeout(300);
	await p.screenshot({ path: `${raAnh}/5-ket-qua-${ten}.png` });
	const tran = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
	if (tran) { console.log(ten, 'TRÀN NGANG'); loi++; }
	await p.click('#kq-chinh');
	await p.waitForTimeout(800);
	await p.screenshot({ path: `${raAnh}/6-sau-mẻ-${ten}.png` });
	console.log(ten, loiTrang.length ? 'LỖI: ' + loiTrang.join(' | ') : 'không lỗi console');
	if (loiTrang.length) loi++;
	await ctx.close();
}
await trinh.close();
sv.close();
process.exit(loi ? 1 : 0);
