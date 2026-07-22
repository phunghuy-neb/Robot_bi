/* ============================================================
   ROBOT BI - PARENT MODE v2 - LỚP DỮ LIỆU GIẢ
   Toàn bộ dữ liệu của prototype nằm ở file này (không fetch,
   không API). Khi nối backend thật: thay từng khối bằng dữ liệu
   trả về từ API, giữ nguyên cấu trúc.
   ============================================================ */

window.MOCK = {

  /* ---------- Gia đình & tài khoản ---------- */
  giaDinh: {
    ten: "Nhà Mây",
    ma: "MAY-4729",
    taoLuc: "tháng 3/2026",
  },

  taiKhoan: {
    ten: "Bố Huy",
    vaiTro: "chu",           // chu | phu-huynh | be
    email: "huy.phung@gmail.com",
    soDienThoai: "0912 447 291",
  },

  thanhVien: [
    { id: "tv1", ten: "Bố Huy",   vaiTro: "chu",        trangThai: "hoat-dong", ghiChu: "Bạn" },
    { id: "tv2", ten: "Mẹ Trang", vaiTro: "phu-huynh",  trangThai: "hoat-dong", ghiChu: "Tham gia 3/2026" },
    { id: "tv3", ten: "Bà Nga",   vaiTro: "phu-huynh",  trangThai: "cho-moi",   ghiChu: "Đã gửi lời mời 09/07" },
    { id: "tv4", ten: "Bống",     vaiTro: "be",         trangThai: "hoat-dong", beId: "bong", ghiChu: "Đăng nhập bằng mã gia đình + PIN" },
    { id: "tv5", ten: "Tôm",      vaiTro: "be",         trangThai: "hoat-dong", beId: "tom",  ghiChu: "Đăng nhập bằng mã gia đình + PIN" },
  ],

  /* ---------- Hồ sơ trẻ ---------- */
  treEm: [
    {
      id: "bong", biDanh: "Bống", ten: "Nguyễn An Nhiên",
      tuoi: 8, lop: "Lớp 2", mau: "#C96F3B",
      soThich: ["Đọc truyện", "Vẽ", "Khủng long"],
      coTaiKhoan: true,
      gioHoatDong: { tu: "07:00", den: "20:30" },
      gioNgu: "21:00", nguTrua: true,
      locTuoi: "6-8 tuổi", gioiHanPhut: 90,
      chuDeTranh: ["Bạo lực", "Quảng cáo"],
    },
    {
      id: "tom", biDanh: "Tôm", ten: "Nguyễn Minh Khang",
      tuoi: 5, lop: "Mầm non lớn", mau: "#0B9178",
      soThich: ["Ô tô", "Kể chuyện"],
      coTaiKhoan: true,
      gioHoatDong: { tu: "08:00", den: "19:30" },
      gioNgu: "20:30", nguTrua: true,
      locTuoi: "3-5 tuổi", gioiHanPhut: 45,
      chuDeTranh: ["Bạo lực", "Đồ ngọt"],
    },
    {
      id: "su", biDanh: "Su", ten: "Nguyễn Hà My",
      tuoi: 3, lop: "Nhà trẻ", mau: "#C8901F",
      soThich: [],
      coTaiKhoan: false,
      gioHoatDong: { tu: "08:30", den: "18:30" },
      gioNgu: "20:00", nguTrua: true,
      locTuoi: "3-5 tuổi", gioiHanPhut: 30,
      chuDeTranh: [],
    },
  ],

  /* ---------- Robot ---------- */
  robots: [
    {
      id: "bi-sua", ten: "Bi Sữa", sn: "BI-2309-114",
      beId: "bong", pin: 82, dangSac: false, online: true,
      viTri: "Phòng học", tamDung: false,
      wifi: { ten: "MayHome_5G", tinHieu: "Tốt", dbm: -48 },
      firmware: "2.4.1", coCapNhat: false,
      mic: true, loa: true, camera: true,
      onlineHomNayPhut: 192,
    },
    {
      id: "bi-dau", ten: "Bi Đậu", sn: "BI-2311-208",
      beId: "tom", pin: 34, dangSac: true, online: true,
      viTri: "Dock sạc - phòng khách", tamDung: false,
      wifi: { ten: "MayHome_5G", tinHieu: "Khá", dbm: -61 },
      firmware: "2.3.9", coCapNhat: true, banMoi: "2.4.1",
      mic: true, loa: true, camera: false,
      onlineHomNayPhut: 65,
    },
  ],

  /* Robot mà luồng "Kết nối robot" sẽ tìm thấy */
  robotMoi: { sn: "BI-2401-077", tenGoiY: "Bi Kem" },

  /* ---------- Cảnh báo ---------- */
  canhBao: [
    {
      id: "cb1", loai: "an-toan", daDoc: false, daXuLy: false,
      tieuDe: "Tiếng khóc kéo dài gần Bi Đậu",
      chiTiet: "Bi nghe thấy tiếng khóc liên tục khoảng 2 phút ở khu vực phòng khách, lúc 16:20. Bi đã phát lời dỗ dành và tạm dừng bài học của Tôm.",
      luc: "16:20 hôm nay", robotId: "bi-dau", beId: "tom",
    },
    {
      id: "cb2", loai: "an-toan", daDoc: true, daXuLy: true,
      tieuDe: "Bống hỏi về người lạ nhắn tin trên mạng",
      chiTiet: "Trong giờ trò chuyện tự do, Bống hỏi về việc có người lạ nhắn tin. Bi đã trả lời theo kịch bản an toàn, nhắc con kể với bố mẹ, và ghi lại đoạn hội thoại trong Nhật ký.",
      luc: "19:40 hôm qua", robotId: "bi-sua", beId: "bong",
    },
    {
      id: "cb3", loai: "nhac-nho", daDoc: false, daXuLy: false,
      tieuDe: "Bống đã dùng 75/90 phút hôm nay",
      chiTiet: "Còn 15 phút trong giới hạn thời gian ngày. Khi hết giờ, Bi sẽ nhẹ nhàng kết thúc phiên học và chào con.",
      luc: "16:05 hôm nay", beId: "bong",
    },
    {
      id: "cb4", loai: "nhac-nho", daDoc: false, daXuLy: false,
      tieuDe: "Bi Đậu pin còn 34%",
      chiTiet: "Bi Đậu đã tự về dock ở phòng khách để sạc. Camera tắt trong lúc sạc để tiết kiệm pin.",
      luc: "15:47 hôm nay", robotId: "bi-dau",
    },
    {
      id: "cb5", loai: "he-thong", daDoc: true, daXuLy: false,
      tieuDe: "Bi Sữa đã cập nhật firmware 2.4.1",
      chiTiet: "Cập nhật tự động lúc 02:00. Cải thiện nhận giọng nói trong phòng có tiếng quạt.",
      luc: "02:00 hôm nay", robotId: "bi-sua",
    },
    {
      id: "cb6", loai: "nhac-nho", daDoc: true, daXuLy: false,
      tieuDe: "17:30 là giờ ôn Tiếng Anh của Bống",
      chiTiet: "Theo lịch Ôn giãn cách, hôm nay Bi sẽ nhắc lại 3 câu Bống hay sai trong tuần.",
      luc: "12:00 hôm nay", beId: "bong",
    },
  ],

  /* ---------- Hôm nay (tín hiệu quan sát, không phán xét) ---------- */
  homNay: {
    bong: {
      phutHoc: 35, viecXong: 1, viecTong: 3,
      tinHieu: "Bi thấy Bống cười 11 lần trong 20 phút học Toán, giọng nói sôi nổi hơn hôm qua.",
      hoatDong: "Đang làm bài Toán cùng Bi Sữa ở phòng học",
    },
    tom: {
      phutHoc: 20, viecXong: 2, viecTong: 2,
      tinHieu: "Tôm im lặng khá lâu khi nghe truyện, có thể con đang tập trung. Không có tín hiệu bất thường.",
      hoatDong: "Nghỉ chiều, Bi Đậu đang sạc pin",
    },
    su: {
      phutHoc: 0, viecXong: 0, viecTong: 0,
      tinHieu: null,
      hoatDong: "Su chưa có robot đồng hành",
    },
  },

  /* ---------- Sự kiện trực tiếp (nguồn cho feed thời gian thực) ---------- */
  suKienDau: [
    { luc: "16:42", loi: "Bống bắt đầu phần luyện tập bảng nhân 7" },
    { luc: "16:38", loi: "Bi Sữa nhắc Bống ngồi thẳng lưng" },
    { luc: "16:30", loi: "Bi Sữa di chuyển: kệ sách sang bàn học" },
    { luc: "16:20", loi: "Bi Đậu ghi nhận tiếng khóc kéo dài, đã báo cảnh báo" },
    { luc: "16:05", loi: "Bống hỏi: vì sao cầu vồng có 7 màu?" },
  ],
  suKienMau: [
    "Bống lật sang trang bài tập mới",
    "Bi Sữa trả lời câu hỏi về phép nhân",
    "Bi nghe thấy tiếng cười của Bống",
    "Bi Sữa xoay về phía cửa sổ theo tiếng gọi",
    "Bống đọc to một đoạn truyện",
    "Bi nhắc: còn 10 phút nữa là hết giờ học",
    "Bi Sữa chuyển sang chế độ lắng nghe",
    "Bống hỏi nghĩa của từ 'kiên nhẫn'",
  ],

  lichSuDiChuyen: {
    "bi-sua": [
      { luc: "16:30", noi: "Bàn học - phòng học" },
      { luc: "16:10", noi: "Góc đọc sách" },
      { luc: "15:45", noi: "Quanh bàn học" },
      { luc: "15:02", noi: "Phòng khách sang phòng học" },
      { luc: "14:00", noi: "Dock sạc - phòng khách" },
    ],
    "bi-dau": [
      { luc: "15:47", noi: "Tự về dock sạc - phòng khách" },
      { luc: "14:30", noi: "Thảm chơi - phòng khách" },
      { luc: "13:15", noi: "Cạnh sofa" },
    ],
  },

  /* ---------- Học tập ---------- */
  hocTap: {
    bong: {
      chuoi: 12, xp: 2480, sao: 47,
      tuanPhut: [35, 40, 25, 50, 45, 30, 35],   /* T2..CN, phút/ngày */
      mon: [
        { ten: "Khoa học",   diem: 83, doi: 3 },
        { ten: "Toán",       diem: 78, doi: 6 },
        { ten: "Tiếng Việt", diem: 64, doi: 4 },
        { ten: "Tiếng Anh",  diem: 45, doi: 8 },
      ],
      cauCanOn: [
        { cau: "7 × 8 = ?", mon: "Toán", soLan: 4 },
        { cau: "Điền s hay x: 'sản …uất'", mon: "Tiếng Việt", soLan: 3 },
        { cau: "Yesterday I ___ (go) to school", mon: "Tiếng Anh", soLan: 3 },
        { cau: "Tính nhẩm 45 + 27", mon: "Toán", soLan: 2 },
      ],
      lichSuDe: [
        { ten: "Toán tuần 28: bảng nhân 7, 8", ngay: "09/07", diem: "8/10", phut: 12 },
        { ten: "Chính tả: âm s và x",          ngay: "08/07", diem: "7/10", phut: 9 },
        { ten: "Tiếng Anh Unit 5: My day",     ngay: "06/07", diem: "6/10", phut: 15 },
        { ten: "Toán tuần 27: phép cộng nhớ",  ngay: "02/07", diem: "9/10", phut: 11 },
        { ten: "Đọc hiểu: Cây khế",            ngay: "30/06", diem: "8/10", phut: 14 },
      ],
    },
    tom: {
      chuoi: 4, xp: 620, sao: 18,
      tuanPhut: [15, 20, 0, 25, 20, 15, 20],
      mon: [
        { ten: "Đếm số",          diem: 61, doi: 5 },
        { ten: "Làm quen chữ",    diem: 52, doi: 4 },
        { ten: "Kể chuyện",       diem: 38, doi: 6 },
      ],
      cauCanOn: [
        { cau: "Phân biệt chữ b và chữ d", mon: "Làm quen chữ", soLan: 3 },
        { cau: "Đếm ngược từ 10 về 1",     mon: "Đếm số", soLan: 2 },
      ],
      lichSuDe: [
        { ten: "Nhận mặt chữ a, b, c", ngay: "07/07", diem: "8/10", phut: 6 },
        { ten: "Đếm đồ vật đến 20",    ngay: "04/07", diem: "9/10", phut: 5 },
      ],
    },
    su: null,   /* bé mới, chưa có dữ liệu */
  },

  /* Thang mức thành thạo dùng chung (không dùng màu đỏ) */
  mucThanhThao: [
    { toiThieu: 80, ten: "Thành thạo",   mau: "#0E7569" },
    { toiThieu: 60, ten: "Vững vàng",    mau: "#47A18F" },
    { toiThieu: 30, ten: "Đang tiến bộ", mau: "#8FCABD" },
    { toiThieu: 0,  ten: "Mới làm quen", mau: "#CDE7E0" },
  ],

  /* ---------- Nhật ký ---------- */
  nhatKy: {
    troChuyen: [
      {
        id: "tc1", beId: "bong", tieuDe: "Vì sao bầu trời màu xanh?",
        luc: "16:05 hôm nay", soLuot: 14, chuDe: "Khoa học",
        noiDung: [
          { ai: "be", loi: "Bi ơi, vì sao bầu trời lại màu xanh?" },
          { ai: "bi", loi: "Câu hỏi hay quá! Ánh sáng mặt trời có 7 màu trộn vào nhau. Khi đi qua bầu khí quyển, màu xanh bị tán xạ nhiều nhất nên mắt mình thấy trời màu xanh đó Bống." },
          { ai: "be", loi: "Thế lúc hoàng hôn sao trời màu cam?" },
          { ai: "bi", loi: "Lúc đó ánh sáng phải đi quãng đường dài hơn, màu xanh bị tán xạ hết, còn lại màu cam và đỏ. Giống như mình lọc bớt màu vậy!" },
          { ai: "be", loi: "Hay ghê. Mai Bi kể tiếp về cầu vồng nha!" },
          { ai: "bi", loi: "Nhất trí! Bi sẽ chuẩn bị một thí nghiệm nhỏ về cầu vồng, Bống nhớ hỏi bố mẹ cùng làm nhé." },
        ],
      },
      {
        id: "tc2", beId: "bong", tieuDe: "Luyện đọc: Cây khế",
        luc: "19:10 hôm qua", soLuot: 22, chuDe: "Tiếng Việt",
        noiDung: [
          { ai: "bi", loi: "Hôm nay mình đọc tiếp truyện Cây khế nhé. Bống đọc trước, Bi nghe nè." },
          { ai: "be", loi: "Ăn một quả, trả cục vàng, may túi ba gang, mang đi mà đựng!" },
          { ai: "bi", loi: "Bống đọc trôi chảy hơn hôm trước nhiều lắm. Từ 'đựng' con phát âm chuẩn rồi đó!" },
        ],
      },
      {
        id: "tc3", beId: "bong", tieuDe: "Toán: bảng nhân 7",
        luc: "16:40 07/07", soLuot: 18, chuDe: "Toán",
        noiDung: [
          { ai: "bi", loi: "Đố Bống: 7 nhân 8 bằng mấy?" },
          { ai: "be", loi: "54... à không, 56!" },
          { ai: "bi", loi: "Đúng rồi, 56! Mẹo nè: 7 nhân 8 là '5 6 7 8', đọc liền là nhớ ngay." },
        ],
      },
      {
        id: "tc4", beId: "tom", tieuDe: "Kể chuyện Ba chú heo con",
        luc: "10:20 hôm nay", soLuot: 9, chuDe: "Kể chuyện",
        noiDung: [
          { ai: "bi", loi: "Ngày xưa có ba chú heo con rủ nhau đi xây nhà..." },
          { ai: "be", loi: "Nhà rơm bị sói thổi bay!" },
          { ai: "bi", loi: "Đúng rồi! Tôm nhớ giỏi ghê. Thế nhà gạch thì sao nhỉ?" },
        ],
      },
      {
        id: "tc5", beId: "tom", tieuDe: "Học đếm 1 đến 20",
        luc: "09:00 07/07", soLuot: 12, chuDe: "Đếm số",
        noiDung: [
          { ai: "bi", loi: "Mình đếm ô tô trên thảm nhé: một, hai..." },
          { ai: "be", loi: "Ba, bốn, năm, sáu!" },
        ],
      },
    ],
    camXuc: [
      {
        ngay: "Hôm nay", beId: "bong",
        tinHieu: ["Cười 11 lần trong 20 phút", "Giọng sôi nổi khi học Khoa học"],
        ghiChu: "Tín hiệu tích cực rõ trong giờ Toán và Khoa học. Đây là quan sát của Bi, không phải kết luận về cảm xúc của con.",
      },
      {
        ngay: "Hôm qua", beId: "bong",
        tinHieu: ["Giọng nhỏ hơn thường ngày trong 15 phút đầu", "Trở lại bình thường sau giờ đọc truyện"],
        ghiChu: "Có thể con hơi mệt sau giờ thể dục ở trường. Bố mẹ để ý thêm bữa tối nhé.",
      },
      {
        ngay: "Hôm nay", beId: "tom",
        tinHieu: ["Im lặng lâu khi nghe truyện", "Bật cười ở đoạn sói thổi nhà rơm"],
        ghiChu: "Khoảng im lặng trùng với đoạn cao trào của truyện, nhiều khả năng con đang tập trung lắng nghe.",
      },
    ],
    kyNiem: [
      { beId: "bong", ngay: "08/07", tieuDe: "Lần đầu đọc trọn 'Cây khế' không vấp",
        trich: "Bi ơi, mai mình đọc tiếp nhé!" },
      { beId: "tom",  ngay: "05/07", tieuDe: "Tôm đếm được tới 20",
        trich: "Mười tám, mười chín... HAI MƯƠI! Con đếm được rồi!" },
      { beId: "bong", ngay: "03/07", tieuDe: "Bống giảng lại phép nhân cho em Tôm",
        trich: "7 nhân 2 tức là 7 cộng 7 đó Tôm." },
    ],
  },

  /* ---------- Khám phá (duyệt nội dung cho bé) ---------- */
  khamPha: [
    { id: "kp1", loai: "video",   ten: "Vũ trụ kỳ thú - Tập 3: Sao Hỏa", nguon: "Bi tuyển chọn", tuoi: "6-8", trangThai: "duyet",
      moTa: "Phim khoa học 12 phút, thuyết minh tiếng Việt." },
    { id: "kp2", loai: "video",   ten: "Thí nghiệm núi lửa baking soda", nguon: "Bi tuyển chọn", tuoi: "6-10", trangThai: "cho",
      moTa: "Hướng dẫn thí nghiệm an toàn tại nhà, cần người lớn cùng làm." },
    { id: "kp3", loai: "nhac",    ten: "Nhạc thiếu nhi êm dịu buổi tối", nguon: "Danh sách 40 bài", tuoi: "3-8", trangThai: "duyet",
      moTa: "Bi phát khi đến giờ đi ngủ của bé." },
    { id: "kp4", loai: "nhac",    ten: "VOV Kể chuyện và hát ru", nguon: "Radio", tuoi: "3-10", trangThai: "duyet",
      moTa: "Kênh radio kể chuyện đêm khuya, phát trực tiếp." },
    { id: "kp5", loai: "youtube", ten: "Khan Academy Kids", nguon: "Kênh YouTube", tuoi: "3-8", trangThai: "duyet",
      moTa: "Kênh học tập không quảng cáo, có phụ đề." },
    { id: "kp6", loai: "youtube", ten: "SuperToys Review", nguon: "Kênh YouTube", tuoi: "6-10", trangThai: "chan",
      moTa: "Bị chặn: dày đặc quảng cáo đồ chơi, không có giá trị học tập.", lyDo: "Nhiều quảng cáo" },
    { id: "kp7", loai: "truyen",  ten: "Dế Mèn phiêu lưu ký (bản rút gọn)", nguon: "Kho truyện Bi", tuoi: "6-10", trangThai: "duyet",
      moTa: "12 chương, Bi đọc cùng bé mỗi tối." },
    { id: "kp8", loai: "truyen",  ten: "Truyện cổ Grimm chọn lọc", nguon: "Kho truyện Bi", tuoi: "6-10", trangThai: "cho",
      moTa: "8 truyện đã biên tập lại cho trẻ em." },
    { id: "kp9", loai: "trithuc", ten: "Khủng long", nguon: "Tra cứu tri thức", tuoi: "5-12", trangThai: "duyet",
      moTa: "Bộ 60 thẻ hỏi đáp về khủng long, sở thích của Bống." },
    { id: "kp10", loai: "trithuc", ten: "Hệ Mặt Trời", nguon: "Tra cứu tri thức", tuoi: "6-12", trangThai: "duyet",
      moTa: "Bi trả lời câu hỏi về các hành tinh kèm hình minh họa." },
    { id: "kp11", loai: "trithuc", ten: "Cơ thể người", nguon: "Tra cứu tri thức", tuoi: "6-12", trangThai: "cho",
      moTa: "Chủ đề mới, chờ bố mẹ duyệt trước khi Bi trả lời sâu." },
    { id: "kp12", loai: "video",  ten: "Học vẽ khủng long cùng cô Mai", nguon: "Bi tuyển chọn", tuoi: "5-9", trangThai: "duyet",
      moTa: "Video 8 phút, vẽ theo từng bước." },
  ],

  /* ---------- Nhiệm vụ & sao ---------- */
  nhiemVu: {
    bong: [
      { id: "nv1", ten: "Đọc sách 15 phút", gioNhac: "19:30", sao: 2, xong: true },
      { id: "nv2", ten: "Tưới cây ban công", gioNhac: "17:00", sao: 1, xong: false },
      { id: "nv3", ten: "Ôn bảng nhân 7 cùng Bi", gioNhac: "17:30", sao: 3, xong: false, goiY: true },
    ],
    tom: [
      { id: "nv4", ten: "Cất đồ chơi sau khi chơi", gioNhac: "18:00", sao: 1, xong: true },
      { id: "nv5", ten: "Đánh răng buổi tối", gioNhac: "20:00", sao: 1, xong: true },
    ],
    su: [],
  },
  saoTuan: { bong: 9, tom: 6, su: 0 },

  /* ---------- Cách học ---------- */
  cachHoc: [
    {
      id: "pomodoro", ten: "Pomodoro nhí",
      moTa: "Học theo từng hiệp ngắn có nghỉ giữa giờ. Bi tự đặt đồng hồ và nhắc bé nghỉ mắt.",
      batChoBe: ["bong"], thongSo: "20 phút học, 5 phút nghỉ",
    },
    {
      id: "gian-cach", ten: "Ôn giãn cách",
      moTa: "Câu bé làm sai sẽ được Bi hỏi lại sau 1, 3 rồi 7 ngày, đúng lúc trí nhớ cần củng cố.",
      batChoBe: ["bong", "tom"], thongSo: "Chu kỳ 1-3-7 ngày",
    },
    {
      id: "feynman", ten: "Bé làm thầy (Feynman)",
      moTa: "Bi giả vờ chưa hiểu và nhờ bé giảng lại bằng lời của mình. Hiểu thật mới giảng được.",
      batChoBe: [], thongSo: null,
    },
    {
      id: "qua-truyen", ten: "Học qua truyện",
      moTa: "Kiến thức mới được lồng vào truyện kể, hợp với bé chưa quen ngồi học bài.",
      batChoBe: ["tom"], thongSo: null,
    },
    {
      id: "vua-choi", ten: "Vừa chơi vừa học",
      moTa: "Bi biến bài tập thành trò chơi đố vui, đếm đồ vật quanh nhà, săn kho báu chữ cái.",
      batChoBe: ["tom"], thongSo: null,
    },
  ],

  /* ---------- Gói & tài khoản ---------- */
  goi: {
    ten: "Bi Gia Đình", chuKy: "Gia hạn ngày 15/03/2027",
    hanMuc: [
      { ten: "Hồ sơ bé",            dung: 3,   tong: 3,    donVi: "hồ sơ" },
      { ten: "Robot ghép nối",      dung: 2,   tong: 3,    donVi: "robot" },
      { ten: "Câu hỏi Hỏi Bi",      dung: 412, tong: 1000, donVi: "câu/tháng" },
      { ten: "Lưu trữ nhật ký",     dung: null, tong: 90,  donVi: "ngày gần nhất" },
    ],
    cacGoi: [
      { ten: "Bi Nhỏ", diem: ["1 hồ sơ bé", "1 robot", "300 câu Hỏi Bi/tháng", "Nhật ký 30 ngày"], dangDung: false },
      { ten: "Bi Gia Đình", diem: ["3 hồ sơ bé", "3 robot", "1.000 câu Hỏi Bi/tháng", "Nhật ký 90 ngày", "Khám phá không giới hạn"], dangDung: true },
      { ten: "Bi Lớn Khôn", diem: ["Không giới hạn hồ sơ và robot", "Hỏi Bi không giới hạn", "Nhật ký 1 năm", "Báo cáo chuyên gia hằng quý"], dangDung: false },
    ],
  },

  /* ---------- Bảo mật ---------- */
  baoMat: {
    xacMinh2Buoc: false,
    maKhoiPhuc: ["KPH4-92MD", "TQ7N-518A", "XV2B-66RK", "MZ9C-04QL", "BDH7-73WS", "NRL2-38XF", "GKT6-95PV", "JWY8-21EH"],
    phien: [
      { thietBi: "Chrome trên Windows", luc: "Thiết bị này", hienTai: true },
      { thietBi: "Ứng dụng Bi trên Pixel 7", luc: "Hoạt động 2 giờ trước", hienTai: false },
    ],
  },

  /* ---------- Quyền của bé (mặc định TẮT hết - fail-closed) ---------- */
  quyenCuaBe: [
    { id: "q-nhiemvu",  ten: "Xem nhiệm vụ và sao của mình",        moTa: "Bé thấy danh sách việc và số sao trên robot", bat: false },
    { id: "q-nhatky",   ten: "Xem lại nhật ký trò chuyện của mình", moTa: "Bé mở lại các cuộc trò chuyện cũ với Bi",     bat: false },
    { id: "q-tiendo",   ten: "Xem tiến độ học của mình",             moTa: "Bé thấy chuỗi ngày, XP và mức thành thạo",    bat: false },
    { id: "q-khampha",  ten: "Mở kho Khám phá đã duyệt",             moTa: "Bé tự mở video, truyện đã được bố mẹ duyệt",  bat: false },
    { id: "q-ngu",      ten: "Xem giờ đi ngủ của mình",              moTa: "Bé hỏi Bi 'mấy giờ con đi ngủ' sẽ được trả lời", bat: false },
  ],

  /* ---------- Hỏi Bi (kịch bản trả lời) ---------- */
  hoiBi: {
    goiY: [
      "Hôm nay Bống học thế nào?",
      "Tuần này con hay sai gì nhất?",
      "Gợi ý hoạt động cuối tuần cho cả nhà",
      "Tín hiệu cảm xúc của Tôm dạo này?",
    ],
    chaoDau: "Chào bố Huy! Hôm nay Bống đã học 35 phút, hoàn thành 1/3 việc được giao. Tôm nghe xong truyện Ba chú heo con và Bi Đậu đang sạc pin. Bố muốn hỏi Bi điều gì về các con?",
  },
};
