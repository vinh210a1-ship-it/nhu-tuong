// Dữ liệu của game "Thám tử sự cố".
// Lõi nội dung lấy từ bảng chẩn đoán của web nhũ tương (bài "Xử lý sự cố và quy trình thiết kế công thức",
// mục 1 và 2; cùng nội dung với trang /chan-doan/). Bảng đó tự ghi nhãn [K]/[G]: tổng hợp từ cơ chế,
// chưa phải số đo của một sản phẩm cụ thể. Vì vậy mọi kết quả phép thử trong game mang nhãn [G].
// Số tính minh họa mang nhãn [T] và được tính bằng hàm (STOKES), không gõ tay.
// Câu mang nhãn [N] chỉ chép lại câu đã là [N] trên web, kèm khóa nguồn.
// Mọi chi tiết bối cảnh (mã mẫu, số ngày, lời khách) là bối cảnh giả định.

var WEB = 'https://vinh210a1-ship-it.github.io/nhu-tuong/';

// Vận tốc Stokes: v = 2 r² Δρ g / (9 η) (bài "Mất ổn định", mục kem hóa). Trả về mm/ngày.
function STOKES(dMicromet, deltaRho, etaMPas) {
	var r = (dMicromet * 1e-6) / 2;
	var v = (2 * r * r * deltaRho * 9.81) / (9 * etaMPas * 1e-3); // m/s
	return v * 86400 * 1000; // mm/ngày
}

var NGUYEN_NHAN = [
	{
		id: 'kem',
		ten: 'Kem hóa',
		tenDu: 'Kem hóa (giọt nổi theo Stokes)',
		vi: 'Giọt đủ lớn hoặc pha liên tục quá loãng nên giọt nổi lên.',
		bang: 'd₉₀ cao; chỉ số kem hóa tăng theo thời gian; kích thước giọt giữ nguyên sau khi lắc.',
		sua: 'Cho thêm lần qua máy đồng hóa áp suất cao để giảm cỡ giọt; tăng độ nhớt hoặc ngưỡng chảy của pha liên tục.',
		kiem: 'Chỉ số kem hóa giảm, d₉₀ giảm; theo dõi bằng ống đong hoặc Turbiscan.',
		bai: ['nhu-tuong/mat-on-dinh/', 'Mất ổn định: kem hóa'],
	},
	{
		id: 'keo',
		ten: 'Keo tụ',
		tenDu: 'Keo tụ, rồi kem hóa nhanh',
		vi: 'Giọt dính thành cụm lớn nên nổi nhanh hơn từng giọt riêng lẻ.',
		bang: 'Thấy cụm dưới kính hiển vi; kích thước đo bằng laser nhỏ hơn hình hiển vi; pha loãng bằng SDS thì kích thước trở về ban đầu.',
		sua: 'Chỉnh pH xa điểm đẳng điện của protein; tăng lực đẩy tĩnh điện hoặc lập thể giữa các giọt.',
		kiem: 'Kích thước không đổi khi có tác động; zeta hoặc độ nhớt đổi theo hướng mong muốn.',
		bai: ['nhu-tuong/mat-on-dinh/', 'Mất ổn định: keo tụ'],
	},
	{
		id: 'hop',
		ten: 'Hợp giọt',
		tenDu: 'Hợp giọt',
		vi: 'Màng bề mặt bị thủng, hai giọt nhập làm một. Không đảo ngược được bằng lắc.',
		bang: 'Phân bố kích thước dịch về giọt lớn, d₉₀ tăng và không phục hồi sau khi thêm SDS; có mắt dầu.',
		sua: 'Tăng lượng chất nhũ hóa; chọn màng nhớt–đàn hồi; giảm cắt mạnh và kiểm tra nhiệt khi xử lý, vận chuyển.',
		kiem: 'd₄₃ ổn định theo thời gian; thử ly tâm hoặc đông–rã đông.',
		bai: ['nhu-tuong/mat-on-dinh/', 'Mất ổn định: hợp giọt'],
	},
	{
		id: 'ost',
		ten: 'Ostwald ripening',
		tenDu: 'Ostwald ripening',
		vi: 'Dầu tan một ít trong nước khuếch tán từ giọt nhỏ sang giọt lớn.',
		bang: 'Đồ thị d₄₃³ theo thời gian là đường thẳng; pha dầu là hương liệu, tinh dầu hoặc TAG mạch ngắn.',
		sua: 'Trộn thêm dầu không tan trong nước (dầu bắp, MCT) vào pha dầu.',
		suaNguon: 'Với tinh dầu húng tây cần ≥ 60% dầu bắp hoặc ≥ 50% MCT (theo khối lượng) trong pha dầu',
		nguon: ['chang2012', 'Chang 2012'],
		kiem: 'Độ dốc của đường d³ theo thời gian giảm gần về 0.',
		bai: ['nhu-tuong/mat-on-dinh/', 'Mất ổn định: Ostwald ripening'],
	},
	{
		id: 'dao',
		ten: 'Đảo pha',
		tenDu: 'Đảo pha',
		vi: 'O/W chuyển thành W/O (hoặc ngược lại), thường khi thêm pha phân tán quá nhanh hoặc tỷ lệ pha phân tán quá cao.',
		bang: 'Độ dẫn điện tụt đột ngột trong lúc thêm pha.',
		sua: 'Thêm pha dầu chậm từng ít một; giảm tỷ lệ pha phân tán; xem lại chất nhũ hóa.',
		kiem: 'Đo độ dẫn điện liên tục trong lúc thêm pha.',
		bai: ['nhu-tuong/mat-on-dinh/', 'Mất ổn định: đảo pha'],
	},
	{
		id: 'oxy',
		ten: 'Oxy hóa lipid',
		tenDu: 'Oxy hóa lipid',
		vi: 'Chất béo bị oxy hóa tạo mùi ôi; ở nhũ tương, phản ứng xảy ra mạnh ở bề mặt giọt.',
		bang: 'PV, TBARS hoặc hexanal tăng; có ion kim loại; tiếp xúc ánh sáng.',
		sua: 'Thêm chất tạo phức kim loại (EDTA, citrate) và chất chống oxy hóa; giảm oxy, che sáng.',
		kiem: 'Thời gian cảm ứng kéo dài; PV và cảm quan tốt hơn đối chứng.',
		bai: ['chat-beo/oxy-hoa-lipid-chong-oxy-hoa-han-su-dung/', 'Chất béo: oxy hóa và hạn dùng'],
	},
];

