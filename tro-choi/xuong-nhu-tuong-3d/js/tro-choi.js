// Giao diện và vòng chơi: ca → đơn hàng → chỉnh máy → (đoán) → chạy → kết quả → chỉnh tiếp hoặc sang đơn.
import { taoCanh, MAY } from './canh-3d.js';
import { taoCa, congThucMacDinh, chayMe, chamSao, goiY, bienPareto, trangGapPhai, khoaDon, tinhMoc, SO_TAY, LUAT_CHOI, DAU, NHU_HOA, GIOI_HAN, so, taoNgauNhien } from './don-hang.js';
import { MOC } from './moc.js';
import { nhietDoRa } from './lab/mo-hinh.js';

const $ = (s) => document.querySelector(s);
const kho = {
	doc(k, md) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : md; } catch { return md; } },
	ghi(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* chế độ riêng tư: chơi tiếp không lưu */ } },
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* ------------------------------------------------------------------ */
/* Trạng thái                                                          */
/* ------------------------------------------------------------------ */
const soCaTuDiaChi = () => { const m = location.hash.match(/^#ca-(\d{1,6})$/); return m ? +m[1] : null; };
let tt = kho.doc('xnt:dang-choi', null);
const luu = () => kho.ghi('xnt:dang-choi', tt);
function batDauCa(soCa) {
	tt = { soCa, chiSo: 0, theoDon: {} };
	luu();
}
const soCaMoi = () => 1 + Math.floor(Math.random() * 9999);
{
	const tuDiaChi = soCaTuDiaChi();
	if (tuDiaChi && (!tt || tt.soCa !== tuDiaChi)) batDauCa(tuDiaChi);
	else if (!tt || typeof tt.soCa !== 'number') batDauCa(soCaMoi());
}
let soTay = new Set(kho.doc('xnt:so-tay', []));

let dsDon, don, moc, ct, doan = null;
function napDon() {
	dsDon = taoCa(tt.soCa);
	tt.chiSo = Math.min(tt.chiSo, dsDon.length - 1);
	don = dsDon[tt.chiSo];
	moc = MOC[khoaDon(don)] ?? tinhMoc(don);
	const luuDon = (tt.theoDon[don.id] ??= { ct: congThucMacDinh(don), dsMe: [] });
	ct = luuDon.ct;
	doan = null;
	try { history.replaceState(null, '', `#ca-${tt.soCa}`); } catch { /* khung xem không cho đổi địa chỉ */ }
	veDon();
	canh.datChaiTrong();
	capNhatMay();
	datDoan(null);
}
const dsMe = () => tt.theoDon[don.id].dsMe;

/* ------------------------------------------------------------------ */
/* Cảnh 3D                                                             */
/* ------------------------------------------------------------------ */
const canh = taoCanh($('#canh'), { onChon: (id) => moBang(id) });

function capNhatMay() {
	canh.datThongSo({
		rpm: ct.khuay.rpm, bar: ct.dongHoa.bar, soLan: ct.dongHoa.soLan, lamLanh: ct.dongHoa.lamLanh, chaiToi: ct.chaiToi,
		nhietRa: nhietDoRa(25, ct.dongHoa.bar >= 20 ? ct.dongHoa.bar : 0, ct.dongHoa.soLan, ct.dongHoa.lamLanh),
	});
	luu();
}

/* ------------------------------------------------------------------ */
/* Thẻ đơn hàng                                                        */
/* ------------------------------------------------------------------ */
function veDon() {
	$('#nhan-ca').textContent = `Ca số ${tt.soCa} · Đơn ${tt.chiSo + 1}/${dsDon.length} · ${don.khach}`;
	$('#ten-don').textContent = don.ten;
	$('#de-don').textContent = don.de;
	const yc = [`Bảo quản ${don.nhietDo} °C, ${don.ngay} ngày`];
	if (don.yeuCau.nhot) yc.push(`Rót được: pha nước ≤ ${don.yeuCau.nhot} mPa·s`);
	yc.push(`★2 chi phí ≤ ${so(moc.chiPhi)} nghìn đ/kg · ★3 năng lượng ≤ ${so(moc.nangLuong)} kJ/kg`);
	const tot = Math.max(0, ...dsMe().map((m) => m.sao));
	yc.push(`Đã chạy ${dsMe().length} mẻ · sao cao nhất: ${'★'.repeat(tot)}${'☆'.repeat(3 - tot)}`);
	$('#yc-don').innerHTML = yc.map((x) => `<li>${esc(x)}</li>`).join('');
}
$('#nut-thu').addEventListener('click', () => {
	const the = $('#the-don');
	const thu = the.classList.toggle('thu');
	$('#nut-thu').textContent = thu ? 'Mở' : 'Thu gọn';
	$('#nut-thu').setAttribute('aria-expanded', String(!thu));
});

/* ------------------------------------------------------------------ */
/* Bảng chỉnh máy                                                      */
/* ------------------------------------------------------------------ */
const daiMay = $('#dai-may');
daiMay.innerHTML = MAY.map((m) => `<button data-may="${m.id}" aria-pressed="false"><span class="cham" style="--c:${m.mau}"></span>${esc(m.ten)}</button>`).join('');
daiMay.addEventListener('click', (e) => { const b = e.target.closest('[data-may]'); if (b) moBang(b.dataset.may); });

let bangMo = null;
function oTruot(id, nhan, [min, max, buoc], gt, dinhDang, chuNho = '') {
	return `<div class="o"><label for="${id}">${nhan}<output id="${id}-ra" class="so">${dinhDang(gt)}</output></label>
		<input type="range" id="${id}" min="${min}" max="${max}" step="${buoc}" value="${gt}">${chuNho ? `<div class="chu-nho">${chuNho}</div>` : ''}</div>`;
}
function hopChon(id, chu, co, chuNho = '') {
	return `<label class="hop-chon" for="${id}"><input type="checkbox" id="${id}" ${co ? 'checked' : ''}><span>${chu}${chuNho ? `<br><span class="nho-xam">${chuNho}</span>` : ''}</span></label>`;
}
const nhan = (ma) => `<span class="nhan nhan-${ma}">${ma}</span>`;

const NOI_BANG = {
	dau() {
		const d = DAU[don.coDinh.dau];
		return {
			ten: 'Bồn pha dầu',
			html: `<p class="mo-ta">Dầu do khách chỉ định, không đổi được. Chất tan trong dầu cho vào bồn này.</p>
			<div class="so-doc"><span>${esc(d.ten)}</span><b>${so(don.coDinh.phanTramDau)}% khối lượng</b></div>
			<div class="so-doc"><span>Tỷ trọng ${nhan('T')}</span><b>${d.rho} kg/m³</b></div>
			<div class="so-doc"><span>Giá ${nhan('T')}</span><b>${d.gia} nghìn đ/kg dầu</b></div>
			${don.oxyHoa ? hopChon('o-toco', 'Thêm tocopherol (vitamin E)', ct.tocopherol, 'Tan trong dầu, phá chuỗi gốc tự do khi dầu bị oxy hóa.') : ''}`,
			gan() { $('#o-toco')?.addEventListener('change', (e) => { ct.tocopherol = e.target.checked; capNhatMay(); }); },
		};
	},
	nuoc() {
		const coDinh = !!don.coDinh.nhuHoa;
		const lua = Object.entries(NHU_HOA).map(([k, v]) => `<option value="${k}" ${k === ct.nhuHoa ? 'selected' : ''}>${esc(v.ten)} · ${v.gia} nghìn đ/kg</option>`).join('');
		return {
			ten: 'Bồn pha nước',
			html: `<p class="mo-ta">Chất nhũ hóa phủ lên bề mặt giọt để giọt không nhập lại. Xanthan làm pha nước sánh lại.</p>
			<div class="o"><span class="ten-o">Chất nhũ hóa</span>
				${coDinh ? `<div class="so-doc"><span>${esc(NHU_HOA[don.coDinh.nhuHoa].ten)}</span><b>khách chỉ định</b></div>` : `<select id="o-nh">${lua}</select>`}
				<div class="chu-nho" id="o-nh-ghi">${esc(NHU_HOA[don.coDinh.nhuHoa ?? ct.nhuHoa].ghiChu)}</div></div>
			${oTruot('o-pnh', 'Lượng chất nhũ hóa', GIOI_HAN.phanTramNhuHoa, ct.phanTramNhuHoa, (v) => `${so(+v, 1)}%`)}
			${oTruot('o-xg', 'Xanthan', GIOI_HAN.phanTramXanthan, ct.phanTramXanthan, (v) => `${so(+v, 2)}%`, 'Giá xanthan 400 nghìn đ/kg [T]. Đồ uống có trần độ sánh để còn rót được.')}
			${don.oxyHoa ? hopChon('o-edta', 'Thêm EDTA', ct.edta, 'Tan trong nước, bắt ion sắt, đồng: nơi khởi đầu oxy hóa trong nhũ tương.') : ''}`,
			gan() {
				$('#o-nh')?.addEventListener('change', (e) => { ct.nhuHoa = e.target.value; $('#o-nh-ghi').textContent = NHU_HOA[ct.nhuHoa].ghiChu; capNhatMay(); });
				ganTruot('o-pnh', (v) => (ct.phanTramNhuHoa = v), (v) => `${so(v, 1)}%`);
				ganTruot('o-xg', (v) => (ct.phanTramXanthan = v), (v) => `${so(v, 2)}%`);
				$('#o-edta')?.addEventListener('change', (e) => { ct.edta = e.target.checked; capNhatMay(); });
			},
		};
	},
	khuay() {
		return {
			ten: 'Bồn khuấy rotor–stator',
			html: `<p class="mo-ta">Cánh quay trong lồng có khe hẹp xé dầu thành giọt cỡ vài chục µm: gọi là <b>tiền nhũ</b>. Muốn giọt dưới 1 µm phải nhờ máy đồng hóa.</p>
			${oTruot('o-rpm', 'Tốc độ', GIOI_HAN.rpm, ct.khuay.rpm, (v) => `${(+v).toLocaleString('vi-VN')} vòng/phút`, `Dải của máy để bàn IKA T 25 ${nhan('N')}`)}
			${oTruot('o-phut', 'Thời gian', GIOI_HAN.phut, ct.khuay.phut, (v) => `${so(+v, 1)} phút`)}`,
			gan() {
				ganTruot('o-rpm', (v) => (ct.khuay.rpm = v), (v) => `${v.toLocaleString('vi-VN')} vòng/phút`);
				ganTruot('o-phut', (v) => (ct.khuay.phut = v), (v) => `${so(v, 1)} phút`);
			},
		};
	},
	dongHoa() {
		return {
			ten: 'Máy đồng hóa áp cao',
			html: `<p class="mo-ta">Ép nhũ tương qua khe van hẹp dưới áp suất cao: giọt bị xé nhỏ. Áp càng cao, giọt càng nhỏ nhưng chậm dần, và tốn năng lượng hơn.</p>
			${oTruot('o-bar', 'Áp suất', GIOI_HAN.bar, ct.dongHoa.bar, (v) => (+v < 20 ? 'không dùng' : `${(+v).toLocaleString('vi-VN')} bar`), 'Kéo về 0 để bỏ qua máy này.')}
			${oTruot('o-lan', 'Số lần qua máy', GIOI_HAN.soLan, ct.dongHoa.soLan, (v) => `${v} lần`)}
			<div class="so-doc"><span>Năng lượng ${nhan('K')} (E ≈ ΔP)</span><b id="o-e">${so(ct.dongHoa.bar >= 20 ? 0.1 * ct.dongHoa.bar * ct.dongHoa.soLan : 0, 0)} kJ/kg</b></div>`,
			gan() {
				const e = () => ($('#o-e').textContent = `${so(ct.dongHoa.bar >= 20 ? 0.1 * ct.dongHoa.bar * ct.dongHoa.soLan : 0, 0)} kJ/kg`);
				ganTruot('o-bar', (v) => { ct.dongHoa.bar = v; e(); }, (v) => (v < 20 ? 'không dùng' : `${v.toLocaleString('vi-VN')} bar`));
				ganTruot('o-lan', (v) => { ct.dongHoa.soLan = v; e(); }, (v) => `${v} lần`);
			},
		};
	},
	lamLanh() {
		const tRa = () => nhietDoRa(25, ct.dongHoa.bar >= 20 ? ct.dongHoa.bar : 0, ct.dongHoa.soLan, ct.dongHoa.lamLanh);
		return {
			ten: 'Bộ làm lạnh',
			html: `<p class="mo-ta">Năng lượng đồng hóa gần như toàn bộ biến thành nhiệt: mỗi 100 bar làm mẫu nóng thêm khoảng 2,4 °C ${nhan('N')}. Qua máy nhiều lần mà không làm lạnh thì nhiệt cộng dồn.</p>
			${hopChon('o-lanh', 'Làm lạnh giữa các lần qua máy', ct.dongHoa.lamLanh, 'Mẫu về lại 25 °C trước mỗi lần.')}
			<div class="so-doc"><span>Nhiệt độ mẫu ra khỏi máy</span><b id="o-tra">${so(tRa(), 0)} °C</b></div>
			${don.coDinh.nhuHoa === 'wpi' ? `<p class="nho-xam">Whey protein bắt đầu biến tính quanh 72 °C trong trò chơi ${nhan('T')}.</p>` : ''}`,
			gan() {
				$('#o-lanh').addEventListener('change', (e) => { ct.dongHoa.lamLanh = e.target.checked; $('#o-tra').textContent = `${so(tRa(), 0)} °C`; capNhatMay(); });
			},
			dongBo() { const o = $('#o-tra'); if (o) o.textContent = `${so(tRa(), 0)} °C`; },
		};
	},
	chai() {
		const cuoi = dsMe().at(-1);
		return {
			ten: 'Chai thành phẩm',
			html: `<p class="mo-ta">Chai đứng yên trên kệ. Giọt dầu nhẹ hơn nước nên nổi dần lên: trên là lớp kem, dưới là lớp nước trong.</p>
			${hopChon('o-toi', 'Dùng chai màu tối', ct.chaiToi, 'Chặn ánh sáng, nguồn sinh oxy đơn bội làm dầu ôi.')}
			${cuoi ? oTruot('o-ngay', 'Xem chai ở ngày', [0, don.ngay * 2, 1], don.ngay, (v) => `ngày ${v}`, 'Kéo để xem mẻ vừa chạy thay đổi theo thời gian.') : '<p class="nho-xam">Chạy một mẻ để xem chai theo thời gian.</p>'}`,
			gan() {
				$('#o-toi').addEventListener('change', (e) => { ct.chaiToi = e.target.checked; capNhatMay(); });
				$('#o-ngay')?.addEventListener('input', (e) => { $('#o-ngay-ra').textContent = `ngày ${e.target.value}`; canh.xemNgay(+e.target.value); });
			},
		};
	},
};
function ganTruot(id, dat, dinhDang) {
	const el = $('#' + id);
	el.addEventListener('input', () => {
		const v = +el.value;
		dat(v);
		$(`#${id}-ra`).textContent = dinhDang(v);
		bangMo?.dongBo?.();
		capNhatMay();
	});
}
function moBang(id) {
	if (canh.dangChay()) return;
	const b = NOI_BANG[id]();
	bangMo = b;
	$('#ten-bang').textContent = b.ten;
	$('#noi-bang').innerHTML = b.html;
	b.gan();
	$('#bang').hidden = false;
	if (matchMedia('(max-width: 720px)').matches) $('#the-don').classList.add('thu-tu-dong');
	for (const n of daiMay.querySelectorAll('[data-may]')) n.setAttribute('aria-pressed', String(n.dataset.may === id));
	canh.chon(id);
}
function dongBang() {
	$('#bang').hidden = true;
	$('#the-don').classList.remove('thu-tu-dong');
	bangMo = null;
	for (const n of daiMay.querySelectorAll('[data-may]')) n.setAttribute('aria-pressed', 'false');
	canh.chon(null);
}
$('#dong-bang').addEventListener('click', dongBang);

/* ------------------------------------------------------------------ */
/* Đoán trước                                                          */
/* ------------------------------------------------------------------ */
function datDoan(v) {
	doan = v;
	for (const b of document.querySelectorAll('[data-doan]')) b.setAttribute('aria-pressed', String(b.dataset.doan === v));
}
document.querySelector('.doan').addEventListener('click', (e) => {
	const b = e.target.closest('[data-doan]');
	if (b) datDoan(doan === b.dataset.doan ? null : b.dataset.doan);
});

/* ------------------------------------------------------------------ */
/* Chạy mẻ                                                             */
/* ------------------------------------------------------------------ */
$('#nut-chay').addEventListener('click', async () => {
	if (canh.dangChay()) return;
	dongBang();
	const me = chayMe(don, ct);
	const sao = chamSao(me, moc);
	const soSao = sao.filter((s) => s.dat).length;
	const trang = trangGapPhai(don, me, ct);
	const moi = trang.filter((t) => !soTay.has(t));
	for (const t of trang) soTay.add(t);
	kho.ghi('xnt:so-tay', [...soTay]);
	const ban = { n: dsMe().length + 1, dat: me.dat, chiPhi: me.chiPhi, nangLuong: me.nangLuong, ngayDat: me.ngayDat, sao: soSao, ct: structuredClone(ct) };
	dsMe().push(ban);
	luu();
	const doanLuc = doan;
	datDoan(null);

	$('#nut-chay').disabled = true;
	const bao = $('#bao-chay');
	bao.hidden = false;
	bao.textContent = 'Đang chạy mẻ…';
	const d32 = me.kq.d32;
	await canh.chay({
		dPre: me.kq.dPre, d32, bar: ct.dongHoa.bar, rpm: ct.khuay.rpm, soLan: ct.dongHoa.soLan, ngay: don.ngay,
		ong: (ngay) => me.kq.ongNghiem(ngay, don.nhietDo),
		mauKem: d32 < 1 ? '#f5f2ea' : d32 < 5 ? '#efe5cb' : '#e5d29e',
	});
	bao.hidden = true;
	$('#nut-chay').disabled = false;
	veDon();
	moKetQua(me, sao, ban, doanLuc, moi);
});

/* ------------------------------------------------------------------ */
/* Màn kết quả                                                         */
/* ------------------------------------------------------------------ */
const man = $('#man');
function moMan(html, gan) {
	man.innerHTML = html;
	man.hidden = false;
	gan?.();
	const hop = man.querySelector('.hop');
	hop.tabIndex = -1;
	hop.scrollTop = 0;
	hop.focus({ preventScroll: true });
}
function dongMan() { man.hidden = true; man.innerHTML = ''; }
man.addEventListener('click', (e) => { if (e.target === man) dongMan(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!man.hidden) dongMan(); else if (!$('#bang').hidden) dongBang(); } });

function giaTriYC(y) {
	if (y.giaTri == null) return '';
	if (y.ma === 'CI') return ` (đo được ${so(y.giaTri, 1)}%)`;
	if (y.ma === 'd43') return ` (đo được ${so(y.giaTri, 2)} µm)`;
	if (y.ma === 'PV') return ` (đo được ${so(y.giaTri, 1)})`;
	if (y.ma === 'nhot') return ` (đo được ${so(y.giaTri, 0)} mPa·s)`;
	if (y.ma === 'vang') return y.giaTri >= 0.5 ? ` (váng ${so(y.giaTri, 1)} mm)` : '';
	return '';
}

function moKetQua(me, sao, ban, doanLuc, moi) {
	const gy = goiY(don, me, ct);
	const tatCa = sao.every((s) => s.dat);
	const doanChu = doanLuc ? `<p class="nho-xam">Bạn đoán <b>${doanLuc === 'dat' ? 'đạt' : 'trượt'}</b>: ${(doanLuc === 'dat') === me.dat ? 'đúng rồi.' : 'chưa đúng. Chỗ bất ngờ thường là chỗ đáng học nhất.'}</p>` : '';
	const cb = me.kq.canhBao.map((c) => `<li>${esc(c.chu)}</li>`).join('');
	const nhanDung = trangGapPhai(don, me, ct).map((t) => SO_TAY[t]).map((p) => `<li>${nhan(p.nhan.ma)}${esc(p.nhan.chu)}</li>`).join('');
	moMan(
		`<div class="hop" role="dialog" aria-modal="true" aria-labelledby="kq-ten">
		<header><h2 id="kq-ten">Mẻ số ${ban.n}: ${me.dat ? 'đạt yêu cầu' : 'chưa đạt'}</h2>
			<div class="sao" aria-label="${ban.sao} trên 3 sao">${sao.map((s) => `<span class="s ${s.dat ? 'co' : ''}">★</span>`).join('')}</div></header>
		<div class="than-hop">
			${doanChu}
			<div class="hai-cot">
				<div><p class="tieu-de-nho">Yêu cầu của khách</p><ul class="ds-yc">${me.yeuCau.map((y) => `<li class="${y.dat ? 'dat' : ''}">${esc(y.chu + giaTriYC(y))}</li>`).join('')}</ul></div>
				<div><p class="tieu-de-nho">Sao</p><ul class="ds-sao">${sao.map((s) => `<li class="${s.dat ? 'dat' : ''}">${esc(s.chu)}</li>`).join('')}</ul></div>
			</div>
			<div class="ba-so">
				<div><div class="t">Chi phí</div><div class="g">${so(me.chiPhi, 1)}</div><div class="d">nghìn đ/kg · mốc ${so(moc.chiPhi)}</div></div>
				<div><div class="t">Năng lượng</div><div class="g">${so(me.nangLuong, 0)}</div><div class="d">kJ/kg đồng hóa · mốc ${so(moc.nangLuong)}</div></div>
				<div><div class="t">Còn đạt</div><div class="g">${me.dat ? (me.ngayDat >= Math.min(365, don.ngay * 4) ? `≥ ${me.ngayDat}` : me.ngayDat) : 0}</div><div class="d">ngày · đơn cần ${don.ngay}</div></div>
			</div>
			<div class="hai-cot">
				<div class="bieu-do"><p class="tieu-de-nho">Các mẻ của bạn ở đơn này</p>${bieuDo()}<p class="nho-xam">Chấm xanh: mẻ đạt. Đường vàng: biên tốt nhất (không mẻ nào vừa rẻ hơn vừa bền hơn). Không có bảng xếp hạng: chỉ so với chính bạn.</p></div>
				<div class="hien-vi"><p class="tieu-de-nho">Giọt dưới kính hiển vi</p><canvas id="kq-hv" width="440" height="440" role="img" aria-label="Ảnh mô phỏng các giọt dầu, d32 ${so(me.kq.d32, 2)} µm"></canvas>
					<p class="nho-xam" id="kq-hv-chu"></p></div>
			</div>
			${!tatCa ? `<div class="goi-y"><b>Gợi ý</b><ol id="kq-gy"></ol><div><button class="nut" id="kq-gy-them">Xem gợi ý nấc 1</button></div></div>` : `<div class="goi-y"><b>Đủ ba sao trong một mẻ.</b> Bạn có thể sang đơn sau, hoặc thử tìm mẻ còn rẻ hơn nữa.</div>`}
			${cb ? `<details class="vi-sao" open><summary>Máy ghi nhận</summary><ul>${cb}</ul></details>` : ''}
			<details class="vi-sao"><summary>Vì sao? Nguồn của từng hiện tượng</summary><ul>${nhanDung}<li>${nhan('T')}${esc(LUAT_CHOI)} Mốc sao do máy tự dò hàng chục nghìn tổ hợp rồi nới 15%.</li></ul>
				<p class="nho-xam">N: có nguồn đã kiểm. K: sách nền, định nghĩa. T: số minh họa hoặc luật chơi. Mô hình lấy nguyên từ phòng lab ảo của web Nhũ tương thực phẩm.</p></details>
			${moi.length ? `<p class="nho-xam">Sổ tay mới: ${moi.map((t) => esc(SO_TAY[t].ten)).join(', ')}.</p>` : ''}
		</div>
		<div class="cuoi">
			<button class="nut" id="kq-sang">${tt.chiSo < dsDon.length - 1 ? 'Sang đơn sau' : 'Kết thúc ca'}</button>
			<button class="nut chinh" id="kq-chinh">Chỉnh tiếp</button>
		</div></div>`,
		() => {
			veHienVi($('#kq-hv'), me);
			let nac = 0;
			$('#kq-gy-them')?.addEventListener('click', (e) => {
				$('#kq-gy').insertAdjacentHTML('beforeend', `<li>${esc(gy.nac[nac])}</li>`);
				nac++;
				if (nac >= 3) e.target.remove();
				else e.target.textContent = `Xem gợi ý nấc ${nac + 1}`;
				if (nac === 2 && gy.may) moBang(gy.may);
			});
			$('#kq-chinh').addEventListener('click', () => { dongMan(); if (gy.may && !tatCa) moBang(gy.may); });
			$('#kq-sang').addEventListener('click', () => { dongMan(); sangDon(); });
		},
	);
}

function bieuDo() {
	const ds = dsMe();
	const W = 340, H = 210, L = 40, R = 12, T = 12, B = 34;
	const yMax = Math.min(365, don.ngay * 4);
	const giaDs = ds.map((m) => m.chiPhi).concat([moc.chiPhi]);
	const xMin = Math.max(0, Math.min(...giaDs) * 0.85), xMax = Math.max(...giaDs) * 1.1 + 0.5;
	const X = (v) => L + ((v - xMin) / (xMax - xMin)) * (W - L - R);
	const Y = (v) => H - B - (v / yMax) * (H - T - B);
	const vachX = [];
	const buoc = (xMax - xMin) / 4;
	for (let i = 0; i <= 4; i++) vachX.push(xMin + i * buoc);
	const bien = bienPareto(ds).sort((a, b) => a.chiPhi - b.chiPhi);
	const cuoi = ds.at(-1);
	const diem = ds.map((m) => {
		const tieu = `<title>Mẻ ${m.n}: ${so(m.chiPhi, 1)} nghìn đ/kg, ${so(m.nangLuong, 0)} kJ/kg, ${m.dat ? `còn đạt ${m.ngayDat} ngày` : 'chưa đạt'}</title>`;
		const x = X(m.chiPhi), y = Y(m.dat ? m.ngayDat : 0);
		return m.dat
			? `<circle cx="${x}" cy="${y}" r="${m === cuoi ? 7 : 5}" fill="var(--nuoc)" stroke="var(--giay)" stroke-width="1.5">${tieu}</circle>`
			: `<g stroke="var(--truot)" stroke-width="2">${tieu}<line x1="${x - 4}" y1="${y - 4}" x2="${x + 4}" y2="${y + 4}"/><line x1="${x - 4}" y1="${y + 4}" x2="${x + 4}" y2="${y - 4}"/></g>`;
	}).join('');
	return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Biểu đồ chi phí và số ngày còn đạt của ${ds.length} mẻ">
		<rect x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}" fill="var(--nen)" opacity=".5"/>
		<line x1="${L}" x2="${W - R}" y1="${Y(don.ngay)}" y2="${Y(don.ngay)}" stroke="var(--muc-nhat)" stroke-dasharray="4 3"/>
		<text x="${W - R - 2}" y="${Y(don.ngay) - 4}" text-anchor="end">ngày bán ${don.ngay}</text>
		<line x1="${X(moc.chiPhi)}" x2="${X(moc.chiPhi)}" y1="${T}" y2="${H - B}" stroke="var(--vang-dam)" stroke-dasharray="4 3"/>
		<text x="${X(moc.chiPhi) + 3}" y="${T + 11}">mốc ★2</text>
		${bien.length > 1 ? `<polyline points="${bien.map((m) => `${X(m.chiPhi)},${Y(m.ngayDat)}`).join(' ')}" fill="none" stroke="var(--vang)" stroke-width="3" stroke-linejoin="round"/>` : ''}
		${diem}
		${vachX.map((v) => `<text x="${X(v)}" y="${H - B + 14}" text-anchor="middle">${so(v, 0)}</text>`).join('')}
		${[0, 0.5, 1].map((f) => `<text x="${L - 5}" y="${Y(yMax * f) + 4}" text-anchor="end">${Math.round(yMax * f)}</text>`).join('')}
		<text x="${(L + W - R) / 2}" y="${H - 4}" text-anchor="middle">chi phí (nghìn đ/kg) → rẻ hơn ở bên trái</text>
		<text x="11" y="${(T + H - B) / 2}" text-anchor="middle" transform="rotate(-90 11 ${(T + H - B) / 2})">ngày còn đạt</text>
	</svg>`;
}

/** Ảnh hiển vi mô phỏng: giọt lấy mẫu từ phân bố log-chuẩn của mô hình (d32, σ). Khung rộng tự chọn theo d32 [T]. */
function veHienVi(cv, me) {
	const g = cv.getContext('2d');
	const W = cv.width;
	const kq = me.kq;
	const khung = kq.d32 * 40; // µm
	const r = taoNgauNhien(Math.round(kq.d32 * 1e4) + 7);
	const chuan = () => { const u = 1 - r(), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
	const dSoTrungVi = kq.dv50 * Math.exp(-3 * kq.sigma * kq.sigma); // từ phân bố thể tích sang phân bố số hạt
	g.fillStyle = '#eef3f2';
	g.fillRect(0, 0, W, W);
	const tiLe = W / khung;
	const cum = kq.bienTinh || kq.cheDo === 'can-kiet';
	let phu = 0;
	const tam = [];
	for (let i = 0; i < 4000 && phu < 0.3 * W * W; i++) {
		const d = Math.min(khung * 0.5, dSoTrungVi * Math.exp(kq.sigma * chuan()));
		const rp = Math.max(0.8, (d / 2) * tiLe);
		let x = r() * W, y = r() * W;
		if (cum && tam.length && r() < 0.8) { const t = tam[Math.floor(r() * tam.length)]; x = t[0] + (r() - 0.5) * rp * 5; y = t[1] + (r() - 0.5) * rp * 5; }
		tam.push([x, y]);
		g.beginPath(); g.arc(x, y, rp, 0, Math.PI * 2);
		g.fillStyle = 'rgba(232,186,92,0.55)'; g.fill();
		g.strokeStyle = 'rgba(122,82,10,0.7)'; g.lineWidth = 1; g.stroke();
		phu += Math.PI * rp * rp;
	}
	// thước 10% khung
	const thuoc = khung / 5;
	g.fillStyle = '#1b262c';
	g.fillRect(W * 0.12, W * 0.86, thuoc * tiLe, 6);
	g.font = '600 22px "Be Vietnam Pro", sans-serif';
	g.fillText(`${so(thuoc, thuoc < 1 ? 2 : 0)} µm`, W * 0.12, W * 0.84);
	$('#kq-hv-chu').textContent = `d32 = ${so(kq.d32, 2)} µm, d43 = ${so(kq.d43, 2)} µm. Ảnh mô phỏng ${cum ? 'có cụm giọt dính nhau' : 'giọt rời'} [T]: cỡ giọt theo mô hình, số giọt vẽ không theo tỷ lệ dầu.`;
}

/* ------------------------------------------------------------------ */
/* Sang đơn, kết thúc ca                                               */
/* ------------------------------------------------------------------ */
function sangDon() {
	if (tt.chiSo < dsDon.length - 1) {
		tt.chiSo++;
		luu();
		napDon();
		return;
	}
	tongKetCa();
}
function tongKetCa() {
	const dong = dsDon.map((d) => {
		const ds = tt.theoDon[d.id]?.dsMe ?? [];
		const s = Math.max(0, ...ds.map((m) => m.sao));
		return `<div class="dong"><span>${esc(d.ten)} <span class="nho-xam">· ${ds.length} mẻ</span></span><b>${'★'.repeat(s)}${'☆'.repeat(3 - s)}</b></div>`;
	}).join('');
	const hienTuong = [...soTay].map((t) => SO_TAY[t]?.ten).filter(Boolean);
	moMan(
		`<div class="hop" role="dialog" aria-modal="true" aria-labelledby="tk-ten"><header><h2 id="tk-ten">Hết ca số ${tt.soCa}</h2></header>
		<div class="than-hop">
			<div class="tom-tat">${dong}</div>
			<div><p class="tieu-de-nho">Sổ tay của bạn có ${hienTuong.length}/${Object.keys(SO_TAY).length} trang</p><p>${esc(hienTuong.join(' · '))}</p></div>
			<p>Đây là điểm dừng tốt. Ca sau sẽ có đơn khác và dầu khác. Muốn bạn mình chơi đúng đề này, gửi số ca <b class="so">${tt.soCa}</b> (địa chỉ kết thúc bằng <span class="so">#ca-${tt.soCa}</span>).</p>
		</div>
		<div class="cuoi"><button class="nut" id="tk-lai">Chơi lại ca này</button><button class="nut chinh" id="tk-moi">Mở ca mới</button></div></div>`,
		() => {
			$('#tk-lai').addEventListener('click', () => { dongMan(); batDauCa(tt.soCa); napDon(); });
			$('#tk-moi').addEventListener('click', () => { dongMan(); batDauCa(soCaMoi()); napDon(); });
		},
	);
}

/* ------------------------------------------------------------------ */
/* Sổ tay, Cách chơi                                                   */
/* ------------------------------------------------------------------ */
$('#mo-so-tay').addEventListener('click', () => {
	const ds = Object.entries(SO_TAY).map(([k, p]) => soTay.has(k)
		? `<article><h3>${esc(p.ten)}</h3><p>${nhan(p.nhan.ma)}${esc(p.nhan.chu)}</p></article>`
		: `<article class="khoa"><h3>Trang chưa mở</h3><p class="nho-xam">Gặp hiện tượng này trong một mẻ thì trang tự mở.</p></article>`).join('');
	moMan(`<div class="hop" role="dialog" aria-modal="true" aria-labelledby="st-ten"><header><h2 id="st-ten">Sổ tay kỹ sư</h2><span class="nho-xam">${soTay.size}/${Object.keys(SO_TAY).length} trang · giữ lại qua mọi ca</span></header>
		<div class="than-hop"><div class="so-tay-ds">${ds}</div></div><div class="cuoi"><button class="nut chinh" id="st-dong">Đóng</button></div></div>`,
		() => $('#st-dong').addEventListener('click', dongMan));
});

function moHuongDan() {
	moMan(`<div class="hop" role="dialog" aria-modal="true" aria-labelledby="hd-ten"><header><h2 id="hd-ten">Xưởng Nhũ Tương 3D</h2><span class="nho-xam">Bạn là kỹ sư ca. Mỗi ca có 3 đơn hàng.</span></header>
	<div class="than-hop">
		<ol style="margin:0;padding-left:1.2em;display:grid;gap:6px">
			<li><b>Đọc đơn hàng</b> ở góc trên: sản phẩm gì, bán bao nhiêu ngày, yêu cầu gì.</li>
			<li><b>Bấm vào từng máy</b> (trên xưởng hoặc ở dải nút phía dưới) để chỉnh: chất nhũ hóa, xanthan, tốc độ khuấy, áp suất đồng hóa, làm lạnh, loại chai.</li>
			<li><b>Đoán trước</b> nếu muốn: mẻ này đạt hay trượt?</li>
			<li><b>Chạy mẻ</b>: xem giọt nhỏ đi qua từng máy, rồi xem chai thay đổi tới ngày bán.</li>
			<li>Nhận <b>ba con số riêng</b>: chi phí, năng lượng, số ngày còn đạt. Không có điểm tổng: một mẻ có thể rẻ mà kém bền, hoặc bền mà tốn điện. Việc của bạn là tìm thế cân bằng.</li>
		</ol>
		<dl class="tu-dien">
			<dt>Chỉ tiêu</dt><dd>Một con số dùng để chấm, như "chi phí nghìn đồng/kg". Ở đây có ba chỉ tiêu độc lập.</dd>
			<dt>Biên tốt nhất</dt><dd>Các mẻ mà không mẻ nào khác vừa rẻ hơn vừa bền hơn (người ta gọi là biên Pareto). Giống chọn công thức trong R&D: được cái này thì mất cái kia.</dd>
			<dt>Chỉ số kem hóa</dt><dd>Chiều cao lớp nước trong ở đáy chai chia cho tổng chiều cao, tính bằng %.</dd>
			<dt>d32, d43</dt><dd>Hai cách tính "cỡ giọt trung bình" (µm). d43 nhạy với giọt to.</dd>
			<dt>Chỉ số peroxide</dt><dd>Lượng sản phẩm oxy hóa đầu tiên của dầu; cao là dầu bắt đầu ôi.</dd>
		</dl>
		<p class="nho-xam">Không có đồng hồ, chuỗi ngày, quảng cáo hay mua bán. Chơi xong một ca là dừng được. Số trong trò chơi là mô hình để luyện tư duy, không dùng thiết kế sản phẩm thật. Mỗi hiện tượng có nhãn nguồn ở mục "Vì sao?" sau mỗi mẻ.</p>
		<p class="nho-xam">Kéo để xoay xưởng, lăn chuột hoặc chụm hai ngón để thu phóng.</p>
	</div><div class="cuoi"><button class="nut chinh" id="hd-dong">Vào xưởng</button></div></div>`,
	() => $('#hd-dong').addEventListener('click', () => { dongMan(); kho.ghi('xnt:da-xem-hd', true); }));
}
$('#mo-huong-dan').addEventListener('click', moHuongDan);

addEventListener('hashchange', () => {
	const s = soCaTuDiaChi();
	if (s && s !== tt.soCa) { batDauCa(s); napDon(); }
});

napDon();
if (!kho.doc('xnt:da-xem-hd', false)) moHuongDan();
window.__xuong = { chayMe, get don() { return don; }, get ct() { return ct; } };
