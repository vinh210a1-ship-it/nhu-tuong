// Luật chơi của "Xưởng Nhũ Tương 3D": đơn hàng, ca làm việc, ba chỉ tiêu, sao, gợi ý.
// Không chạm DOM, để `node kiem/kiem.mjs` kiểm được.
//
// Mọi hiện tượng (cỡ giọt, kem hóa, biến tính, cạn kiệt, oxy hóa, chi phí) đi ra từ js/lab/mo-hinh.js,
// bản chép nguyên văn từ phòng lab ảo của web nhu-tuong (đã Kiểm định). File này chỉ thêm LUẬT CHƠI [T]:
// ngưỡng của đơn hàng, cách chấm sao, cách sinh ca. Không thêm định luật hay số đo mới.

import { moPhongMe, DAU, NHU_HOA, J_ML_MOI_BAR, LUAT_CHOI, NHAN } from './lab/mo-hinh.js';

export { DAU, NHU_HOA, LUAT_CHOI, NHAN };

/* ------------------------------------------------------------------ */
/* Giới hạn của máy trong xưởng                                        */
/* ------------------------------------------------------------------ */

/** Dải chỉnh. rpm theo máy IKA T 25 [N, khóa ika-t25-2026 ở web nhu-tuong]; áp suất tới 1.500 bar là vùng mô hình đã kiểm. */
export const GIOI_HAN = {
	phanTramNhuHoa: [0, 5, 0.1],
	phanTramXanthan: [0, 0.5, 0.01],
	rpm: [3000, 25000, 1000],
	phut: [0, 10, 0.5],
	bar: [0, 1500, 25],
	soLan: [1, 5, 1],
};

/* ------------------------------------------------------------------ */
/* Số ngẫu nhiên theo hạt giống (seed)                                 */
/* ------------------------------------------------------------------ */

/** mulberry32: cùng seed thì cùng chuỗi số, nên cùng số ca thì cùng đề. */
export function taoNgauNhien(seed) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
const chon = (r, ds) => ds[Math.floor(r() * ds.length)];

/* ------------------------------------------------------------------ */
/* Khuôn đơn hàng                                                      */
/* ------------------------------------------------------------------ */

const tenDau = (k) => DAU[k].ten.replace(/^Dầu /, 'dầu ');

/**
 * Mỗi khuôn sinh một đơn: sản phẩm, công thức cố định, ngày bán, nhiệt độ bảo quản, yêu cầu.
 * Ngưỡng (CI, d43, PV, độ sánh) là luật chơi [T], không phải tiêu chuẩn sản phẩm.
 * Đồ uống có trần độ sánh để xanthan không thay được máy đồng hóa; sốt salad thì không có trần.
 */