// Mỗi phép thử: các "lớp kết quả" (mỗi lớp một câu chữ duy nhất, để chữ không lộ đáp án)
// và bảng nguyên nhân → lớp kết quả.
var PHEP_THU = [
	{
		id: 'lac',
		ten: 'Lắc nhẹ mẫu',
		doGi: 'Lớp tách (nếu có) có trộn đều trở lại không.',
		lop: {
			tron: ['Trộn lại đều', 'Lắc nhẹ vài lần, lớp trắng phía trên trộn đều trở lại; mẫu đồng nhất như mới.'],
			tach: ['Dầu vẫn tách', 'Lắc xong vẫn thấy đốm dầu bóng, lớp dầu trong nổi lên lại ngay; không trộn đều được.'],
			dong: ['Không có gì để trộn', 'Mẫu đồng nhất bằng mắt thường cả trước và sau khi lắc; không thấy lớp tách.'],
			dac: ['Vẫn đặc dẻo', 'Mẫu đặc dẻo, bóng nhờn; lắc không làm thay đổi gì.'],
		},
		theo: { kem: 'tron', keo: 'tron', hop: 'tach', ost: 'dong', dao: 'dac', oxy: 'dong' },
	},
	{
		id: 'laser',
		ten: 'Đo cỡ hạt bằng laser',
		doGi: 'So phân bố cỡ giọt hôm nay với ngày 0 (phải pha loãng mẫu trong nước để đo).',
		lop: {
			khongDoi: ['Gần như không đổi', 'd₃₂, d₄₃, d₉₀ hôm nay gần như trùng ngày 0. Lưu ý: pha loãng để đo có thể làm vỡ cụm giọt (bài Đo lường, mục 7).'],
			duoi: ['Đuôi giọt lớn dày lên', 'd₉₀ tăng rõ so với ngày 0 trong khi d₁₀ gần như giữ nguyên: chỉ phần giọt lớn dịch lên.'],
			deu: ['Cả phân bố dịch lên chậm', 'Giọt nhỏ ít dần, d₄₃ tăng chậm và đều qua từng lần đo; không thấy giọt khổng lồ.'],
			khongPhanTan: ['Không đo được', 'Nhỏ mẫu vào nước thì mẫu vón lại, không phân tán: pha liên tục của mẫu có lẽ không phải là nước.'],
		},
		theo: { kem: 'khongDoi', keo: 'khongDoi', hop: 'duoi', ost: 'deu', dao: 'khongPhanTan', oxy: 'khongDoi' },
	},
	{
		id: 'sds',
		ten: 'Thêm SDS rồi đo lại',
		doGi: 'SDS là chất hoạt động bề mặt mạnh, tách các giọt đang dính nhau. So cỡ giọt trước và sau SDS.',
		lop: {
			veNhuCu: ['Trở về như ngày 0', 'Trước SDS thấy "giọt" lớn; sau SDS kích thước trở về như ngày 0: cái lớn ấy là cụm giọt dính nhau.'],
			khongDoi: ['Không đổi gì', 'Kích thước trước và sau SDS như nhau và như ngày 0: không có cụm nào để tách.'],
			vanLon: ['Vẫn lớn hơn ngày 0', 'Sau SDS kích thước vẫn lớn hơn ngày 0: giọt đã to lên thật, không phải cụm.'],
			khongApDung: ['Không làm được', 'Mẫu không phân tán vào dung dịch SDS (pha nước), nên phép thử không cho kết quả.'],
		},
		theo: { kem: 'khongDoi', keo: 'veNhuCu', hop: 'vanLon', ost: 'vanLon', dao: 'khongApDung', oxy: 'khongDoi' },
	},
	{
		id: 'hienVi',
		ten: 'Soi kính hiển vi',
		doGi: 'Hình dạng và cách sắp xếp của giọt.',
		lop: {
			roi: ['Giọt rời nhau', 'Giọt tròn, rời nhau, không dính chùm. Chỉ nhìn qua kính thì khó nói giọt to hơn hay nhỏ hơn tuần trước.'],
			chum: ['Giọt dính thành chùm', 'Nhiều giọt dính nhau thành chùm như chùm nho; từng giọt vẫn tròn, còn nguyên.'],
			khongLo: ['Có vài giọt khổng lồ', 'Lẫn giữa giọt bình thường có vài giọt rất lớn, to gấp nhiều lần, có giọt méo như vừa nhập vào nhau.'],
			nuocTrongDau: ['Giọt nước trong nền dầu', 'Nhuộm màu pha dầu thì thấy nền liên tục là dầu, còn các giọt bên trong là nước.'],
		},
		theo: { kem: 'roi', keo: 'chum', hop: 'khongLo', ost: 'roi', dao: 'nuocTrongDau', oxy: 'roi' },
	},
	{
		id: 'd3',
		ten: 'Vẽ d₄₃³ theo thời gian',
		doGi: 'Đo cỡ giọt ngày 0, 3, 7, 14 rồi vẽ d₄₃ mũ 3 theo thời gian.',
		lop: {
			phang: ['Gần như nằm ngang', 'Các điểm gần như nằm ngang: cỡ giọt không lớn lên theo thời gian.'],
			thang: ['Đường thẳng đi lên', 'Các điểm nằm gần một đường thẳng đi lên đều: d₄₃³ tăng tuyến tính theo thời gian.'],
			vot: ['Đi lên, không thẳng', 'Các điểm đi lên nhưng không theo đường thẳng; có lần đo nhảy vọt khi xuất hiện giọt rất lớn.'],
			khongApDung: ['Không vẽ được', 'Mẫu không phân tán vào nước nên không có số đo cỡ giọt để vẽ.'],
		},
		theo: { kem: 'phang', keo: 'phang', hop: 'vot', ost: 'thang', dao: 'khongApDung', oxy: 'phang' },
	},
	{
		id: 'dan',
		ten: 'Đo độ dẫn điện',
		doGi: 'Pha liên tục là nước thì dẫn điện tốt; là dầu thì gần như không dẫn.',
		lop: {
			dan: ['Dẫn điện tốt', 'Độ dẫn điện như ngày 0: pha liên tục vẫn là nước (vẫn là O/W).'],
			khongDan: ['Gần như không dẫn', 'Độ dẫn điện gần như bằng 0: pha liên tục bây giờ là dầu.'],
		},
		theo: { kem: 'dan', keo: 'dan', hop: 'dan', ost: 'dan', dao: 'khongDan', oxy: 'dan' },
	},
	{
		id: 'pv',
		ten: 'Đo PV và hexanal',
		doGi: 'PV (chỉ số peroxide) đo sản phẩm oxy hóa đầu; hexanal là chất bay hơi gây mùi ôi.',
		lop: {
			tang: ['Tăng rõ', 'PV và hexanal tăng rõ so với ngày 0.'],
			khong: ['Không tăng', 'PV và hexanal gần như bằng ngày 0.'],
		},
		theo: { kem: 'khong', keo: 'khong', hop: 'khong', ost: 'khong', dao: 'khong', oxy: 'tang' },
	},
];

