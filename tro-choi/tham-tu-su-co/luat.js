// Luật suy luận của game, tách riêng để phép kiểm chạy được bằng Node.
// Cần du-lieu.js nạp trước (trình duyệt) hoặc truyền dữ liệu vào (Node).

function taoLuat(D) {
	function phepThu(id) {
		for (var i = 0; i < D.PHEP_THU.length; i++) if (D.PHEP_THU[i].id === id) return D.PHEP_THU[i];
		return null;
	}

	function ketQuaCua(ptId, nn) {
		return phepThu(ptId).theo[nn];
	}

	// Các nguyên nhân còn khớp với mọi kết quả đã có. ketQua: [{pt, lop}]
	function conLai(ketQua) {
		return D.NGUYEN_NHAN.map(function (n) { return n.id; }).filter(function (id) {
			return ketQua.every(function (k) { return ketQuaCua(k.pt, id) === k.lop; });
		});
	}

	// Nguyên nhân trong 'truoc' bị loại bởi một kết quả.
	function biLoai(ptId, lop, truoc) {
		return truoc.filter(function (id) { return ketQuaCua(ptId, id) !== lop; });
	}

	// Phép thử chưa chạy tách được nhiều nhóm nhất trong các nguyên nhân còn lại.
	function tachTot(con, daChay) {
		var tot = null, nhieuNhat = 1;
		D.PHEP_THU.forEach(function (p) {
			if (daChay.indexOf(p.id) >= 0) return;
			var nhom = {};
			con.forEach(function (id) { nhom[p.theo[id]] = true; });
			var so = Object.keys(nhom).length;
			if (so > nhieuNhat) { nhieuNhat = so; tot = p.id; }
		});
		return tot;
	}

	// Số phép thử ít nhất để chỉ còn đúng nguyên nhân nn (duyệt mọi tổ hợp).
	function nganNhat(nn) {
		var n = D.PHEP_THU.length, tot = Infinity, toHop = null;
		for (var m = 0; m < 1 << n; m++) {
			var ds = [];
			for (var i = 0; i < n; i++) if (m & (1 << i)) ds.push(D.PHEP_THU[i].id);
			if (ds.length >= tot) continue;
			var kq = ds.map(function (id) { return { pt: id, lop: ketQuaCua(id, nn) }; });
			var con = conLai(kq);
			if (con.length === 1 && con[0] === nn) { tot = ds.length; toHop = ds; }
		}
		return { so: tot, phepThu: toHop };
	}

	// Kết quả nào mâu thuẫn với nguyên nhân người chơi chọn.
	function mauThuan(nnChon, ketQua) {
		return ketQua.filter(function (k) { return ketQuaCua(k.pt, nnChon) !== k.lop; });
	}

	return { phepThu: phepThu, ketQuaCua: ketQuaCua, conLai: conLai, biLoai: biLoai, tachTot: tachTot, nganNhat: nganNhat, mauThuan: mauThuan };
}

if (typeof module !== 'undefined') module.exports = { taoLuat: taoLuat };