export const KHUON = {
	'sua-hat': (r) => {
		const dau = chon(r, ['huong-duong', 'dau-nanh']);
		const pt = chon(r, [2, 3, 4]);
		const ngay = chon(r, [7, 10]);
		return {
			ten: 'Sữa hạt đóng chai',
			khach: 'Cửa hàng đồ uống thực vật',
			de: `Sữa hạt ${pt}% ${tenDau(dau)}. Bán trong ${ngay} ngày ở 25 °C. Khách mở chai không được thấy lớp kem hay lớp nước trong.`,
			coDinh: { dau, phanTramDau: pt },
			ngay, nhietDo: 25,
			yeuCau: { CI: 10, nhot: 30 },
		};
	},
	'kem-lanh': (r) => {
		const dau = chon(r, ['co-olein', 'huong-duong']);
		const pt = chon(r, [10, 15]);
		return {
			ten: 'Kem pha cà phê, giữ lạnh',
			khach: 'Chuỗi cà phê',
			de: `Kem béo ${pt}% ${tenDau(dau)}, chất nhũ hóa bắt buộc là whey protein (WPI). Giữ lạnh 4 °C trong 14 ngày. Không tách lớp, không vón cục.`,
			coDinh: { dau, phanTramDau: pt, nhuHoa: 'wpi' },
			ngay: 14, nhietDo: 4,
			yeuCau: { CI: 10, nhot: 30 },
		};
	},
	'sot-salad': (r) => {
		const dau = chon(r, ['huong-duong', 'cai']);
		const pt = chon(r, [25, 30]);
		const ngay = chon(r, [30, 45]);
		return {
			ten: 'Sốt salad đứng yên',
			khach: 'Bếp ăn công nghiệp',
			de: `Sốt ${pt}% ${tenDau(dau)}. Để ${ngay} ngày ở 25 °C mà gần như không tách lớp (chỉ số kem hóa dưới 5%), không váng dầu.`,
			coDinh: { dau, phanTramDau: pt },
			ngay, nhietDo: 25,
			yeuCau: { CI: 5 },
		};
	},
	'do-uong-mct': (r) => {
		const pt = chon(r, [1, 2]);
		return {
			ten: 'Đồ uống thể thao có dầu MCT',
			khach: 'Nhãn hàng dinh dưỡng',
			de: `Đồ uống ${pt}% dầu MCT. Giọt phải rất mịn (d43 dưới 1 µm) để uống không thấy béo. Bán 21 ngày ở 25 °C, chỉ số kem hóa dưới 5%.`,
			coDinh: { dau: 'mct', phanTramDau: pt },
			ngay: 21, nhietDo: 25,
			yeuCau: { CI: 5, d43: 1, nhot: 30 },
		};
	},
	'omega-3': (r) => {
		const pt = chon(r, [5, 10]);
		const ngay = chon(r, [21, 30]);
		return {
			ten: 'Sữa bổ sung omega-3',
			khach: 'Nhãn hàng sức khỏe',
			de: `Sữa ${pt}% dầu hạt lanh (giàu omega-3, rất dễ ôi). Bán ${ngay} ngày ở 25 °C: không tách lớp và chưa ôi (chỉ số peroxide dưới 10).`,
			coDinh: { dau: 'lanh', phanTramDau: pt },
			ngay, nhietDo: 25,
			yeuCau: { CI: 10, PV: 10, nhot: 30 },
			oxyHoa: true,
		};
	},
};

export const THU_TU_KHUON = Object.keys(KHUON);

/** Một ca = 3 đơn hàng khác khuôn, sinh từ số ca. */
export function taoCa(soCa) {
	const r = taoNgauNhien(soCa * 2654435761);
	const ds = [...THU_TU_KHUON];
	for (let i = ds.length - 1; i > 0; i--) {
		const j = Math.floor(r() * (i + 1));
		[ds[i], ds[j]] = [ds[j], ds[i]];
	}
	return ds.slice(0, 3).map((k, i) => ({ id: `${soCa}-${i + 1}`, khuon: k, ...KHUON[k](r) }));
}

/* ------------------------------------------------------------------ */
/* Công thức người chơi                                                */
/* ------------------------------------------------------------------ */

/** Công thức mặc định khi mở một đơn: chưa chỉnh gì nhiều, để người chơi thấy mẻ đầu hỏng vì đâu. */
export function congThucMacDinh(don) {
	return {
		nhuHoa: don.coDinh.nhuHoa ?? 'tween80',
		phanTramNhuHoa: 0.5,
		phanTramXanthan: 0,
		khuay: { rpm: 10000, phut: 2 },
		dongHoa: { bar: 0, soLan: 1, lamLanh: false },
		tocopherol: false,
		edta: false,
		chaiToi: false,
	};
}

/** Gộp công thức người chơi với phần cố định của đơn thành "mẻ" cho mo-hinh.js */
export function taoMe(don, ct) {
	return {
		...ct,
		dau: don.coDinh.dau,
		phanTramDau: don.coDinh.phanTramDau,
		nhuHoa: don.coDinh.nhuHoa ?? ct.nhuHoa,
		nhietVao: 25,
	};
}

