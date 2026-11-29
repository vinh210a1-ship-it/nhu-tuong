// Cảnh 3D của xưởng: dựng máy, ống, chai; nhận bấm chuột; diễn hoạt cảnh khi chạy mẻ.
// Chỉ vẽ: mọi con số (cỡ giọt, lớp trong chai) do js/don-hang.js tính rồi đưa vào.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const MAY = [
	{ id: 'dau', ten: 'Bồn pha dầu', mau: '#b9771a', vt: [-9, 0, -2.3] },
	{ id: 'nuoc', ten: 'Bồn pha nước', mau: '#1f7a8c', vt: [-9, 0, 2.3] },
	{ id: 'khuay', ten: 'Bồn khuấy rotor–stator', mau: '#4f5d64', vt: [-4.6, 0, 0] },
	{ id: 'dongHoa', ten: 'Máy đồng hóa áp cao', mau: '#2b4a6f', vt: [0.4, 0, 0] },
	{ id: 'lamLanh', ten: 'Bộ làm lạnh', mau: '#b5653a', vt: [4.6, 0, 0] },
	{ id: 'chai', ten: 'Chai thành phẩm', mau: '#8a6400', vt: [9, 0, 0] },
];

const giamChuyenDong = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function nhanChu(chu, { rong = 512, cao = 128, co = 44, nen = 'rgba(248,249,246,0.92)', mau = '#1b262c' } = {}) {
	const c = document.createElement('canvas');
	c.width = rong; c.height = cao;
	const g = c.getContext('2d');
	const ve = (t) => {
		g.clearRect(0, 0, rong, cao);
		g.font = `600 ${co}px "Be Vietnam Pro", system-ui, sans-serif`;
		const w = Math.min(rong - 8, g.measureText(t).width + 44);
		g.fillStyle = nen;
		const x = (rong - w) / 2, y = 14, h = cao - 28, r = h / 2;
		g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
		g.fillStyle = mau; g.textAlign = 'center'; g.textBaseline = 'middle';
		g.fillText(t, rong / 2, cao / 2 + 2);
	};
	ve(chu);
	const tex = new THREE.CanvasTexture(c);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 4;
	const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false, transparent: true }));
	sp.scale.set(3.4, 0.85, 1);
	sp.userData.doi = (t) => { ve(t); tex.needsUpdate = true; };
	sp.renderOrder = 10;
	return sp;
}

function matDongHo() {
	const c = document.createElement('canvas');
	c.width = c.height = 256;
	const g = c.getContext('2d');
	g.fillStyle = '#f8f9f6'; g.beginPath(); g.arc(128, 128, 122, 0, Math.PI * 2); g.fill();
	g.lineWidth = 8; g.strokeStyle = '#1b262c'; g.stroke();
	// vùng đỏ từ 1.200 bar
	g.lineWidth = 12; g.strokeStyle = '#b3261e';
	const goc = (bar) => (-225 + (bar / 1500) * 270) * (Math.PI / 180);
	g.beginPath(); g.arc(128, 128, 100, goc(1200), goc(1500)); g.stroke();
	g.fillStyle = '#1b262c'; g.strokeStyle = '#1b262c';
	g.font = '600 22px "Be Vietnam Pro", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
	for (let b = 0; b <= 1500; b += 100) {
		const a = goc(b);
		const lon = b % 500 === 0;
		g.lineWidth = lon ? 4 : 2;
		g.beginPath();
		g.moveTo(128 + Math.cos(a) * (lon ? 84 : 92), 128 + Math.sin(a) * (lon ? 84 : 92));
		g.lineTo(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106);
		g.stroke();
		if (lon) g.fillText(String(b), 128 + Math.cos(a) * 64, 128 + Math.sin(a) * 64);
	}
	g.font = '600 18px "Be Vietnam Pro", sans-serif';
	g.fillText('bar', 128, 182);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	return t;
}

