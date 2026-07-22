/* ============================================================
   APP CORE - state, router hash, khung giao diện, toast, modal,
   Hỏi Bi, màn chuyển Chế độ học. Không fetch, không API.
   ============================================================ */

(function () {
  const App = {
    state: {
      phien: null,                 // { ten, vaiTro }
      beDangChon: "bong",
      data: null,                  // bản sao MOCK có thể sửa trong phiên
      hoiBiMo: false,
      hoiBiLuong: [],              // { ai: 'toi'|'bi', loi }
      hocMode: null,               // null | { buoc: 'chon'|'trao', beId }
    },
    routes: {},
    hanhDong: {},
    _donDep: [],
  };
  window.App = App;

  /* ---------- Tiện ích ---------- */
  App.esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  App.be = (id) => App.state.data.treEm.find((b) => b.id === id);
  App.robot = (id) => App.state.data.robots.find((r) => r.id === id);
  App.robotCuaBe = (beId) => App.state.data.robots.find((r) => r.beId === beId);
  App.phutGio = (p) => (p >= 60 ? `${Math.floor(p / 60)}g ${p % 60 ? (p % 60) + "p" : ""}`.trim() : `${p} phút`);
  App.mucTT = (diem) => App.state.data.mucThanhThao.find((m) => diem >= m.toiThieu);
  App.demChuaDoc = () => App.state.data.canhBao.filter((c) => !c.daDoc).length;
  App.coKhan = () => App.state.data.canhBao.some((c) => c.loai === "an-toan" && !c.daXuLy);

  App.avatar = (be, lop) =>
    `<span class="hinh-dai-dien ${lop || ""}" style="background:${be.mau}">${App.esc(be.biDanh[0])}</span>`;

  App.henGio = (fn, ms, lap) => {
    const id = lap ? setInterval(fn, ms) : setTimeout(fn, ms);
    App._donDep.push(() => (lap ? clearInterval(id) : clearTimeout(id)));
    return id;
  };

  App.dangKy = (id, cfg) => { App.routes[id] = cfg; };

  /* ---------- Toast ---------- */
  App.toast = (loi, loai) => {
    const khay = document.getElementById("toast-khay");
    const el = document.createElement("div");
    el.className = "toast" + (loai === "do" ? " toast-do" : "");
    el.setAttribute("role", "status");
    el.innerHTML = `${I(loai === "do" ? "canh-bao" : "kiem-tron", "", 18)}<span>${App.esc(loi)}</span>`;
    khay.appendChild(el);
    setTimeout(() => { el.classList.add("tat-dan"); setTimeout(() => el.remove(), 260); }, 2800);
  };

  /* ---------- Modal ---------- */
  let modalTruoc = null;
  App.moModal = ({ tieuDe, ruot, chan, onMount, rong }) => {
    modalTruoc = document.activeElement;
    const goc = document.getElementById("modal-goc");
    goc.innerHTML = `
      <div class="man-phu" data-action="modal-nen">
        <div class="hop-thoai" role="dialog" aria-modal="true" aria-label="${App.esc(tieuDe)}" ${rong ? `style="max-width:${rong}px"` : ""}>
          <header>
            <h2>${tieuDe}</h2>
            <button class="nut nut-am nut-tron nut-nho" data-action="dong-modal" aria-label="Đóng">${I("dong", "", 18)}</button>
          </header>
          <div class="ruot">${ruot}</div>
          ${chan ? `<div class="chan">${chan}</div>` : ""}
        </div>
      </div>`;
    const hop = goc.querySelector(".hop-thoai");
    (hop.querySelector("input,select,textarea,button:not([data-action='dong-modal'])") || hop).focus?.();
    if (onMount) onMount(hop);
  };
  App.dongModal = () => {
    document.getElementById("modal-goc").innerHTML = "";
    if (modalTruoc?.focus) modalTruoc.focus();
  };
  App.hoi = (tieuDe, moTa, nhanOk, khiOk, nguy) => {
    App._khiOk = khiOk;
    App.moModal({
      tieuDe,
      ruot: `<p style="color:var(--muc-2);font-size:14px">${moTa}</p>`,
      chan: `<button class="nut nut-vien" data-action="dong-modal">Thôi, để sau</button>
             <button class="nut ${nguy ? "nut-nguy" : "nut-chinh"}" data-action="modal-ok">${App.esc(nhanOk)}</button>`,
    });
  };

  /* ---------- Điều hướng ---------- */
  const MUC_NAV = [
    { id: "hom-nay", ten: "Hôm nay", icon: "nha" },
    { id: "canh-bao", ten: "Cảnh báo", icon: "chuong", demCanhBao: true },
    { id: "quan-sat", ten: "Quan sát", icon: "camera" },
    { id: "hoc-tap", ten: "Học tập", icon: "sach" },
    { id: "nhat-ky", ten: "Nhật ký", icon: "trai-tim" },
    { id: "kham-pha", ten: "Khám phá", icon: "la-ban" },
    { id: "nhiem-vu", ten: "Nhiệm vụ & Sao", icon: "sao" },
  ];
  const MUC_QUAN_LY = [
    { id: "gia-dinh", ten: "Gia đình & Quyền", icon: "gia-dinh" },
    { id: "robot", ten: "Robot", icon: "khien" },
    { id: "cai-dat", ten: "Cài đặt", icon: "cai-dat" },
    { id: "goi", ten: "Gói & Tài khoản", icon: "goi" },
  ];
  const NAV_DUOI = ["hom-nay", "quan-sat", "hoc-tap", "nhat-ky"];
  const ROUTE_AUTH = ["dang-nhap", "dang-ky", "quen-mat-khau"];

  App.go = (hash) => { location.hash = hash; };

  function docHash() {
    const h = (location.hash || "#/").replace(/^#\/?/, "");
    const [id, ...phan] = h.split("/");
    return { id: id || "", thamSo: phan.map(decodeURIComponent) };
  }

  /* ---------- Khung giao diện ---------- */
  function mucBenHtml(m, hienTai) {
    const dem = m.demCanhBao ? App.demChuaDoc() : 0;
    const khan = m.demCanhBao && App.coKhan();
    return `<a class="muc-ben ${hienTai === m.id ? "mo" : ""}" href="#/${m.id}">
      ${I(m.icon, "", 20)}<span>${m.ten}</span>
      ${dem ? `<span class="dem-moi ${khan ? "" : "diu"}">${dem}</span>` : ""}
    </a>`;
  }

  function khungHtml(routeId, ruotHtml) {
    const p = App.state.phien;
    const demCB = App.demChuaDoc();
    const khan = App.coKhan();
    return `
    <div class="vo">
      <aside class="thanh-ben">
        <div class="thuong-hieu">
          ${biFace({ mau: "var(--vang)", net: "#24313C", size: 42, nhay: true })}
          <div><b>Robot Bi</b><span class="phu">Góc phụ huynh</span></div>
        </div>
        <nav aria-label="Điều hướng chính">
          ${MUC_NAV.map((m) => mucBenHtml(m, routeId)).join("")}
          <div class="nhom-ben">Quản lý</div>
          ${MUC_QUAN_LY.map((m) => mucBenHtml(m, routeId)).join("")}
        </nav>
        <div class="day-ben"></div>
        <button class="muc-ben" data-action="mo-hoibi">${I("chat", "", 20)}<span>Hỏi Bi về con</span></button>
        <button class="nut-hoc" data-action="mo-hoc">
          ${biFace({ mau: "#24313C", net: "var(--vang)", size: 38 })}
          <span>Chế độ học cho bé<small>Một chạm là con vào học</small></span>
        </button>
        <div class="nguoi-ben">
          ${I("nguoi", "", 20)}
          <div><b>${App.esc(p.ten)}</b><span>${p.vaiTro === "chu" ? "Chủ gia đình" : "Phụ huynh"} · ${App.esc(App.state.data.giaDinh.ten)}</span></div>
          <button class="nut nut-am nut-tron nut-nho" data-action="dang-xuat" title="Đăng xuất" aria-label="Đăng xuất">${I("thoat", "", 17)}</button>
        </div>
      </aside>

      <div>
        <header class="dau-mobile">
          ${biFace({ mau: "var(--vang)", net: "#24313C", size: 32 })}
          <b>Robot Bi</b>
          <div style="margin-left:auto" class="hang">
            <a class="nut nut-am nut-tron" href="#/canh-bao" aria-label="Cảnh báo (${demCB} chưa đọc)" style="position:relative">
              ${I("chuong", "", 21)}
              ${demCB ? `<span class="dem-moi" style="position:absolute;top:4px;right:3px;min-width:17px;height:17px;font-size:10.5px;border-radius:999px;background:${khan ? "var(--do)" : "var(--vien-2)"};color:${khan ? "#fff" : "var(--muc)"};display:grid;place-items:center;font-weight:700">${demCB}</span>` : ""}
            </a>
            <button class="nut nut-am nut-tron" data-action="mo-them" aria-label="Menu thêm">${I("luoi", "", 21)}</button>
          </div>
        </header>
        <main class="noi-dung" id="man-hinh">${ruotHtml}</main>
      </div>

      <nav class="thanh-duoi" aria-label="Điều hướng dưới">
        ${NAV_DUOI.map((id) => {
          const m = MUC_NAV.find((x) => x.id === id);
          return `<a class="muc-duoi ${routeId === id ? "mo" : ""}" href="#/${id}">${I(m.icon, "", 22)}<span>${m.ten.split(" ")[0] === "Hôm" ? "Hôm nay" : m.ten.split(" & ")[0]}</span></a>`;
        }).join("")}
        <button class="muc-duoi" data-action="mo-them">${I("luoi", "", 22)}<span>Thêm</span></button>
      </nav>

      <button class="bong-hoibi" data-action="mo-hoibi" aria-label="Hỏi Bi về con">
        ${biFace({ mau: "#FFF6E8", net: "var(--chinh)", size: 34 })}
      </button>
    </div>`;
  }

  App.dauTrang = (tieuDe, phuDe, hanhDong) => `
    <div class="dau-trang">
      <div><h1>${tieuDe}</h1>${phuDe ? `<p class="phu-de">${phuDe}</p>` : ""}</div>
      ${hanhDong ? `<div class="hanh-dong">${hanhDong}</div>` : ""}
    </div>`;

  App.chonBe = (dangChon, coCaNha, actionTen) => {
    const ds = App.state.data.treEm;
    return `<div class="phan-doan" role="tablist" aria-label="Chọn bé">
      ${coCaNha ? `<button role="tab" aria-selected="${dangChon === "ca-nha"}" class="${dangChon === "ca-nha" ? "mo" : ""}" data-action="${actionTen}" data-be="ca-nha">Cả nhà</button>` : ""}
      ${ds.map((b) => `<button role="tab" aria-selected="${dangChon === b.id}" class="${dangChon === b.id ? "mo" : ""}" data-action="${actionTen}" data-be="${b.id}">${App.avatar(b, "nho")} ${b.biDanh}</button>`).join("")}
    </div>`;
  };

  /* ---------- Render chính ---------- */
  let viewTruoc = null;
  App.render = () => {
    const { id, thamSo } = docHash();
    const goc = document.getElementById("app");

    // dọn dẹp view cũ (kể cả modal còn treo khi đổi trang bằng nút Back)
    App._donDep.forEach((f) => f());
    App._donDep = [];
    document.getElementById("modal-goc").innerHTML = "";
    if (viewTruoc?.unmount) viewTruoc.unmount();

    // chưa đăng nhập -> về màn đăng nhập
    let routeId = id || (App.state.phien ? "hom-nay" : "dang-nhap");
    if (!App.state.phien && !ROUTE_AUTH.includes(routeId)) routeId = "dang-nhap";
    if (App.state.phien && ROUTE_AUTH.includes(routeId)) routeId = "hom-nay";
    const view = App.routes[routeId] || App.routes[App.state.phien ? "hom-nay" : "dang-nhap"];
    viewTruoc = view;

    if (ROUTE_AUTH.includes(routeId)) {
      goc.innerHTML = view.render(thamSo);
    } else {
      goc.innerHTML = khungHtml(routeId, view.render(thamSo));
    }
    window.scrollTo(0, 0);
    if (view.mount) view.mount(thamSo);
    veHoiBi();
    veHocMode();
  };

  /* ---------- Hỏi Bi ---------- */
  function veHoiBi() {
    const goc = document.getElementById("hoibi-goc");
    if (!App.state.hoiBiMo || !App.state.phien) { goc.innerHTML = ""; return; }
    const d = App.state.data;
    goc.innerHTML = `
      <aside class="tam-hoibi" role="dialog" aria-label="Hỏi Bi về con">
        <header>
          ${biFace({ mau: "var(--chinh)", size: 40, nhay: true })}
          <div style="flex:1"><b>Hỏi Bi về con</b><span>Bi trả lời dựa trên dữ liệu của ${App.esc(d.giaDinh.ten)}</span></div>
          <button class="nut nut-am nut-tron nut-nho" data-action="dong-hoibi" aria-label="Đóng Hỏi Bi">${I("dong", "", 18)}</button>
        </header>
        <div class="luong-chat" id="luong-chat">
          ${App.state.hoiBiLuong.map((t) =>
            t.ai === "go"
              ? `<div class="bong-chat cua-bi dang-go" aria-label="Bi đang soạn trả lời"><i></i><i></i><i></i></div>`
              : `<div class="bong-chat ${t.ai === "toi" ? "cua-toi" : "cua-bi"}">${App.esc(t.loi)}</div>`
          ).join("")}
        </div>
        <div class="goi-y-chat">
          ${d.hoiBi.goiY.map((g) => `<button data-action="goi-y-hoibi" data-cau="${App.esc(g)}">${App.esc(g)}</button>`).join("")}
        </div>
        <form class="nhap-chat" data-form="gui-hoibi">
          <label class="chi-doc-may" for="o-hoibi">Câu hỏi cho Bi</label>
          <input class="o-nhap" id="o-hoibi" placeholder="Hỏi Bi về các con..." autocomplete="off">
          <button class="nut nut-chinh nut-tron" type="submit" aria-label="Gửi">${I("gui", "", 19)}</button>
        </form>
      </aside>`;
    const luong = goc.querySelector("#luong-chat");
    luong.scrollTop = luong.scrollHeight;
  }
  App.veHoiBi = veHoiBi;

  function traLoiCuaBi(cau) {
    const c = cau.toLowerCase();
    const d = App.state.data;
    const ht = d.hocTap.bong;
    if (/hôm nay|hom nay|thế nào|the nao|học gì|hoc gi/.test(c))
      return `Hôm nay Bống học ${d.homNay.bong.phutHoc} phút, tập trung vào bảng nhân 7. ${d.homNay.bong.tinHieu} Tôm nghe trọn truyện Ba chú heo con và trả lời đúng 2 câu đố. Su chưa có hoạt động vì chưa ghép robot.`;
    if (/sai|ôn|on tap|yếu|yeu|khó|kho khan/.test(c))
      return `Tuần này Bống hay vấp nhất ở: ${ht.cauCanOn[0].cau} (sai ${ht.cauCanOn[0].soLan} lần) và chính tả s/x. Bi đã xếp cả hai vào lịch Ôn giãn cách ngày mai lúc 17:30. Bố có muốn giao thêm một đề 10 câu không? Vào Học tập rồi bấm "Giao ôn tập" nhé.`;
    if (/cảm xúc|cam xuc|vui|buồn|buon|tâm trạng|tam trang|khóc|khoc/.test(c))
      return `Bi chỉ ghi nhận tín hiệu quan sát được, không kết luận thay bố mẹ: hôm nay Bống cười 11 lần trong 20 phút học Toán, giọng sôi nổi. Tôm im lặng khá lâu khi nghe truyện, nhiều khả năng đang tập trung. Riêng 16:20 có tiếng khóc gần Bi Đậu, bố xem mục Cảnh báo giúp Bi nhé.`;
    if (/cuối tuần|cuoi tuan|hoạt động|hoat dong|chơi|choi gi/.test(c))
      return `Gợi ý cuối tuần từ kho đã duyệt: làm thí nghiệm núi lửa baking soda cùng Bống (video đang chờ bố duyệt), đọc tiếp 2 chương Dế Mèn, và trò đếm đồ vật quanh nhà cho Tôm. Bi có thể nhắc lịch sáng thứ Bảy.`;
    if (/ngủ|ngu|giờ giấc|gio giac/.test(c))
      return `Lịch hiện tại: Bống ngủ lúc 21:00, Tôm 20:30, Su 20:00. Ba ngày gần đây Bống đều vào giường đúng giờ. Bi sẽ chúc ngủ ngon rồi tự im lặng sau giờ đó.`;
    if (/robot|pin|bi sữa|bi sua|bi đậu|bi dau/.test(c))
      return `Bi Sữa đang ở phòng học, pin 82%, mạng tốt. Bi Đậu đang sạc ở dock phòng khách, pin 34%, camera tạm tắt khi sạc. Cả hai đều trong giờ hoạt động.`;
    return `Bi chưa chắc hiểu ý bố mẹ. Bố có thể hỏi về việc học, tín hiệu cảm xúc, nhiệm vụ của các con, hoặc chọn một gợi ý bên dưới nhé.`;
  }

  function guiHoiBi(cau) {
    if (!cau.trim()) return;
    App.state.hoiBiLuong.push({ ai: "toi", loi: cau.trim() });
    App.state.hoiBiLuong.push({ ai: "go" });
    veHoiBi();
    setTimeout(() => {
      App.state.hoiBiLuong = App.state.hoiBiLuong.filter((t) => t.ai !== "go");
      App.state.hoiBiLuong.push({ ai: "bi", loi: traLoiCuaBi(cau) });
      veHoiBi();
    }, 900);
  }

  /* ---------- Màn chuyển Chế độ học ---------- */
  function veHocMode() {
    const goc = document.getElementById("hoc-goc");
    const hm = App.state.hocMode;
    if (!hm) { goc.innerHTML = ""; return; }
    if (hm.buoc === "chon") {
      goc.innerHTML = `
      <div class="man-hoc" role="dialog" aria-label="Chuyển sang chế độ học">
        <div class="ruot-hoc">
          <div class="bi-lon">${biFace({ mau: "#24313C", net: "var(--vang)", size: 108 })}</div>
          <h1>Bé nào vào học nào?</h1>
          <p>Chọn một bé, Bi sẽ mở góc học tập dành riêng cho con.</p>
          <div class="chon-be">
            ${App.state.data.treEm.map((b) => `
              <button class="the-chon-be" data-action="chon-be-hoc" data-be="${b.id}">
                ${App.avatar(b, "to")}<span>${b.biDanh}</span><small>${b.tuoi} tuổi · ${App.esc(b.lop)}</small>
              </button>`).join("")}
          </div>
          <button class="nut nut-am" style="margin-top:26px" data-action="dong-hoc">${I("dong", "", 17)} Quay lại</button>
        </div>
      </div>`;
    } else {
      const b = App.be(hm.beId);
      goc.innerHTML = `
      <div class="man-hoc" role="dialog" aria-label="Trao máy cho bé">
        <div class="ruot-hoc">
          <div class="bi-lon">${biFace({ mau: "#24313C", net: "var(--vang)", size: 128 })}</div>
          <h1>Đưa máy cho ${App.esc(b.biDanh)} nhé!</h1>
          <p>Từ đây là thế giới của ${App.esc(b.biDanh)}: làm bài, chơi cùng Bi và nuôi thú ảo.
             Muốn quay về góc phụ huynh sẽ cần mật khẩu của bố mẹ.</p>
          <div class="the-lom" style="max-width:400px;margin:22px auto 0;text-align:left;background:rgba(255,251,240,.9)">
            <div class="hang">${I("thong-tin", "", 19)}
              <span style="font-size:13px;font-weight:600">Chế độ học đầy đủ sẽ được dựng ở giai đoạn sau. Đây là điểm bàn giao giữa hai chế độ.</span>
            </div>
          </div>
          <button class="nut nut-vien nut-to" style="margin-top:24px;background:rgba(255,251,240,.92)" data-action="dong-hoc">
            ${I("khoa", "", 18)} Quay về góc phụ huynh (demo, bản thật cần mật khẩu)
          </button>
        </div>
      </div>`;
    }
  }
  App.veHocMode = veHocMode;

  /* ---------- Menu Thêm (mobile) ---------- */
  function moMenuThem() {
    const muc = [...MUC_NAV.filter((m) => !NAV_DUOI.includes(m.id)), ...MUC_QUAN_LY];
    App.moModal({
      tieuDe: "Tất cả chức năng",
      ruot: `
        <div class="luoi-2" style="gap:10px">
          ${muc.map((m) => `<a class="the the-bam" style="padding:14px;display:flex;align-items:center;gap:11px;border-radius:16px" href="#/${m.id}" data-action="dong-modal-di">${I(m.icon, "", 20)}<b style="font-size:14px">${m.ten}</b>${m.demCanhBao && App.demChuaDoc() ? `<span class="dem-moi" style="margin-left:auto;background:var(--do);color:#fff;min-width:20px;height:20px;border-radius:999px;display:grid;place-items:center;font-size:11px;font-weight:700">${App.demChuaDoc()}</span>` : ""}</a>`).join("")}
        </div>
        <button class="nut-hoc" data-action="mo-hoc" style="margin-top:14px">
          ${biFace({ mau: "#24313C", net: "var(--vang)", size: 36 })}
          <span>Chế độ học cho bé<small>Một chạm là con vào học</small></span>
        </button>
        <div class="hang" style="margin-top:14px;gap:10px">
          <button class="nut nut-mem" style="flex:1" data-action="mo-hoibi">${I("chat", "", 18)} Hỏi Bi</button>
          <button class="nut nut-vien" style="flex:1" data-action="dang-xuat">${I("thoat", "", 18)} Đăng xuất</button>
        </div>`,
    });
  }

  /* ---------- Hành động chung ---------- */
  Object.assign(App.hanhDong, {
    "dong-modal": () => App.dongModal(),
    "dong-modal-di": () => App.dongModal(),
    "modal-nen": (el, e) => { if (e.target === el) App.dongModal(); },
    "modal-ok": () => { const f = App._khiOk; App.dongModal(); if (f) f(); },
    "mo-hoibi": () => {
      App.dongModal();
      App.state.hoiBiMo = true;
      if (!App.state.hoiBiLuong.length) App.state.hoiBiLuong.push({ ai: "bi", loi: App.state.data.hoiBi.chaoDau });
      veHoiBi();
      setTimeout(() => document.getElementById("o-hoibi")?.focus(), 80);
    },
    "dong-hoibi": () => { App.state.hoiBiMo = false; veHoiBi(); },
    "goi-y-hoibi": (el) => guiHoiBi(el.dataset.cau),
    "mo-hoc": () => { App.dongModal(); App.state.hocMode = { buoc: "chon" }; veHocMode(); },
    "chon-be-hoc": (el) => { App.state.hocMode = { buoc: "trao", beId: el.dataset.be }; veHocMode(); },
    "dong-hoc": () => { App.state.hocMode = null; veHocMode(); },
    "mo-them": moMenuThem,
    "dang-xuat": () => {
      sessionStorage.removeItem("bi_phien");
      App.state.phien = null;
      App.state.hoiBiMo = false;
      App.state.hoiBiLuong = [];
      App.dongModal();
      App.go("#/dang-nhap");
      App.toast("Đã đăng xuất. Hẹn gặp lại!");
    },
    "sao-chep": (el) => {
      const chu = el.dataset.text || "";
      const xong = () => App.toast("Đã sao chép: " + chu);
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(chu).then(xong, () => saoChepDuPhong(chu, xong));
      else saoChepDuPhong(chu, xong);
    },
  });

  function saoChepDuPhong(chu, xong) {
    const ta = document.createElement("textarea");
    ta.value = chu; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); xong(); } catch { App.toast("Không sao chép được, hãy chép tay: " + chu); }
    ta.remove();
  }

  /* ---------- Đăng nhập / phiên ---------- */
  App.vaoApp = (ten, vaiTro) => {
    App.state.phien = { ten, vaiTro: vaiTro || "chu" };
    sessionStorage.setItem("bi_phien", JSON.stringify(App.state.phien));
    App.go("#/hom-nay");
  };

  /* ---------- Khởi động ---------- */
  App.start = () => {
    App.state.data = structuredClone(window.MOCK);
    try { App.state.phien = JSON.parse(sessionStorage.getItem("bi_phien")) || null; } catch { App.state.phien = null; }

    document.addEventListener("click", (e) => {
      const el = e.target.closest("[data-action]");
      if (!el) return;
      const fn = App.hanhDong[el.dataset.action];
      if (fn) { if (el.tagName !== "A") e.preventDefault(); fn(el, e); }
    });
    document.addEventListener("submit", (e) => {
      const f = e.target.closest("[data-form]");
      if (!f) return;
      e.preventDefault();
      if (f.dataset.form === "gui-hoibi") {
        const o = f.querySelector("#o-hoibi");
        guiHoiBi(o.value); o.value = "";
      } else {
        const fn = App.hanhDong[f.dataset.form];
        if (fn) fn(f, e);
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (document.querySelector(".man-phu")) App.dongModal();
        else if (App.state.hoiBiMo) { App.state.hoiBiMo = false; veHoiBi(); }
      }
    });
    window.addEventListener("hashchange", App.render);
    App.render();
  };

  document.addEventListener("DOMContentLoaded", App.start);
})();