/** Năng lượng đồng hóa (kJ/kg). E_V ≈ ΔP: 1 bar = 0,1 J/mL [K]; 1 kg ≈ 1.000 mL [T]. */
export function nangLuongKJkg(ct) {
	const dh = ct.dongHoa;
	if (!(dh.bar >= 20)) return 0;
	return (J_ML_MOI_BAR * dh.bar * dh.soLan * 1000) / 1000;
}

/** Kiểm các yêu cầu của đơn tại ngày `ngay`. */
function kiemNgay(don, kq, ct, ngay) {
	const o = kq.ongNghiem(ngay, don.nhietDo);
	const ds = [];
	ds.push({ ma: 'CI', chu: `Chỉ số kem hóa sau ${ngay} ngày dưới ${don.yeuCau.CI}%`, dat: o.CI < don.yeuCau.CI, giaTri: o.CI });
	ds.push({ ma: 'vang', chu: 'Không váng dầu', dat: o.vangDau < 0.5, giaTri: o.vangDau });
	ds.push({ ma: 'von', chu: 'Không vón cục (protein không biến tính)', dat: !kq.bienTinh });
	if (don.yeuCau.nhot) ds.push({ ma: 'nhot', chu: `Rót được: pha nước không sánh quá ${don.yeuCau.nhot} mPa·s`, dat: kq.etaC <= don.yeuCau.nhot, giaTri: kq.etaC });
	if (don.yeuCau.d43) ds.push({ ma: 'd43', chu: `Giọt d43 dưới ${don.yeuCau.d43} µm`, dat: kq.d43 < don.yeuCau.d43, giaTri: kq.d43 });
	let pv = null;
	if (don.yeuCau.PV) {
		pv = kq.oxyHoa(ngay, don.nhietDo, !ct.chaiToi);
		ds.push({ ma: 'PV', chu: `Chỉ số peroxide sau ${ngay} ngày dưới ${don.yeuCau.PV} meq/kg`, dat: pv.pv < don.yeuCau.PV, giaTri: pv.pv });
	}
	return { o, pv, ds, dat: ds.every((d) => d.dat) };
}

/** Số ngày lâu nhất mẻ còn đạt mọi yêu cầu (tìm tới 4 lần ngày bán, tối đa 365). */
export function ngayConDat(don, kq, ct) {
	const tran = Math.min(365, don.ngay * 4);
	if (!kiemNgay(don, kq, ct, 0.5).dat) return 0;
	if (kiemNgay(don, kq, ct, tran).dat) return tran;
	let lo = 0.5, hi = tran;
	while (hi - lo > 0.5) {
		const m = (lo + hi) / 2;
		if (kiemNgay(don, kq, ct, m).dat) lo = m;
		else hi = m;
	}
	return Math.floor(lo);
}

/**
 * Chạy một mẻ: kết quả mô phỏng + ba chỉ tiêu + yêu cầu đạt/không.
 * Ba chỉ tiêu độc lập, không gộp thành điểm tổng: chi phí (↓), năng lượng (↓), ngày còn đạt (↑).
 */
export function chayMe(don, ct) {
	const kq = moPhongMe(taoMe(don, ct));
	const ngayBan = kiemNgay(don, kq, ct, don.ngay);
	return {
		kq,
		ongBan: ngayBan.o,
		pv: ngayBan.pv,
		yeuCau: ngayBan.ds,
		dat: ngayBan.dat,
		chiPhi: kq.chiPhi,
		nangLuong: nangLuongKJkg(ct),
		ngayDat: ngayBan.dat ? ngayConDat(don, kq, ct) : 0,
	};
}

/* ------------------------------------------------------------------ */
/* Mốc sao: máy tự dò lưới để mốc luôn đạt được                         */
/* ------------------------------------------------------------------ */

const lamTronLen = (x, buoc) => Math.ceil(x / buoc - 1e-9) * buoc;

