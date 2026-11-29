// Giao diện và luồng chơi của "Thám tử sự cố". Không thư viện ngoài.
// Không có: chuỗi ngày, bảng xếp hạng, đồng hồ đếm ngược, thông báo đẩy, phần thưởng ngẫu nhiên, mua bán.
(function () {
	'use strict';
	var D = { WEB: WEB, STOKES: STOKES, NGUYEN_NHAN: NGUYEN_NHAN, PHEP_THU: PHEP_THU, HO_SO: HO_SO, NGAN_SACH: NGAN_SACH, GOI_Y_1: GOI_Y_1 };
	var L = taoLuat(D);
	var goc = document.getElementById('tro-choi');
	var KHOA = 'tts:tien-do';
	var CACH_ON = 20 * 3600 * 1000; // câu ôn hiện sau ít nhất 20 giờ

	// ---------- lưu trữ (hỏng thì vẫn chơi được) ----------
	function docTienDo() {
		try {
			var t = JSON.parse(localStorage.getItem(KHOA) || '{}');
			return { giai: t.giai || {}, on: t.on || {} };
		} catch (e) { return { giai: {}, on: {} }; }
	}
	function ghiTienDo(t) {
		try { localStorage.setItem(KHOA, JSON.stringify(t)); } catch (e) { /* bỏ qua */ }
	}

	// ---------- tiện ích ----------
	function esc(s) {
		return String(s).replace(/[&<>"']/g, function (c) {
			return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
		});
	}
	function nn(id) { return D.NGUYEN_NHAN.filter(function (n) { return n.id === id; })[0]; }
	function hoSo(id) { return D.HO_SO.filter(function (h) { return h.id === id; })[0]; }
	function nhan(loai, khoa, ten) {
		var nghia = { N: 'Có nguồn', T: 'Số tính minh họa bằng công thức', G: 'Mô phỏng theo bảng chẩn đoán của web, không phải số đo thật', K: 'Kiến thức nền chưa có số trang' }[loai];
		var s = '<span class="nhan nhan-' + loai + '" title="' + esc(nghia) + '">' + loai + '</span>';
		if (khoa) s += ' <a href="' + D.WEB + 'nguon/#' + khoa + '" target="_blank" rel="noopener">' + esc(ten) + '</a>';
		return s;
	}
	function lienKetBai(bai) {
		return '<a href="' + D.WEB + bai[0] + '" target="_blank" rel="noopener">' + esc(bai[1]) + '</a>';
	}
	// Xáo trộn theo hạt giống (cùng hồ sơ thì cùng thứ tự, ai cũng thấy như nhau)
	function xao(mang, hat) {
		var a = mang.slice(), s = hat * 9301 + 49297;
		for (var i = a.length - 1; i > 0; i--) {
			s = (s * 9301 + 49297) % 233280;
			var j = Math.floor((s / 233280) * (i + 1));
			var t = a[i]; a[i] = a[j]; a[j] = t;
		}
		return a;
	}
	function ve(html) {
		goc.innerHTML = html;
		var dau = goc.querySelector('h1, h2');
		if (dau) { dau.setAttribute('tabindex', '-1'); dau.focus({ preventScroll: true }); }
		window.scrollTo(0, 0);
	}

	// ---------- trạng thái một lượt ----------
	var st = null;
	function batDau(id) {
		st = { hs: hoSo(id), ketQua: [], gach: {}, goiY: 0, dangChay: null, chon: null, sai: [], suaChon: null, doan: {} };
		try { history.replaceState(null, '', '?ho-so=' + id); } catch (e) { /* file:// */ }
		veHoSo();
	}

	// ---------- màn đầu ----------
	function veDau() {
		st = null;
		try { history.replaceState(null, '', location.pathname); } catch (e) { /* file:// */ }
		var t = docTienDo();
		var daGiai = Object.keys(t.giai).length;
		var bayGio = Date.now();
		var cauOn = null;
		Object.keys(t.on).forEach(function (k) {
			var o = t.on[k];
			if (!cauOn && !o.xong && bayGio - o.luc >= CACH_ON) cauOn = Number(k);
		});
		var html = '<h1>Thám tử sự cố</h1>' +
			'<p class="phu">Mẻ nhũ tương này hỏng vì đâu? Chọn phép thử, đọc kết quả, loại trừ giả thuyết, rồi chốt nguyên nhân và cách sửa. Mỗi hồ sơ ước chừng 5–10 phút (chưa đo trên người chơi thật).</p>';
		if (cauOn) {
			var h = hoSo(cauOn);
			html += '<section class="the on" aria-labelledby="on-t"><h2 id="on-t" class="nho">Câu ôn từ hồ sơ "' + esc(h.ten) + '"</h2>' +
				'<p>' + esc(h.onTap.hoi) + '</p><div class="chon-cot">' +
				xao(h.onTap.chon.map(function (c, i) { return [c, i]; }), h.id + 7).map(function (c) {
					return '<button class="nut phu-nut" data-on="' + h.id + '" data-dung="' + (c[1] === 0 ? 1 : 0) + '">' + esc(c[0]) + '</button>';
				}).join('') +
				'</div><div id="on-kq" aria-live="polite"></div><p class="nho-chu">Không tính điểm. Câu ôn hiện khi đã qua ít nhất một ngày kể từ lúc bạn giải hồ sơ, vì ôn cách quãng giúp nhớ lâu hơn học dồn.</p></section>';
		}
		html += '<h2>Chọn hồ sơ <span class="nho-chu">(đã giải ' + daGiai + '/' + D.HO_SO.length + ')</span></h2><ul class="luoi-ho-so">' +
			D.HO_SO.map(function (h) {
				var xong = t.giai[h.id];
				return '<li><button class="the-ho-so" data-ho-so="' + h.id + '"><span class="so">Hồ sơ ' + h.id + '</span>' +
					'<span class="ten">' + esc(h.ten) + '</span>' + (xong ? '<span class="xong">✓ đã giải</span>' : '') + '</button></li>';
			}).join('') + '</ul>' +
			'<p><button class="nut" data-ngau-nhien>Nhận một hồ sơ chưa giải</button></p>' +
			'<details class="the"><summary>Cách chơi</summary><ol>' +
			'<li>Đọc hồ sơ: bối cảnh mẫu và triệu chứng.</li>' +
			'<li>Bạn có ' + D.NGAN_SACH + ' lượt phép thử. Trước mỗi phép thử, đoán xem kết quả sẽ ra sao (không bắt buộc, đoán sai không mất gì).</li>' +
			'<li>Gạch các giả thuyết bạn thấy đã bị loại. Kẹt thì bấm gợi ý: có 3 nấc, từ nhắc nhẹ tới nói thẳng.</li>' +
			'<li>Chốt nguyên nhân, chọn cách sửa, rồi đọc phần tổng kết.</li></ol>' +
			'<p>Kết quả phép thử là <b>mô phỏng</b> theo bảng chẩn đoán của <a href="' + D.WEB + 'nhu-tuong/su-co-thiet-ke/" target="_blank" rel="noopener">web Nhũ tương</a>, không phải số đo thật.</p></details>' +
			chanTrang();
		ve(html);
	}

	function chanTrang() {
		return '<footer class="chan"><p>Nhãn: ' + nhan('G') + ' kết quả mô phỏng theo bảng chẩn đoán của web (bảng đó tổng hợp từ cơ chế, chưa phải số đo một sản phẩm cụ thể); ' +
			nhan('T') + ' số tính minh họa bằng công thức; ' + nhan('N') + ' có nguồn. Mã mẫu, số ngày, lời khách trong hồ sơ là bối cảnh giả định.</p>' +
			'<p>Không có chuỗi ngày, bảng xếp hạng hay đồng hồ đếm giờ. Tiến độ chỉ lưu trong trình duyệt này. <button class="lien" data-xoa-hoi>Xóa tiến độ</button></p>' +
			'<p id="xoa-xac-nhan" hidden>Xóa hết hồ sơ đã giải và câu ôn trong trình duyệt này? Không lấy lại được. <button class="nut phu-nut" data-xoa>Xóa</button> <button class="lien" data-xoa-thoi>Thôi, giữ lại</button></p></footer>';
	}

	// ---------- màn hồ sơ ----------
	function conLuot() { return D.NGAN_SACH - st.ketQua.length; }
	function daChay() { return st.ketQua.map(function (k) { return k.pt; }); }

	function veHoSo() {
		var h = st.hs;
		var html = '<p class="duong"><button class="lien" data-ve-dau>← Các hồ sơ</button></p>' +
			'<h1><span class="so">Hồ sơ ' + h.id + '</span> ' + esc(h.ten) + '</h1>' +
			'<section class="the"><h2 class="nho">Bối cảnh <span class="nho-chu">(giả định)</span></h2><p>' + esc(h.boiCanh) + '</p>' +
			'<h2 class="nho">Triệu chứng</h2><p>' + esc(h.trieuChung) + '</p>' +
			(h.taiLieu ? '<h2 class="nho">Tư liệu đính kèm</h2><ul>' + h.taiLieu(nhan) + '</ul>' : '') + '</section>';

		html += '<section aria-labelledby="gt-t"><h2 id="gt-t">Giả thuyết <span class="nho-chu">(bấm để gạch cái bạn đã loại)</span></h2><div class="the-gt">' +
			D.NGUYEN_NHAN.map(function (n) {
				var g = !!st.gach[n.id];
				return '<button class="gt' + (g ? ' gach' : '') + '" aria-pressed="' + g + '" data-gach="' + n.id + '">' + esc(n.ten) + '</button>';
			}).join('') + '</div></section>';

		html += '<section aria-labelledby="pt-t"><h2 id="pt-t">Phép thử <span class="nho-chu">còn ' + conLuot() + '/' + D.NGAN_SACH + ' lượt</span></h2>';
		if (st.dangChay) {
			var p = L.phepThu(st.dangChay);
			html += '<div class="the doan" role="group" aria-labelledby="doan-t"><h3 id="doan-t">' + esc(p.ten) + ': bạn đoán kết quả sẽ ra sao?</h3>' +
				'<p class="nho-chu">Đoán trước rồi mới xem giúp nhớ lâu hơn, nhất là khi kết quả làm bạn bất ngờ. Đoán sai không mất gì.</p><div class="chon-cot">' +
				Object.keys(p.lop).map(function (k) { return '<button class="nut phu-nut" data-doan="' + k + '">' + esc(p.lop[k][0]) + '</button>'; }).join('') +
				'<button class="nut lien-nut" data-doan="">Chạy luôn, không đoán</button><button class="lien" data-huy>Thôi, chọn phép thử khác</button></div></div>';
		} else {
			html += '<div class="luoi-pt">' + D.PHEP_THU.map(function (p) {
				var da = daChay().indexOf(p.id) >= 0;
				var tat = da || conLuot() <= 0;
				return '<button class="pt" data-chay="' + p.id + '"' + (tat ? ' disabled' : '') + '><span class="ten">' + esc(p.ten) + (da ? ' ✓' : '') + '</span><span class="nho-chu">' + esc(p.doGi) + '</span></button>';
			}).join('') + '</div>';
		}
		html += '</section>';

		html += '<section aria-labelledby="so-t"><h2 id="so-t">Sổ thí nghiệm</h2><div aria-live="polite">';
		if (!st.ketQua.length) html += '<p class="nho-chu">Chưa chạy phép thử nào.</p>';
		st.ketQua.slice().reverse().forEach(function (k, i) {
			var p = L.phepThu(k.pt);
			var doan = k.doan === '' ? '<span class="nho-chu">Không đoán.</span>' :
				(k.doan === k.lop ? '<span class="dung">Bạn đoán đúng.</span>' :
					'<span class="bat-ngo">Bạn đoán "' + esc(p.lop[k.doan][0]) + '". Kết quả khác dự đoán: đây là chỗ đáng nhớ nhất.</span>');
			html += '<article class="the kq' + (i === 0 ? ' moi' : '') + '"><h3 class="nho">' + esc(p.ten) + ': ' + esc(p.lop[k.lop][0]) + ' ' + nhan('G') + '</h3>' +
				'<p>' + esc(p.lop[k.lop][1]) + '</p><p>' + doan + '</p></article>';
		});
		html += '</div></section>';

		html += '<section class="the" aria-labelledby="gy-t"><h2 id="gy-t" class="nho">Gợi ý</h2><div id="goi-y" aria-live="polite">' + noiDungGoiY() + '</div>' +
			(st.goiY < 3 ? '<button class="nut phu-nut" data-goi-y>Xem gợi ý nấc ' + (st.goiY + 1) + '/3</button>' : '') + '</section>';

		html += '<p class="hanh-dong"><button class="nut" data-chot>Chốt nguyên nhân</button></p>' + chanTrang();
		ve(html);
	}

	function noiDungGoiY() {
		var s = '';
		var con = L.conLai(st.ketQua);
		if (st.goiY >= 1) s += '<p><b>Nấc 1.</b> ' + esc(D.GOI_Y_1) + '</p>';
		if (st.goiY >= 2) {
			var t = L.tachTot(con, daChay());
			s += '<p><b>Nấc 2.</b> ' + (t ? 'Phép thử tách được nhiều giả thuyết còn lại nhất lúc này: <b>' + esc(L.phepThu(t).ten) + '</b>.' :
				'Các phép thử còn lại không tách thêm được: kết quả đã đủ để chốt.') + '</p>';
		}
		if (st.goiY >= 3) {
			var loai = D.NGUYEN_NHAN.filter(function (n) { return con.indexOf(n.id) < 0; }).map(function (n) { return n.ten; });
			s += '<p><b>Nấc 3.</b> ' + (loai.length ? 'Kết quả của bạn đã loại: ' + esc(loai.join(', ')) + '. ' : 'Chưa kết quả nào loại được giả thuyết nào. ') +
				'Còn khớp: ' + esc(con.map(function (id) { return nn(id).ten; }).join(', ')) + '.</p>';
		}
		return s;
	}

	// ---------- chốt nguyên nhân ----------
	function veChot() {
		var html = '<h1>Chốt nguyên nhân</h1><p class="phu">Hồ sơ ' + st.hs.id + ': ' + esc(st.hs.ten) + '. Theo bạn, mắt xích hỏng đầu tiên là gì?</p><div class="chon-cot">' +
			D.NGUYEN_NHAN.map(function (n) {
				return '<button class="nut phu-nut' + (st.gach[n.id] ? ' mo' : '') + '" data-chon="' + n.id + '">' + esc(n.tenDu) + '</button>';
			}).join('') + '</div><div id="phan-hoi" aria-live="polite">' + phanHoiSai() + '</div>' +
			'<p><button class="lien" data-quay-lai>← Quay lại điều tra</button></p>';
		ve(html);
	}

	function phanHoiSai() {
		if (!st.sai.length) return '';
		var c = st.sai[st.sai.length - 1];
		var mt = L.mauThuan(c, st.ketQua);
		var s = '<div class="the sai"><h2 class="nho">Chưa đúng: không phải ' + esc(nn(c).ten.toLowerCase()) + '</h2>';
		if (mt.length) {
			s += '<ul>' + mt.map(function (k) {
				var p = L.phepThu(k.pt);
				return '<li>' + esc(p.ten) + ' ra "' + esc(p.lop[k.lop][0]) + '". Nếu là ' + esc(nn(c).ten.toLowerCase()) + ' thì phải ra "' + esc(p.lop[p.theo[c]][0]) + '".</li>';
			}).join('') + '</ul><p>Kết quả của bạn đã loại giả thuyết này; đọc lại sổ thí nghiệm rồi chọn lại.</p>';
		} else {
			var con = L.conLai(st.ketQua);
			s += '<p>Chưa có kết quả nào loại được giả thuyết này, nhưng cũng chưa đủ để khẳng định. Còn khớp: ' + esc(con.map(function (id) { return nn(id).ten; }).join(', ')) + '.</p>' +
				(conLuot() > 0 ? '<p>Bạn còn ' + conLuot() + ' lượt phép thử. <button class="lien" data-quay-lai>Quay lại làm thêm</button></p>' : '');
		}
		if (conLuot() <= 0 && L.conLai(st.ketQua).length > 1) {
			s += '<p>Hết lượt phép thử. <button class="lien" data-xem-dap-an>Xem đáp án</button></p>';
		}
		return s + '</div>';
	}

	// ---------- chọn cách sửa ----------
	function veSua() {
		var dung = st.hs.nn;
		var khac = xao(D.NGUYEN_NHAN.filter(function (n) { return n.id !== dung; }), st.hs.id).slice(0, 2).map(function (n) { return n.id; });
		var cac = xao([dung].concat(khac), st.hs.id + 3);
		var html = '<h1>Chọn cách sửa</h1><p class="phu">Nguyên nhân: <b>' + esc(nn(dung).tenDu) + '</b>. Cách nào sửa đúng mắt xích này?</p><div class="chon-cot">' +
			cac.map(function (id) { return '<button class="nut phu-nut" data-sua="' + id + '">' + esc(nn(id).sua) + '</button>'; }).join('') +
			'</div><div id="sua-kq" aria-live="polite"></div>';
		ve(html);
	}

	// ---------- tổng kết ----------
	function veTongKet() {
		var h = st.hs, n = nn(h.nn);
		var ngan = L.nganNhat(h.nn);
		var lanDau = st.sai.length === 0 && !st.xemDapAn;
		var con = L.conLai(st.ketQua);
		var t = docTienDo();
		if (!st.xemDapAn && !t.giai[h.id]) {
			t.giai[h.id] = { luc: Date.now(), soPhepThu: st.ketQua.length, lanDau: lanDau };
			t.on[h.id] = { luc: Date.now(), xong: false };
			ghiTienDo(t);
		}
		var soDoan = st.ketQua.filter(function (k) { return k.doan !== ''; }).length;
		var dungDoan = st.ketQua.filter(function (k) { return k.doan !== '' && k.doan === k.lop; }).length;

		var html = '<h1>' + (st.xemDapAn ? 'Đáp án hồ sơ ' + h.id : (lanDau ? 'Phá án!' : 'Phá án, sau ' + (st.sai.length + 1) + ' lần chốt')) + '</h1>' +
			'<p class="phu">Hồ sơ ' + h.id + ': ' + esc(h.ten) + '. Nguyên nhân: <b>' + esc(n.tenDu) + '</b>.</p>';
		if (!st.xemDapAn && con.length > 1) {
			html += '<p class="the bat-ngo">Bạn chốt đúng, nhưng kết quả của bạn vẫn khớp với: ' +
				esc(con.filter(function (id) { return id !== h.nn; }).map(function (id) { return nn(id).ten; }).join(', ')) + '. Lần này có phần may; thử nghĩ phép thử nào sẽ tách được.</p>';
		}
		html += '<section class="the"><h2 class="nho">Cơ chế</h2><p>' + esc(n.vi) + '</p>' +
			'<h2 class="nho">Bằng chứng cần tìm</h2><p>' + esc(n.bang) + '</p>' +
			'<h2 class="nho">Cách sửa</h2><p>' + esc(n.sua) + (n.suaNguon ? ' ' + esc(n.suaNguon) + ' ' + nhan('N', n.nguon[0], n.nguon[1]) + '.' : '') + '</p>' +
			'<h2 class="nho">Cách kiểm chứng sau khi sửa</h2><p>' + esc(n.kiem) + '</p>' +
			'<p>Đọc thêm: ' + lienKetBai(n.bai) + ' · <a href="' + D.WEB + 'nhu-tuong/su-co-thiet-ke/" target="_blank" rel="noopener">Bảng chẩn đoán sự cố</a></p></section>';

		html += '<section class="the"><h2 class="nho">Điều mang về</h2><p>' + esc(h.mangVe) + '</p></section>';

		var truoc = D.NGUYEN_NHAN.map(function (x) { return x.id; });
		html += '<section class="the"><h2 class="nho">Từng phép thử đã loại được gì</h2>';
		if (!st.ketQua.length) html += '<p>Bạn chưa chạy phép thử nào.</p>';
		else html += '<ol>' + st.ketQua.map(function (k) {
			var loai = L.biLoai(k.pt, k.lop, truoc);
			truoc = truoc.filter(function (id) { return loai.indexOf(id) < 0; });
			return '<li>' + esc(L.phepThu(k.pt).ten) + ': ' + (loai.length ? 'loại ' + esc(loai.map(function (id) { return nn(id).ten; }).join(', ')) : 'không loại thêm giả thuyết nào') + '.</li>';
		}).join('') + '</ol>';
		html += '<p>Bạn dùng ' + st.ketQua.length + '/' + D.NGAN_SACH + ' lượt. Nếu biết trước đáp án, chỉ cần ' + ngan.so + ' phép thử để khẳng định: ' +
			esc(ngan.phepThu.map(function (id) { return L.phepThu(id).ten; }).join(' + ')) + '. Khi chưa biết thì phải thử nhiều hơn; con số này chỉ để tham khảo, không phải điểm.</p>' +
			(soDoan ? '<p>Bạn đoán trước ' + soDoan + ' lần, đúng ' + dungDoan + ' lần.' + (dungDoan < soDoan ? ' Những lần đoán sai là chỗ đáng nhớ nhất của hồ sơ này.' : '') + '</p>' : '') + '</section>';

		html += '<p class="hanh-dong"><button class="nut" data-ngau-nhien>Hồ sơ khác</button> <button class="nut phu-nut" data-dung-lai>Dừng ở đây</button></p>' + chanTrang();
		ve(html);
	}

	function veDung() {
		var t = docTienDo();
		var html = '<h1>Hẹn lần sau</h1><p class="phu">Bạn đã giải ' + Object.keys(t.giai).length + '/' + D.HO_SO.length + ' hồ sơ.</p>' +
			'<p>Mỗi hồ sơ đã giải để lại một câu ôn. Câu ôn sẽ chờ ở trang đầu khi đã qua ít nhất một ngày. Không có thông báo nhắc, không có gì mất đi nếu bạn nghỉ lâu.</p>' +
			'<p><button class="nut phu-nut" data-ve-dau>Về trang đầu</button></p>';
		ve(html);
	}

	function hoSoNgauNhien() {
		var t = docTienDo();
		var chua = D.HO_SO.filter(function (h) { return !t.giai[h.id] && (!st || h.id !== st.hs.id); });
		var nhom = chua.length ? chua : D.HO_SO.filter(function (h) { return !st || h.id !== st.hs.id; });
		batDau(nhom[Math.floor(Math.random() * nhom.length)].id);
	}

	// ---------- sự kiện ----------
	goc.addEventListener('click', function (e) {
		var b = e.target.closest('button');
		if (!b) return;
		var d = b.dataset;
		if (d.hoSo) batDau(Number(d.hoSo));
		else if ('ngauNhien' in d) hoSoNgauNhien();
		else if ('veDau' in d) veDau();
		else if ('xoaHoi' in d) { var xn = document.getElementById('xoa-xac-nhan'); xn.hidden = false; xn.querySelector('[data-xoa]').focus(); }
		else if ('xoaThoi' in d) { document.getElementById('xoa-xac-nhan').hidden = true; var nx = goc.querySelector('[data-xoa-hoi]'); if (nx) nx.focus(); }
		else if ('xoa' in d) { ghiTienDo({ giai: {}, on: {} }); veDau(); }
		else if (d.gach) { st.gach[d.gach] = !st.gach[d.gach]; veHoSo(); var x = goc.querySelector('[data-gach="' + d.gach + '"]'); if (x) x.focus(); }
		else if (d.chay) { st.dangChay = d.chay; veHoSo(); var q = goc.querySelector('[data-doan]'); if (q) q.focus(); }
		else if ('huy' in d) { st.dangChay = null; veHoSo(); }
		else if ('doan' in d) {
			st.ketQua.push({ pt: st.dangChay, lop: L.ketQuaCua(st.dangChay, st.hs.nn), doan: d.doan });
			st.dangChay = null;
			veHoSo();
			var s = document.getElementById('so-t'); if (s) { s.setAttribute('tabindex', '-1'); s.focus(); s.scrollIntoView({ block: 'start' }); }
		}
		else if ('goiY' in d) { st.goiY = Math.min(3, st.goiY + 1); veHoSo(); var g = document.getElementById('gy-t'); if (g) { g.setAttribute('tabindex', '-1'); g.focus(); g.scrollIntoView({ block: 'start' }); } }
		else if ('chot' in d) veChot();
		else if ('quayLai' in d) veHoSo();
		else if (d.chon) {
			if (d.chon === st.hs.nn) veSua();
			else { st.sai.push(d.chon); veChot(); var p = document.getElementById('phan-hoi'); if (p) p.scrollIntoView({ block: 'nearest' }); }
		}
		else if ('xemDapAn' in d) { st.xemDapAn = true; veSua(); }
		else if (d.sua) {
			var dung = d.sua === st.hs.nn;
			var kq = document.getElementById('sua-kq');
			kq.innerHTML = '<div class="the ' + (dung ? 'dung-khung' : 'sai') + '"><p>' + (dung ? '<b>Đúng chỗ.</b> ' : '<b>Sửa nhầm bệnh.</b> Cách này dành cho ' + esc(nn(d.sua).ten.toLowerCase()) + ', không chạm tới mắt xích đang hỏng. ') +
				'</p><button class="nut" data-tong-ket>Xem tổng kết</button></div>';
			goc.querySelectorAll('[data-sua]').forEach(function (x) { x.disabled = true; });
			kq.querySelector('button').focus();
		}
		else if ('tongKet' in d) veTongKet();
		else if ('dungLai' in d) veDung();
		else if (d.on) {
			var t = docTienDo();
			if (t.on[d.on]) { t.on[d.on].xong = true; ghiTienDo(t); }
			var h = hoSo(Number(d.on));
			document.getElementById('on-kq').innerHTML = '<p>' + (d.dung === '1' ? '<b>Đúng.</b> ' : '<b>Chưa đúng.</b> ') + esc(h.onTap.giai) + '</p>';
			goc.querySelectorAll('[data-on]').forEach(function (x) { x.disabled = true; });
		}
	});

	// ---------- khởi động ----------
	var m = /[?&]ho-so=(\d+)/.exec(location.search);
	if (m && hoSo(Number(m[1]))) batDau(Number(m[1])); else veDau();
})();