var NGAN_SACH = 4;

var GOI_Y_1 =
	'Ba câu hỏi theo thứ tự của bài Xử lý sự cố: (1) giọt có đổi kích thước không, hay chỉ di chuyển? ' +
	'(2) có phân tán lại được không? (3) quá trình có tuyến tính theo d³ không? ' +
	'Thêm hai câu: loại nhũ tương có đổi không, và có mùi ôi không?';

// Hồ sơ: mỗi hồ sơ một nguyên nhân thật (nn). taiLieu là HTML ngắn, dựng bằng hàm để số [T] được tính.
var HO_SO = [
	{
		id: 1,
		nn: 'kem',
		ten: 'Lớp trắng trên đỉnh chai',
		boiCanh: 'Mẫu EM-101: nhũ tương dầu trong nước, dầu hướng dương 10%, protein đậu Hà Lan 1%, pH 6,8. Chỉ khuấy bằng máy rotor-stator, chưa qua đồng hóa áp suất cao. Bảo quản 7 ngày ở 25 °C.',
		trieuChung: 'Phần trên chai trắng đục hơn, phần dưới loãng và nhạt hơn. Không có mùi lạ.',
		mangVe: 'Lớp trắng trên đỉnh chưa nói được nguyên nhân. Phải hỏi tiếp: lắc có trộn lại không, và giọt có dính thành cụm không.',
		onTap: {
			hoi: 'Lớp trắng nổi trên đỉnh, lắc thì trộn lại được. Phép thử nào cho biết đó là kem hóa thường hay keo tụ?',
			chon: ['Thêm SDS rồi đo lại cỡ giọt', 'Đo độ dẫn điện', 'Đo PV và hexanal'],
			giai: 'SDS tách cụm giọt: nếu kích thước trở về như ngày 0 thì đó là keo tụ; không đổi thì là kem hóa của giọt rời.',
		},
	},
	{
		id: 2,
		nn: 'keo',
		ten: 'Kem nổi nhanh bất thường',
		boiCanh: 'Mẫu EM-102: cùng công thức EM-101 nhưng đã qua đồng hóa áp suất cao; ngày 0 máy laser báo giọt cỡ khoảng 0,5 µm. Mẻ này hạ pH xuống 4,8 để thử vị chua.',
		trieuChung: 'Mới 1 ngày đã thấy lớp trắng rõ trên đỉnh chai, nhanh hơn hẳn mẻ cũ ở pH 6,8. Không có mùi lạ.',
		taiLieu: function (nhan) {
			var v = STOKES(0.5, 80, 1);
			return (
				'<li>Theo công thức Stokes, giọt 0,5 µm (chênh tỷ trọng dầu–nước 80 kg/m³, độ nhớt nước 1 mPa·s) chỉ nổi khoảng <b>' +
				v.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) +
				' mm/ngày</b>, chưa kể chuyển động Brown làm chậm thêm. ' + nhan('T') + '</li>' +
				'<li>Protein đậu: khoảng 70% globulin (pI ≈ 4,5) và 30% albumin (pI ≈ 6), pI tổng ≈ 4,9. ' +
				nhan('N', 'gumus2017', 'Gumus 2017') + '</li>'
			);
		},
		mangVe: 'Kem hóa nhanh hơn Stokes là dấu hiệu của cụm giọt. Gần điểm đẳng điện, protein mất điện tích nên giọt hết đẩy nhau và dính lại.',
		onTap: {
			hoi: 'Vì sao hạ pH xuống gần 4,9 làm nhũ tương protein đậu dễ keo tụ?',
			chon: ['Gần điểm đẳng điện, protein mất điện tích nên giọt hết đẩy nhau', 'pH thấp làm dầu tan vào nước', 'pH thấp làm giọt vỡ nhỏ hơn'],
			giai: 'Ở pH gần pI, điện tích thực của protein gần 0, lực đẩy tĩnh điện giữa các giọt yếu đi nên giọt dính thành cụm.',
		},
	},
	{
		id: 3,
		nn: 'hop',
		ten: 'Đốm dầu sau chuyến xe nóng',
		boiCanh: 'Mẫu EM-103: dầu hướng dương 10% nhưng chỉ 0,3% protein đậu (mẻ tiết kiệm), đã qua đồng hóa. Gửi cho khách bằng xe tải không lạnh trong 3 ngày.',
		trieuChung: 'Khách gửi ảnh: trên mặt có những đốm bóng và một lớp mỏng trong suốt. Không có mùi lạ.',
		mangVe: 'Lắc không trộn lại được nghĩa là giọt đã nhập vào nhau thật. Thiếu chất nhũ hóa và nhiệt là hai nghi phạm đầu.',
		onTap: {
			hoi: 'Thấy mắt dầu, lắc không trộn lại được. Cách sửa nào đúng chỗ?',
			chon: ['Tăng lượng chất nhũ hóa, giảm cắt mạnh và nhiệt', 'Hạ pH xuống gần điểm đẳng điện', 'Thêm EDTA'],
			giai: 'Hợp giọt là màng bề mặt không giữ nổi; cần đủ chất nhũ hóa phủ giọt và tránh tác động phá màng.',
		},
	},
	{
		id: 4,
		nn: 'ost',
		ten: 'Nhũ tương hương to dần',
		boiCanh: 'Mẫu EM-104: nhũ tương nano cho nước giải khát. Pha dầu là 100% tinh dầu húng tây (loại dầu tan được chút ít trong nước), chất nhũ hóa Tween. Bảo quản 25 °C.',
		trieuChung: 'Mắt thường vẫn đồng nhất, hơi đục hơn tuần đầu. Phòng QC báo: cỡ giọt tuần này cao hơn tuần trước.',
		mangVe: 'Giọt lớn dần đều theo d³ là dấu vân tay của Ostwald ripening, hay gặp khi pha dầu tan được chút ít trong nước.',
		onTap: {
			hoi: 'Dấu hiệu nào đặc trưng cho Ostwald ripening?',
			chon: ['d₄₃³ tăng tuyến tính theo thời gian', 'Độ dẫn điện tụt đột ngột', 'Giọt dính thành chùm'],
			giai: 'Ripening làm d₄₃³ tăng tuyến tính theo thời gian (bài Mất ổn định); hai dấu hiệu kia là của đảo pha và keo tụ.',
		},
	},
	{
		id: 5,
		nn: 'oxy',
		ten: 'Cảm quan viên nhăn mặt',
		boiCanh: 'Mẫu EM-105: cùng công thức EM-101, đã đồng hóa, đóng chai trong, để 30 ngày dưới đèn kệ trưng bày. Nước pha mẫu là nước máy chưa qua lọc.',
		trieuChung: 'Nhìn bằng mắt không khác ngày 0. Cảm quan viên ghi: "khác lạ, khó tả, không muốn nếm tiếp".',
		mangVe: 'Mẫu nhìn hoàn hảo vẫn có thể hỏng về hóa học. Ánh sáng và ion kim loại đẩy nhanh oxy hóa lipid.',
		onTap: {
			hoi: 'Mẫu nhìn không đổi nhưng mùi lạ. Nên đo gì trước?',
			chon: ['PV và hexanal', 'Độ dẫn điện', 'Kính hiển vi'],
			giai: 'Mùi lạ mà cấu trúc không đổi thì nghi oxy hóa trước; PV và hexanal đo trực tiếp sản phẩm oxy hóa.',
		},
	},
	{
		id: 6,
		nn: 'dao',
		ten: 'Mẻ sốt đặc dẻo bất thường',
		boiCanh: 'Mẻ sốt kiểu mayonnaise thử nghiệm, lượng dầu lớn. Thực tập sinh đổ phần dầu vào nhanh trong một lần thay vì rót từ từ.',
		trieuChung: 'Sốt đặc dẻo, bóng nhờn, nhờn tay hơn mẻ bình thường; không thấy lớp tách. Không có mùi lạ.',
		mangVe: 'Đổ pha phân tán vào quá nhanh có thể làm nhũ tương đổi loại. Độ dẫn điện cho câu trả lời nhanh nhất.',
		onTap: {
			hoi: 'Làm sao biết nhanh nhũ tương đã chuyển từ O/W sang W/O?',
			chon: ['Đo độ dẫn điện', 'Đo PV và hexanal', 'Vẽ d₄₃³ theo thời gian'],
			giai: 'O/W có pha liên tục là nước nên dẫn điện; W/O có pha liên tục là dầu nên gần như không dẫn.',
		},
	},
];

// Cho phép đọc bằng Node (phép kiểm) mà không cần trình duyệt.
if (typeof module !== 'undefined') {
	module.exports = { WEB: WEB, STOKES: STOKES, NGUYEN_NHAN: NGUYEN_NHAN, PHEP_THU: PHEP_THU, HO_SO: HO_SO, NGAN_SACH: NGAN_SACH, GOI_Y_1: GOI_Y_1 };
}