/** Lưới thử của máy dò mốc. Mọi điểm lưới nằm trong GIOI_HAN. */
export function luoiThu(don) {
	const nhuHoaDs = don.coDinh.nhuHoa ? [don.coDinh.nhuHoa] : ['wpi', 'ppi', 'tween80'];
	const ct = [];
	for (const nhuHoa of nhuHoaDs)
		for (const pNH of [0.25, 0.5, 1, 1.5, 2, 3, 4])
			for (const xg of [0, 0.05, 0.1, 0.2, 0.25, 0.3, 0.4])
				for (const rpm of [10000, 20000])
					for (const bar of [0, 100, 200, 300, 500, 700, 1000, 1500])
						for (const soLan of bar ? [1, 2, 3, 5] : [1])
							for (const lamLanh of bar && soLan > 1 ? [false, true] : [false])
								for (const chongOxy of don.oxyHoa ? [[false, false], [true, false], [true, true]] : [[false, false]])
									ct.push({
										nhuHoa, phanTramNhuHoa: pNH, phanTramXanthan: xg,
										khuay: { rpm, phut: 3 },
										dongHoa: { bar, soLan, lamLanh },
										tocopherol: chongOxy[0], edta: chongOxy[1], chaiToi: !!don.oxyHoa,
									});
	return ct;
}

/**
 * Mốc ★2 (chi phí) và ★3 (năng lượng): giá trị tốt nhất trên lưới, nới 15% [T].
 * Trả thêm một lời giải mẫu cho mỗi mốc để phép kiểm chứng minh mốc đạt được.
 */
export function tinhMoc(don) {
	let tot = { chiPhi: null, nangLuong: null };
	for (const ct of luoiThu(don)) {
		const m = chayMe(don, ct);
		if (!m.dat) continue;
		if (!tot.chiPhi || m.chiPhi < tot.chiPhi.m.chiPhi) tot.chiPhi = { m, ct };
		if (!tot.nangLuong || m.nangLuong < tot.nangLuong.m.nangLuong || (m.nangLuong === tot.nangLuong.m.nangLuong && m.chiPhi < tot.nangLuong.m.chiPhi))
			tot.nangLuong = { m, ct };
	}
	if (!tot.chiPhi) return null;
	return {
		chiPhi: lamTronLen(tot.chiPhi.m.chiPhi * 1.15, 0.5),
		nangLuong: lamTronLen(tot.nangLuong.m.nangLuong * 1.15 + 2, 1),
		mauChiPhi: tot.chiPhi.ct,
		mauNangLuong: tot.nangLuong.ct,
	};
}

/** Sao của một mẻ: mỗi sao một tiêu chí, ghi rõ để người chơi biết thiếu gì. */
export function chamSao(me, moc) {
	return [
		{ chu: 'Đạt mọi yêu cầu của khách', dat: me.dat },
		{ chu: `Đạt yêu cầu và chi phí không quá ${so(moc.chiPhi)} nghìn đ/kg`, dat: me.dat && me.chiPhi <= moc.chiPhi + 1e-9 },
		{ chu: `Đạt yêu cầu và năng lượng đồng hóa không quá ${so(moc.nangLuong)} kJ/kg`, dat: me.dat && me.nangLuong <= moc.nangLuong + 1e-9 },
	];
}

/** Các mẻ "trên biên": không mẻ đạt nào khác vừa rẻ hơn (hoặc bằng) vừa bền hơn (hoặc bằng). */
export function bienPareto(dsMe) {
	const dat = dsMe.filter((m) => m.dat);
	return dat.filter((a) => !dat.some((b) => b !== a && b.chiPhi <= a.chiPhi && b.ngayDat >= a.ngayDat && (b.chiPhi < a.chiPhi || b.ngayDat > a.ngayDat)));
}

/* ------------------------------------------------------------------ */
/* Gợi ý 3 nấc                                                         */
/* ------------------------------------------------------------------ */