export function taoCanh(canvas, { onChon } = {}) {
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
	renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFSoftShadowMap;
	renderer.outputColorSpace = THREE.SRGBColorSpace;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.05;

	const scene = new THREE.Scene();
	// Môi trường phản chiếu để thép trông như thép (không có thì kim loại tối đen)
	const pmrem = new THREE.PMREMGenerator(renderer);
	scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
	scene.background = new THREE.Color('#e4e6e1');
	scene.fog = new THREE.Fog('#e4e6e1', 34, 70);

	const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
	camera.position.set(4, 12, 19);
	const controls = new OrbitControls(camera, canvas);
	controls.target.set(0, 1, 0);
	controls.enableDamping = true;
	controls.dampingFactor = 0.08;
	controls.maxPolarAngle = Math.PI * 0.47;
	controls.minDistance = 6;
	controls.maxDistance = 38;
	controls.enablePan = true;
	controls.screenSpacePanning = false;

	scene.add(new THREE.HemisphereLight('#ffffff', '#9aa39b', 0.8));
	const nang = new THREE.DirectionalLight('#fff6e8', 2.2);
	nang.position.set(-8, 16, 10);
	nang.castShadow = true;
	nang.shadow.mapSize.set(1024, 1024);
	Object.assign(nang.shadow.camera, { left: -16, right: 16, top: 10, bottom: -10, near: 1, far: 50 });
	nang.shadow.bias = -0.0005;
	scene.add(nang);

	// Sàn bê tông, vạch an toàn vàng quanh khu máy
	const san = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), new THREE.MeshStandardMaterial({ color: '#d5d8d2', roughness: 0.95 }));
	san.rotation.x = -Math.PI / 2;
	san.receiveShadow = true;
	scene.add(san);
	const luoi = new THREE.GridHelper(60, 30, '#bfc4bd', '#c9cdc6');
	luoi.position.y = 0.002;
	scene.add(luoi);
	const vach = new THREE.MeshBasicMaterial({ color: '#f2b705' });
	for (const [w, d, x, z] of [[24, 0.14, -0.2, 4.6], [24, 0.14, -0.2, -4.6], [0.14, 9.34, -12.2, 0], [0.14, 9.34, 11.8, 0]]) {
		const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), vach);
		m.rotation.x = -Math.PI / 2;
		m.position.set(x, 0.004, z);
		scene.add(m);
	}

	const thep = new THREE.MeshStandardMaterial({ color: '#c3c9cd', metalness: 0.85, roughness: 0.32 });
	const thepToi = new THREE.MeshStandardMaterial({ color: '#7d868b', metalness: 0.7, roughness: 0.45 });
	const kinh = new THREE.MeshStandardMaterial({ color: '#dfeef2', metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
	const bong = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

	const nhom = {};
	const nhanMay = {};
	for (const may of MAY) {
		const g = new THREE.Group();
		g.position.set(...may.vt);
		g.userData.may = may.id;
		scene.add(g);
		nhom[may.id] = g;
	}

	/* --- Bồn dầu, bồn nước --- */
	function bon(g, mauDai) {
		for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) {
			const chan = bong(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 8), thepToi));
			chan.position.set(x, 0.3, z);
			g.add(chan);
		}
		const than = bong(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 2.2, 40), thep));
		than.position.y = 1.7;
		g.add(than);
		const day = bong(new THREE.Mesh(new THREE.SphereGeometry(1, 40, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), thep));
		day.position.y = 0.6;
		g.add(day);
		const nap = bong(new THREE.Mesh(new THREE.SphereGeometry(1, 40, 12, 0, Math.PI * 2, 0, Math.PI / 2), thep));
		nap.scale.y = 0.35;
		nap.position.y = 2.8;
		g.add(nap);
		const dai = new THREE.Mesh(new THREE.CylinderGeometry(1.01, 1.01, 0.32, 40, 1, true), new THREE.MeshStandardMaterial({ color: mauDai, roughness: 0.5 }));
		dai.position.y = 2.0;
		g.add(dai);
	}
	bon(nhom.dau, '#b9771a');
	bon(nhom.nuoc, '#1f7a8c');

	/* --- Bồn khuấy: cốc kính, chất lỏng, cánh khuấy --- */
	const gK = nhom.khuay;
	const de = bong(new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.4, 0.5, 40), thepToi));
	de.position.y = 0.25;
	gK.add(de);
	const coc = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 2.2, 48, 1, true), kinh);
	coc.position.y = 1.6;
	coc.renderOrder = 2;
	gK.add(coc);
	const longKhuay = new THREE.MeshStandardMaterial({ color: '#9ec7cf', roughness: 0.2, transparent: true, opacity: 0.85 });
	const chatLongK = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 1.5, 40), longKhuay);
	chatLongK.position.y = 1.26;
	chatLongK.renderOrder = 1;
	gK.add(chatLongK);
	const dauNoi = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.22, 40), new THREE.MeshStandardMaterial({ color: '#d9a441', roughness: 0.2, transparent: true, opacity: 0.9 }));
	dauNoi.position.y = 2.12;
	gK.add(dauNoi);
	const dongCo = bong(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 0.9), new THREE.MeshStandardMaterial({ color: '#4f5d64', roughness: 0.6 })));
	dongCo.position.y = 3.2;
	gK.add(dongCo);
	const canhKhuay = new THREE.Group();
	const truc = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 10), thep);
	truc.position.y = 1.6;
	canhKhuay.add(truc);
	const stator = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.3, 16, 1, true), thep);
	stator.position.y = 0.75;
	canhKhuay.add(stator);
	for (let i = 0; i < 4; i++) {
		const la = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.05), thep);
		la.position.y = 0.75;
		la.rotation.y = (i * Math.PI) / 4;
		canhKhuay.add(la);
	}
	canhKhuay.position.y = 0;
	gK.add(canhKhuay);

	/* --- Máy đồng hóa: thân, ba piston, đồng hồ áp --- */
	const gD = nhom.dongHoa;
	const thanD = bong(new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.7, 1.7), new THREE.MeshStandardMaterial({ color: '#2b4a6f', roughness: 0.5, metalness: 0.2 })));
	thanD.position.y = 0.95;
	gD.add(thanD);
	const chanD = bong(new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 1.9), thepToi));
	chanD.position.y = 0.05;
	gD.add(chanD);
	const khoiDau = bong(new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 1.0), thep));
	khoiDau.position.set(0, 2.1, 0);
	gD.add(khoiDau);
	const piston = [];
	for (let i = 0; i < 3; i++) {
		const p = bong(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.9, 14), thep));
		p.position.set(-0.55 + i * 0.55, 2.7, 0);
		gD.add(p);
		piston.push(p);
	}
	const mat = new THREE.Mesh(new THREE.CircleGeometry(0.42, 48), new THREE.MeshBasicMaterial({ map: matDongHo() }));
	mat.position.set(0.7, 1.05, 0.86);
	gD.add(mat);
	const vienMat = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.04, 8, 48), thep);
	vienMat.position.copy(mat.position);
	gD.add(vienMat);
	const kim = new THREE.Group();
	const kimThan = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.34, 0.01), new THREE.MeshBasicMaterial({ color: '#b3261e' }));
	kimThan.position.y = 0.15;
	kim.add(kimThan);
	kim.position.set(0.7, 1.05, 0.875);
	gD.add(kim);
	const datKim = (bar) => { kim.rotation.z = -((-135 + (Math.min(1500, Math.max(0, bar)) / 1500) * 270) * Math.PI) / 180; };
	datKim(0);
	const denD = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshStandardMaterial({ color: '#555', emissive: '#000' }));
	denD.position.set(-0.8, 1.3, 0.87);
	gD.add(denD);

	/* --- Bộ làm lạnh: ống xoắn đồng trong khung --- */
	const gL = nhom.lamLanh;
	class Xoan extends THREE.Curve {
		getPoint(t, v = new THREE.Vector3()) {
			const a = t * Math.PI * 2 * 6;
			return v.set(Math.cos(a) * 0.65, 0.5 + t * 1.8, Math.sin(a) * 0.65);
		}
	}
	const dong = new THREE.MeshStandardMaterial({ color: '#b5653a', metalness: 0.8, roughness: 0.35, emissive: '#000000' });
	const xoan = bong(new THREE.Mesh(new THREE.TubeGeometry(new Xoan(), 300, 0.07, 8, false), dong));
	gL.add(xoan);
	const khungL = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 2.4, 32, 1, true), kinh);
	khungL.position.y = 1.4;
	gL.add(khungL);
	const deL = bong(new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.05, 0.3, 32), thepToi));
	deL.position.y = 0.15;
	gL.add(deL);

	/* --- Bàn và chai thành phẩm --- */
	const gC = nhom.chai;
	const ban = bong(new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 1.6), new THREE.MeshStandardMaterial({ color: '#8d7b66', roughness: 0.8 })));
	ban.position.y = 1.0;
	gC.add(ban);
	for (const [x, z] of [[-0.95, -0.65], [0.95, -0.65], [-0.95, 0.65], [0.95, 0.65]]) {
		const c = bong(new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 0.1), thepToi));
		c.position.set(x, 0.5, z);
		gC.add(c);
	}
	const BAN_Y = 1.06;
	const CAO_LONG = 1.9; // chiều cao cột chất lỏng (ứng với 100 mm ống nghiệm)
	const R_LONG = 0.52;
	const hinhChai = [];
	for (const [r, y] of [[0, 0], [0.6, 0], [0.62, 0.05], [0.62, 2.0], [0.5, 2.3], [0.24, 2.55], [0.24, 2.85], [0.27, 2.9]]) hinhChai.push(new THREE.Vector2(r, y));
	const voChai = new THREE.Mesh(new THREE.LatheGeometry(hinhChai, 48), new THREE.MeshStandardMaterial({ color: '#e6f1f4', roughness: 0.05, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }));
	voChai.position.y = BAN_Y;
	voChai.renderOrder = 3;
	gC.add(voChai);
	const voToi = new THREE.Mesh(new THREE.LatheGeometry(hinhChai, 48), new THREE.MeshStandardMaterial({ color: '#4a2f12', roughness: 0.2, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }));
	voToi.position.y = BAN_Y;
	voToi.scale.setScalar(1.01);
	voToi.visible = false;
	voToi.renderOrder = 4;
	gC.add(voToi);
	const nap = bong(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 24), new THREE.MeshStandardMaterial({ color: '#f2b705', roughness: 0.5 })));
	nap.position.y = BAN_Y + 3.0;
	gC.add(nap);
	const lop = {};
	const dsLop = [
		['serum', '#cfe3ea', 0.45],
		['duc', '#f1ece0', 0.97],
		['kem', '#fff3cf', 1],
		['vang', '#d9a441', 0.92],
	];
	for (const [ten, mau, op] of dsLop) {
		const m = new THREE.Mesh(new THREE.CylinderGeometry(R_LONG, R_LONG, 1, 40), new THREE.MeshStandardMaterial({ color: mau, roughness: 0.35, transparent: op < 1, opacity: op }));
		m.visible = false;
		m.renderOrder = 1;
		gC.add(m);
		lop[ten] = m;
	}
	const nhanNgay = nhanChu('Chưa có mẻ', { co: 40 });
	nhanNgay.position.set(0, BAN_Y + 3.65, 0);
	nhanNgay.scale.set(3, 0.75, 1);
	gC.add(nhanNgay);

	/** Đặt các lớp theo ống nghiệm 100 mm: { vangDau, kem, duc, serum } (mm). day = phần đã rót (0–1). */
	function datLop(o, day = 1) {
		const k = (CAO_LONG / 100) * day;
		let y = BAN_Y + 0.06;
		for (const [ten, h] of [['serum', o.serum], ['duc', o.duc], ['kem', o.kem], ['vang', o.vangDau]]) {
			const m = lop[ten];
			const cao = Math.max(0, h * k);
			m.visible = cao > 0.004;
			m.scale.y = Math.max(cao, 0.0001);
			m.position.y = y + cao / 2;
			y += cao;
		}
	}

	/* --- Ống nối và dòng chảy --- */
	const duong = [
		[[-9, 1.0, -1.2], [-7.6, 0.45, -1.1], [-6.4, 0.45, -0.3], [-5.75, 0.7, -0.15]],
		[[-9, 1.0, 1.2], [-7.6, 0.45, 1.1], [-6.4, 0.45, 0.3], [-5.75, 0.7, 0.15]],
		[[-3.4, 0.9, 0], [-2.3, 0.5, 0], [-1.2, 0.6, 0], [-0.9, 0.9, 0]],
		[[1.7, 0.9, 0], [2.6, 0.5, 0], [3.5, 0.45, 0], [3.95, 0.6, 0]],
		[[5.3, 2.3, 0], [6.3, 3.6, 0.2], [8.2, 4.3, 0], [9, 4.2, 0], [9, BAN_Y + 3.1, 0]],
	].map((ds) => new THREE.CatmullRomCurve3(ds.map((p) => new THREE.Vector3(...p))));
	for (const c of duong) scene.add(bong(new THREE.Mesh(new THREE.TubeGeometry(c, 64, 0.09, 10, false), thep)));

	// Giọt chảy trong ống: kích thước hình = log cỡ giọt (chỉ để thấy giọt nhỏ đi, không đúng tỷ lệ)
	const SO_GIOT = 160;
	const giot = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: '#f3d58b', roughness: 0.3, emissive: '#5a3a00', emissiveIntensity: 0.25 }), SO_GIOT);
	giot.frustumCulled = false;
	giot.count = 0;
	scene.add(giot);
	const banKinhHinh = (dUm) => {
		const x = (Math.log10(Math.max(0.05, Math.min(300, dUm))) + 1.3) / (Math.log10(300) + 1.3);
		return 0.035 + x * 0.16;
	};

	/* --- Nhãn tên máy và vòng chọn --- */
	const vong = new THREE.Mesh(new THREE.RingGeometry(1.7, 1.9, 64), new THREE.MeshBasicMaterial({ color: '#f2b705', transparent: true, opacity: 0.95 }));
	vong.rotation.x = -Math.PI / 2;
	vong.position.y = 0.01;
	vong.visible = false;
	scene.add(vong);
	const vongMo = new THREE.Mesh(new THREE.RingGeometry(1.7, 1.85, 64), new THREE.MeshBasicMaterial({ color: '#1b262c', transparent: true, opacity: 0.25 }));
	vongMo.rotation.x = -Math.PI / 2;
	vongMo.position.y = 0.008;
	vongMo.visible = false;
	scene.add(vongMo);
	const CAO_NHAN = { dau: 3.6, nuoc: 3.6, khuay: 4.1, dongHoa: 3.6, lamLanh: 3.2, chai: 4.3 };
	for (const may of MAY) {
		const n = nhanChu(may.ten, { co: 46 });
		n.position.set(0, may.id === 'chai' ? -10 : CAO_NHAN[may.id], 0); // nhãn chai nằm dưới bàn để không đè nhãn ngày
		if (may.id === 'chai') n.position.set(0, 0.45, 1.25);
		nhom[may.id].add(n);
		nhanMay[may.id] = n;
	}
	const nhanNhiet = nhanChu('25 °C', { co: 40, rong: 320 });
	nhanNhiet.scale.set(2.2, 0.85, 1);
	nhanNhiet.position.set(0, 2.55, 0.9);
	gL.add(nhanNhiet);

	/* --- Bấm chọn máy --- */
	const tia = new THREE.Raycaster();
	const chuot = new THREE.Vector2();
	let xuong = null;
	const timMay = (e) => {
		const r = canvas.getBoundingClientRect();
		chuot.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
		tia.setFromCamera(chuot, camera);
		for (const h of tia.intersectObjects(Object.values(nhom), true)) {
			let o = h.object;
			while (o && !o.userData.may) o = o.parent;
			if (o) return o.userData.may;
		}
		return null;
	};
	canvas.addEventListener('pointerdown', (e) => { xuong = { x: e.clientX, y: e.clientY }; });
	canvas.addEventListener('pointerup', (e) => {
		if (!xuong || Math.hypot(e.clientX - xuong.x, e.clientY - xuong.y) > 6) return;
		const id = timMay(e);
		if (id) onChon?.(id);
	});
	canvas.addEventListener('pointermove', (e) => {
		if (e.pointerType !== 'mouse') return;
		const id = timMay(e);
		canvas.style.cursor = id ? 'pointer' : '';
		if (id && id !== dangChon) {
			vongMo.visible = true;
			vongMo.position.x = nhom[id].position.x;
			vongMo.position.z = nhom[id].position.z;
		} else vongMo.visible = false;
	});

	let dangChon = null;
	let dichNhin = null;
	function chon(id) {
		dangChon = id;
		vong.visible = !!id;
		if (!id) return;
		const p = nhom[id].position;
		vong.position.x = p.x;
		vong.position.z = p.z;
		const doc0 = camera.aspect < 0.8;
		dichNhin = new THREE.Vector3(p.x, doc0 ? -0.6 : 1.4, p.z); // màn dọc: bảng chỉnh che nửa dưới, nên đẩy máy lên trên
		// lại gần máy được chọn; màn dọc (điện thoại) lùi xa hơn một chút
		const doc = camera.aspect < 0.8;
		dichCam = dichNhin.clone().add(doc ? new THREE.Vector3(0, 8, 13) : new THREE.Vector3(2.5, 6, 10));
	}
	let dichCam = null;
	controls.addEventListener('start', () => { dichNhin = null; dichCam = null; });

	/* --- Trạng thái máy theo công thức (cập nhật ngay khi kéo thanh trượt) --- */
	let ttMay = { rpm: 10000, bar: 0, soLan: 1, lamLanh: false, nhietRa: 25, chaiToi: false };
	function datThongSo(tt) {
		ttMay = { ...ttMay, ...tt };
		if (!dangChay) datKim(ttMay.bar);
		nhanNhiet.userData.doi(`Ra máy ${Math.round(ttMay.nhietRa)} °C`);
		dong.emissive.set(ttMay.lamLanh ? '#0b4a66' : '#000000');
		voToi.visible = !!ttMay.chaiToi;
	}

	/* --- Diễn hoạt cảnh chạy mẻ --- */
	let dangChay = null;
	const DONG_HO = new THREE.Clock();
	/**
	 * @param {{dPre:number, d32:number, bar:number, rpm:number, soLan:number, ngay:number, ong:(ngay:number)=>object, mauKem:string}} m
	 */
	function chay(m) {
		const nhanh = giamChuyenDong();
		return new Promise((xong) => {
			dangChay = { m, t0: DONG_HO.getElapsedTime(), xong, nhanh, giot: [] };
			longKhuay.color.set('#9ec7cf');
			dauNoi.visible = true;
			for (const l of Object.values(lop)) l.visible = false;
			nhanNgay.userData.doi('Đang rót…');
			if (nhanh) ketThuc();
		});
	}
	const MOC_T = { rot: 3.4, day: 4.4, tua: 7.4 };
	function ketThuc() {
		const { m, xong } = dangChay;
		datLop(m.ong(m.ngay), 1);
		nhanNgay.userData.doi(`Ngày ${m.ngay}`);
		longKhuay.color.set(m.mauKem);
		dauNoi.visible = false;
		giot.count = 0;
		datKim(ttMay.bar);
		denD.material.emissive.set('#000');
		dangChay = null;
		xong();
	}
	/** Xem lại chai ở một ngày bất kỳ sau khi đã chạy */
	let mLanCuoi = null;
	function xemNgay(ngay) {
		if (!mLanCuoi || dangChay) return;
		datLop(mLanCuoi.ong(ngay), 1);
		nhanNgay.userData.doi(`Ngày ${Math.round(ngay)}`);
	}

	function capNhatChay(t) {
		const c = dangChay;
		const m = c.m;
		mLanCuoi = m;
		const tt = t - c.t0;
		// cánh khuấy quay theo rpm (chậm lại để mắt thấy được)
		if (tt < MOC_T.rot) canhKhuay.rotation.y += (m.rpm / 25000) * 0.9;
		if (tt > 0.9) longKhuay.color.lerp(new THREE.Color(m.mauKem), 0.02);
		if (tt > 1.0) dauNoi.visible = false;
		// piston và kim đồng hồ
		const chayD = m.bar >= 20 && tt > 1.3 && tt < MOC_T.rot;
		piston.forEach((p, i) => { p.position.y = 2.7 + (chayD ? Math.sin(tt * 18 + i * 2.1) * 0.15 : 0); });
		datKim(chayD ? m.bar * (1 + Math.sin(tt * 30) * 0.015) : tt < 1.3 ? 0 : m.bar);
		denD.material.emissive.set(chayD ? '#2fdc6a' : '#000');
		// giọt chảy: sinh tới lúc rót xong, rồi trôi hết
		if (tt < MOC_T.rot - 0.6 && c.giot.length < SO_GIOT && Math.random() < 0.9) c.giot.push({ s: 0, v: 0.9 + Math.random() * 0.4, nhanh: Math.random() < 0.5 ? 0 : 1, lech: Math.random() * Math.PI * 2 });
		const ma = new THREE.Matrix4();
		const p = new THREE.Vector3();
		let n = 0;
		for (const g of c.giot) {
			g.s += g.v * 0.016 * 1.6;
			// đoạn: 0 bồn→khuấy (nhánh dầu/nước), 1 khuấy→đồng hóa, 2 đồng hóa→làm lạnh, 3 làm lạnh→chai
			let doan, u;
			if (g.s < 1) { doan = g.nhanh; u = g.s; }
			else if (g.s < 2) { doan = 2; u = g.s - 1; }
			else if (g.s < 3) { doan = 3; u = g.s - 2; }
			else if (g.s < 4) { doan = 4; u = g.s - 3; }
			else continue;
			duong[doan].getPointAt(Math.min(1, u), p);
			const d = doan < 2 ? 300 : doan === 2 ? m.dPre : m.d32;
			const r = banKinhHinh(d) * (doan < 2 ? 0.55 : 1);
			p.x += Math.cos(g.lech + g.s * 9) * 0.02;
			p.z += Math.sin(g.lech + g.s * 9) * 0.02;
			ma.makeScale(r, r, r).setPosition(p);
			giot.setMatrixAt(n++, ma);
		}
		giot.count = n;
		giot.instanceMatrix.needsUpdate = true;
		// rót đầy chai
		if (tt > 2.4 && tt < MOC_T.day) {
			const phan = Math.min(1, (tt - 2.4) / (MOC_T.day - 2.4));
			datLop(m.ong(0), phan);
		}
		// tua thời gian
		if (tt >= MOC_T.day && tt < MOC_T.tua) {
			const ngay = (m.ngay * (tt - MOC_T.day)) / (MOC_T.tua - MOC_T.day);
			datLop(m.ong(ngay), 1);
			nhanNgay.userData.doi(`Ngày ${Math.floor(ngay)}`);
		}
		if (tt >= MOC_T.tua + 0.3) ketThuc();
	}

	function coKichThuoc() {
		const w = canvas.clientWidth, h = canvas.clientHeight;
		renderer.setSize(w, h, false);
		camera.aspect = w / h;
		// màn hẹp: lùi xa hơn để thấy đủ dây chuyền
		camera.fov = w / h < 0.8 ? 62 : w / h < 1.2 ? 52 : 42;
		camera.updateProjectionMatrix();
	}
	addEventListener('resize', coKichThuoc);
	coKichThuoc();
	if (camera.aspect < 0.8) camera.position.set(2, 20, 24);

	function vong_lap() {
		const t = DONG_HO.getElapsedTime();
		if (dichNhin) {
			controls.target.lerp(dichNhin, 0.08);
			if (controls.target.distanceTo(dichNhin) < 0.01) dichNhin = null;
		}
		if (dichCam) {
			camera.position.lerp(dichCam, 0.06);
			if (camera.position.distanceTo(dichCam) < 0.02) dichCam = null;
		}
		if (dangChay) capNhatChay(t);
		vong.material.opacity = 0.7 + Math.sin(t * 3) * 0.25;
		controls.update();
		renderer.render(scene, camera);
		requestAnimationFrame(vong_lap);
	}
	requestAnimationFrame(vong_lap);

	return {
		chon, datThongSo, chay, xemNgay,
		datChaiTrong() { for (const l of Object.values(lop)) l.visible = false; nhanNgay.userData.doi('Chưa có mẻ'); mLanCuoi = null; longKhuay.color.set('#9ec7cf'); dauNoi.visible = true; },
		dangChay: () => !!dangChay,
	};
}