/**
 * Nấc 1: chuyện gì đã xảy ra. Nấc 2: máy nào cần xem. Nấc 3: chỉnh theo chiều nào.
 * Chẩn đoán đi từ cảnh báo của mô hình và yêu cầu trượt; thứ tự ưu tiên theo nguyên nhân gốc.
 */
export function goiY(don, me, ct) {
	const cb = new Set(me.kq.canhBao.map((c) => c.ma));
	const truot = new Set(me.yeuCau.filter((y) => !y.dat).map((y) => y.ma));
	const lam = (n1, may, n2, n3) => ({ nac: [n1, n2, n3], may });
	if (cb.has('sai-hlb'))
		return lam('Giọt hợp lại với nhau và nổi váng dầu dù bạn đã khuấy kỹ.', 'nuoc', 'Xem lại bồn pha nước: chất nhũ hóa bạn chọn hợp với loại nhũ tương nào?', 'Span 80 có HLB thấp, hợp nước trong dầu. Sản phẩm này là dầu trong nước: đổi sang chất có HLB cao hoặc protein.');
	if (cb.has('khong-nhu-hoa'))
		return lam('Giọt vừa vỡ đã nhập lại ngay, dầu tách thành lớp.', 'nuoc', 'Bồn pha nước chưa có chất nhũ hóa.', 'Thêm chất nhũ hóa vào pha nước (bắt đầu từ khoảng 1%).');
	if (truot.has('von') || cb.has('bien-tinh'))
		return lam('Kem bị vón cục: các giọt dính thành cụm.', 'lamLanh', 'Nhìn nhiệt độ mẫu ra khỏi máy đồng hóa: mỗi 100 bar làm mẫu nóng thêm khoảng 2,4 °C, qua nhiều lần thì cộng dồn.', 'Bật làm lạnh giữa các lần qua máy, hoặc giảm số lần, để mẫu không vượt ngưỡng biến tính của WPI.');
	if (cb.has('thieu-nhu-hoa') && (truot.has('CI') || truot.has('d43')))
		return lam('Máy xé được giọt nhỏ nhưng giọt lại to ra.', 'nuoc', 'Lượng chất nhũ hóa không đủ phủ hết bề mặt các giọt nhỏ (giọt không thể nhỏ hơn 6φΓ/c).', 'Tăng % chất nhũ hóa trước khi tăng áp suất: tăng áp mà thiếu chất nhũ hóa là tốn năng lượng vô ích.');
	if (cb.has('can-kiet') && truot.has('CI'))
		return lam('Mẻ có xanthan mà lại tách lớp nhanh hơn mẻ không có.', 'nuoc', 'Xanthan ở nồng độ thấp không giữ giọt mà ép các giọt thành cụm (keo tụ do cạn kiệt); cụm to nổi nhanh.', 'Hoặc bỏ xanthan, hoặc tăng đủ cao (từ khoảng 0,25%) để nó tạo mạng giữ giọt đứng yên.');
	if (truot.has('nhot'))
		return lam('Mẻ không tách lớp nhưng đặc như sốt, khách không rót ra được.', 'nuoc', 'Xanthan làm pha nước sánh lên rất nhanh theo nồng độ. Đồ uống chỉ chịu được một chút.', 'Giảm xanthan; muốn bền thì làm giọt nhỏ hơn bằng máy đồng hóa thay vì làm đặc pha nước.');
	if (truot.has('PV'))
		return lam('Không tách lớp nhưng dầu đã ôi trước ngày bán.', 'chai', 'Dầu lanh rất nhiều nối đôi, oxy hóa nhanh. Ánh sáng và kim loại trong pha nước làm nhanh thêm.', 'Dùng chai tối, thêm tocopherol (phá chuỗi gốc tự do) và EDTA (bắt sắt, đồng).');
	if (truot.has('d43'))
		return lam('Giọt còn quá to so với yêu cầu đồ uống.', 'dongHoa', 'Máy khuấy chỉ tạo tiền nhũ; muốn giọt dưới 1 µm phải nhờ máy đồng hóa.', 'Tăng áp suất và số lần qua máy; nhớ đủ chất nhũ hóa cho giọt nhỏ.');
	if (truot.has('CI') || truot.has('vang'))
		return lam(`Sau ${don.ngay} ngày, chai đã có lớp kem trên và lớp nước trong dưới.`, 'dongHoa', 'Giọt nổi với vận tốc tỷ lệ bình phương đường kính (Stokes): giọt to gấp đôi nổi nhanh gấp bốn.', 'Hai hướng: làm giọt nhỏ hơn (áp suất, số lần, đủ chất nhũ hóa) hoặc làm pha nước đặc/đứng yên (xanthan đủ cao).');
	return lam('Mẻ đã đạt yêu cầu.', null, 'Thử tìm mẻ rẻ hơn hoặc ít năng lượng hơn mà vẫn đạt.', 'Bớt dần từng thứ (áp suất, số lần, % chất nhũ hóa, xanthan) cho tới khi vừa chạm ngưỡng.');
}

/* ------------------------------------------------------------------ */
/* Sổ tay kỹ sư: mỗi hiện tượng gặp lần đầu mở một trang                */
/* ------------------------------------------------------------------ */

export const SO_TAY = {
	stokes: { ten: 'Kem hóa theo Stokes', nhan: NHAN.stokes },
	gamma: { ten: 'Đủ chất nhũ hóa mới giữ được giọt nhỏ', nhan: NHAN.gamma },
	apSuat: { ten: 'Áp suất càng cao, giọt càng nhỏ, nhưng chậm dần', nhan: NHAN.apSuat },
	nhiet: { ten: 'Đồng hóa làm mẫu nóng lên', nhan: NHAN.nhiet },
	bienTinh: { ten: 'Protein biến tính làm giọt vón cục', nhan: NHAN.bienTinh },
	canKiet: { ten: 'Xanthan ít thì hại, đủ thì lợi', nhan: NHAN.canKiet },
	hlb: { ten: 'Chọn chất nhũ hóa theo HLB', nhan: NHAN.hlb },
	khongNo: { ten: 'Dầu càng không no càng mau ôi', nhan: NHAN.khongNo },
	chongOxy: { ten: 'Tocopherol và EDTA', nhan: NHAN.chongOxy },
	anhSang: { ten: 'Ánh sáng làm dầu ôi nhanh', nhan: NHAN.anhSang },
	hangSo: { ten: 'Số trong trò chơi là mô hình', nhan: NHAN.hangSo },
};

/** Các trang sổ tay mà mẻ này chạm tới. */
export function trangGapPhai(don, me, ct) {
	const t = new Set(['stokes', 'hangSo']);
	const cb = new Set(me.kq.canhBao.map((c) => c.ma));
	if (ct.dongHoa.bar >= 20) t.add('apSuat').add('nhiet');
	if (cb.has('thieu-nhu-hoa')) t.add('gamma');
	if (cb.has('bien-tinh')) t.add('bienTinh');
	if (cb.has('can-kiet') || ct.phanTramXanthan >= 0.25) t.add('canKiet');
	if (cb.has('sai-hlb')) t.add('hlb');
	if (don.oxyHoa) {
		t.add('khongNo');
		if (ct.tocopherol || ct.edta) t.add('chongOxy');
		if (!ct.chaiToi) t.add('anhSang');
	}
	return [...t];
}

export function so(x, chuSo = 2) {
	if (!isFinite(x)) return '∞';
	return x.toLocaleString('vi-VN', { maximumFractionDigits: chuSo });
}

/** Khóa của một biến thể đơn (khuôn + công thức cố định + ngày) để tra bảng mốc tính sẵn. */
export const khoaDon = (don) => `${don.khuon}|${don.coDinh.dau}|${don.coDinh.phanTramDau}|${don.ngay}`;
