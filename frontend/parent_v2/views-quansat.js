/* ============================================================
   MÀN QUAN SÁT TRỰC TIẾP - tông đêm (baby monitor)
   Camera minh họa, giữ-để-nói, điều khiển robot, sự kiện
   thời gian thực, thời gian online, lịch sử di chuyển, thiết bị.
   ============================================================ */

(function () {
  const qs = { robotId: "bi-sua", dangTai: true, loaBat: true, viTri: { x: 62, y: 38 }, giay: 0, suKien: [] };

  function gioHienTai() {
    return new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  }

  /* Cảnh phòng học ban đêm - minh họa nét mảnh */
  function canhPhong() {
    return `
    <svg class="canh-phong" viewBox="0 0 640 400" role="img" aria-label="Hình ảnh trực tiếp từ camera: bé đang ngồi học ở bàn, robot Bi bên cạnh">
      <defs>
        <radialGradient id="quang-den" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#F2B33D" stop-opacity=".16"/>
          <stop offset="100%" stop-color="#F2B33D" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="640" height="400" fill="#0C1820"/>
      <ellipse cx="430" cy="180" rx="260" ry="180" fill="url(#quang-den)"/>
      <g stroke="#3D5A6C" stroke-width="2.4" fill="none" stroke-linecap="round">
        <line x1="20" y1="316" x2="620" y2="316"/>
        <rect x="52" y="48" width="150" height="118" rx="6"/>
        <line x1="127" y1="48" x2="127" y2="166"/>
        <line x1="52" y1="107" x2="202" y2="107"/>
        <circle cx="96" cy="80" r="13" stroke="#5B7C8F"/>
        <path d="M226 316V210c0-6 4-10 10-10h20v116" />
        <rect x="236" y="222" width="16" height="26" rx="2"/>
        <rect x="236" y="256" width="16" height="26" rx="2"/>
        <path d="M380 316v-84h170v84M380 244h170"/>
        <path d="M470 200c0-22 34-22 34 0v10"/>
      </g>
      <g class="qs-be">
        <circle cx="450" cy="196" r="24" fill="none" stroke="#7FA1B3" stroke-width="2.6"/>
        <path d="M414 244c8-18 24-26 36-26s28 8 36 26" fill="none" stroke="#7FA1B3" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M436 190c4-6 10-9 14-9M452 182c3-2 7-3 10-2" stroke="#7FA1B3" stroke-width="2" fill="none" stroke-linecap="round"/>
      </g>
      <g stroke="#3D5A6C" stroke-width="2.4" fill="none" stroke-linecap="round">
        <path d="M545 244v-40M545 204c0-14 18-16 24-6" />
        <ellipse cx="576" cy="196" rx="14" ry="8" fill="#F2B33D" opacity=".7" stroke="none"/>
      </g>
      <g class="qs-bi">
        <line x1="316" y1="238" x2="316" y2="248" stroke="#4CC3AF" stroke-width="3" stroke-linecap="round"/>
        <circle cx="316" cy="234" r="4" fill="#4CC3AF"/>
        <rect x="290" y="248" width="52" height="46" rx="16" fill="#123240" stroke="#4CC3AF" stroke-width="2.6"/>
        <circle cx="306" cy="268" r="4.6" fill="#4CC3AF"/>
        <circle cx="326" cy="268" r="4.6" fill="#4CC3AF"/>
        <path d="M306 280c3 3.4 6.6 5 10 5s7-1.6 10-5" stroke="#4CC3AF" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <line x1="290" y1="298" x2="342" y2="298" stroke="#3D5A6C" stroke-width="2.4" stroke-linecap="round"/>
      </g>
      <style>
        .qs-be { animation: qs-tho 4.2s ease-in-out infinite; transform-origin: 450px 230px; }
        .qs-bi { animation: qs-lac 5s ease-in-out infinite; transform-origin: 316px 294px; }
        @keyframes qs-tho { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
        @keyframes qs-lac { 0%,100% { transform: rotate(0deg); } 30% { transform: rotate(-2deg); } 65% { transform: rotate(2deg); } }
        @media (prefers-reduced-motion: reduce) { .qs-be, .qs-bi { animation: none; } }
      </style>
    </svg>`;
  }

  function khungCamera(rb) {
    if (!rb.camera) {
      return `<div class="khung-camera" style="display:grid;place-items:center">
        <div style="text-align:center;padding:20px">
          ${biFace({ mau: "#1B303C", net: "#4CC3AF", size: 84, bieuCam: "ngu" })}
          <p style="margin-top:14px;font-weight:700">${App.esc(rb.ten)} đang sạc ở dock</p>
          <p class="mo-nhat" style="font-size:13px;margin-top:4px">Camera tạm tắt để tiết kiệm pin. Micro vẫn lắng nghe an toàn.</p>
          <button class="nut nut-dem nut-nho" style="margin-top:14px" data-action="qs-danh-thuc">${I("sac", "", 15)} Đánh thức ${App.esc(rb.ten)}</button>
        </div>
      </div>`;
    }
    if (qs.dangTai) {
      return `<div class="khung-camera" aria-busy="true" style="display:grid;place-items:center">
        <div class="xuong" style="position:absolute;inset:0;border-radius:0;opacity:.14"></div>
        <div style="text-align:center">
          ${biFace({ mau: "#1B303C", net: "#4CC3AF", size: 64, bieuCam: "cham" })}
          <p class="mo-nhat" style="font-size:13px;margin-top:10px">Đang kết nối với ${App.esc(rb.ten)}...</p>
        </div>
      </div>`;
    }
    const be = App.be(rb.beId);
    return `<div class="khung-camera">
      ${canhPhong()}
      <div class="phu-camera">
        <div class="hang-gian">
          <span class="truc-tiep"><span class="diem-song nhap-nhay"></span> TRỰC TIẾP</span>
          <span class="vien-thong-tin">${gioHienTai()} · ${App.esc(rb.viTri)}</span>
        </div>
        <div class="thong-tin-day">
          <span class="vien-thong-tin">${I("pin", "", 15)} ${rb.pin}%</span>
          <span class="vien-thong-tin">${I("wifi", "", 15)} ${App.esc(rb.wifi.tinHieu)}</span>
          <span class="vien-thong-tin">${App.avatar(be, "nho")} ${App.esc(be.biDanh)} đang trong khung hình</span>
        </div>
      </div>
    </div>`;
  }

  function veLai() {
    const view = App.routes["quan-sat"];
    const man = document.getElementById("man-hinh");
    if (man && location.hash.includes("quan-sat")) { man.innerHTML = view.render(); view.sauVe(); }
  }

  App.dangKy("quan-sat", {
    render: () => {
      const d = App.state.data;
      const rb = App.robot(qs.robotId);
      const be = App.be(rb.beId);
      const lichSu = d.lichSuDiChuyen[rb.id] || [];
      const phut = Math.floor((rb.onlineHomNayPhut * 60 + qs.giay) / 60);
      const giay = (rb.onlineHomNayPhut * 60 + qs.giay) % 60;

      return `
      ${App.dauTrang("Quan sát trực tiếp", "Nhìn thấy con qua mắt của Bi, nói chuyện và điều khiển robot từ xa.")}

      <div class="phan-doan" style="margin-bottom:16px" role="tablist" aria-label="Chọn robot">
        ${d.robots.map((r) => `
          <button role="tab" aria-selected="${qs.robotId === r.id}" class="${qs.robotId === r.id ? "mo" : ""}" data-action="qs-robot" data-id="${r.id}">
            <span class="diem-song ${r.online ? "" : "tat"}" style="${r.dangSac ? "background:var(--canh-bao)" : ""}"></span>
            ${App.esc(r.ten)} · ${App.esc(App.be(r.beId).biDanh)}
          </button>`).join("")}
      </div>

      <div class="phong-dem">
        <div class="luoi-2" style="grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:18px">
          <div class="cum" style="gap:14px">
            <div id="vung-camera">${khungCamera(rb)}</div>
            <div class="hang" style="gap:10px;flex-wrap:wrap">
              <button class="nut nut-dem nut-noi-chuyen" id="nut-noi" aria-label="Giữ nút để nói chuyện với bé qua Bi">
                ${I("mic", "", 18)} Giữ để nói với ${App.esc(be.biDanh)}
              </button>
              <button class="nut nut-dem nut-tron" data-action="qs-chup" title="Chụp ảnh khoảnh khắc" aria-label="Chụp ảnh">${I("anh", "", 19)}</button>
              <button class="nut nut-dem nut-tron" data-action="qs-loa" title="${qs.loaBat ? "Tắt nghe âm thanh" : "Bật nghe âm thanh"}" aria-label="${qs.loaBat ? "Tắt nghe âm thanh" : "Bật nghe âm thanh"}">${I(qs.loaBat ? "loa" : "loa-tat", "", 19)}</button>
              <span style="flex:1"></span>
              <span class="mo-nhat" style="font-size:12.5px">${I("dong-ho", "", 14)} Online hôm nay: <b class="bang-so" id="tg-online" style="color:var(--kem-dem)">${phut}p ${String(giay).padStart(2, "0")}s</b></span>
            </div>

            <div class="the-dem">
              <div class="tieu-de-khoi" style="margin-bottom:8px"><h2 style="font-size:15px">Sự kiện trực tiếp</h2><span class="mo-nhat" style="font-size:12px;margin-left:auto">tự cập nhật</span></div>
              <div class="dong-su-kien" id="dong-su-kien">
                ${qs.suKien.map((s) => `<div class="su-kien"><span class="gio">${s.luc}</span><span>${App.esc(s.loi)}</span></div>`).join("")}
              </div>
            </div>
          </div>

          <div class="cum" style="gap:14px">
            <div class="the-dem">
              <h2 style="font-size:15px;margin-bottom:11px">Điều khiển ${App.esc(rb.ten)}</h2>
              <div class="ban-dieu-khien">
                <span></span><button class="nut nut-dem" data-action="qs-di" data-huong="len" aria-label="Tiến lên">${I("len", "", 20)}</button><span></span>
                <button class="nut nut-dem" data-action="qs-di" data-huong="trai" aria-label="Sang trái">${I("trai", "", 20)}</button>
                <button class="nut nut-dem" data-action="qs-dung-yen" aria-label="Đứng yên" style="background:var(--dem)">${I("tam-dung", "", 18)}</button>
                <button class="nut nut-dem" data-action="qs-di" data-huong="phai" aria-label="Sang phải">${I("phai", "", 20)}</button>
                <span></span><button class="nut nut-dem" data-action="qs-di" data-huong="xuong" aria-label="Lùi lại">${I("xuong", "", 20)}</button><span></span>
              </div>
              <div class="so-do-phong" style="margin-top:12px" aria-label="Sơ đồ vị trí robot trong phòng">
                <span class="nhan-phong" style="top:8px;left:10px">PHÒNG HỌC</span>
                <span class="nhan-phong" style="bottom:8px;right:10px">DOCK SẠC</span>
                <span style="position:absolute;bottom:14px;right:34px;color:var(--dem-vien)">${I("sac", "", 16)}</span>
                <span class="diem-robot" style="left:${qs.viTri.x}%;top:${qs.viTri.y}%">${biFace({ mau: "#4CC3AF", net: "#0C1820", size: 26 })}</span>
              </div>
              <div class="hang" style="margin-top:12px;gap:9px">
                <button class="nut nut-dem" style="flex:1" data-action="qs-ve-dock">${I("sac", "", 16)} Về sạc</button>
                <button class="nut nut-nguy" style="flex:1" data-action="qs-dung-khan">${I("dung-vuong", "", 16)} DỪNG KHẨN</button>
              </div>
            </div>

            <div class="the-dem">
              <h2 style="font-size:15px;margin-bottom:9px">Lịch sử di chuyển</h2>
              ${lichSu.map((l) => `<div class="su-kien" style="display:flex;gap:11px;padding:7px 0;font-size:13px;border-top:1px solid var(--dem-vien)"><span class="gio mo-nhat bang-so">${l.luc}</span><span>${App.esc(l.noi)}</span></div>`).join("")}
            </div>

            <div class="the-dem">
              <h2 style="font-size:15px;margin-bottom:11px">Thiết bị & kết nối</h2>
              <div class="cum" style="gap:9px;font-size:13px">
                <div class="hang-gian"><span class="mo-nhat">${I("wifi", "", 15)} WiFi</span><b>${App.esc(rb.wifi.ten)} (${rb.wifi.dbm} dBm)</b></div>
                <div class="hang-gian"><span class="mo-nhat">${I("pin", "", 15)} Pin</span><b>${rb.pin}% ${rb.dangSac ? "· đang sạc" : ""}</b></div>
                <div class="hang-gian"><span class="mo-nhat">${I("mic", "", 15)} Micro kép</span><b style="color:var(--chinh-dem)">Hoạt động</b></div>
                <div class="hang-gian"><span class="mo-nhat">${I("loa", "", 15)} Loa</span><b style="color:var(--chinh-dem)">Hoạt động</b></div>
                <div class="hang-gian"><span class="mo-nhat">${I("thong-tin", "", 15)} Firmware</span><b>${rb.firmware}${rb.coCapNhat ? ` · <a href="#/robot" style="color:var(--chinh-dem)">có bản ${rb.banMoi}</a>` : ""}</b></div>
              </div>
            </div>
          </div>
        </div>
      </div>`;
    },

    sauVe: () => {
      const nutNoi = document.getElementById("nut-noi");
      if (!nutNoi) return;
      const batDau = (e) => { e.preventDefault(); nutNoi.classList.add("dang-noi"); nutNoi.innerHTML = `${I("mic", "", 18)} Bi đang phát giọng của bố mẹ...`; };
      const ketThuc = () => {
        if (!nutNoi.classList.contains("dang-noi")) return;
        nutNoi.classList.remove("dang-noi");
        const rb = App.robot(qs.robotId);
        nutNoi.innerHTML = `${I("mic", "", 18)} Giữ để nói với ${App.esc(App.be(rb.beId).biDanh)}`;
        App.toast("Đã phát xong lời của bố mẹ qua " + rb.ten);
      };
      nutNoi.addEventListener("pointerdown", batDau);
      nutNoi.addEventListener("pointerup", ketThuc);
      nutNoi.addEventListener("pointerleave", ketThuc);
      nutNoi.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") batDau(e); });
      nutNoi.addEventListener("keyup", ketThuc);
    },

    mount: () => {
      const d = App.state.data;
      if (!qs.suKien.length) qs.suKien = [...d.suKienDau];
      qs.dangTai = true;
      App.henGio(() => { qs.dangTai = false; veLai(); }, 1100);

      // đồng hồ online +1s
      App.henGio(() => {
        qs.giay += 1;
        const rb = App.robot(qs.robotId);
        const tong = rb.onlineHomNayPhut * 60 + qs.giay;
        const o = document.getElementById("tg-online");
        if (o) o.textContent = `${Math.floor(tong / 60)}p ${String(tong % 60).padStart(2, "0")}s`;
      }, 1000, true);

      // sự kiện mới mỗi 8 giây
      App.henGio(() => {
        const mau = d.suKienMau[Math.floor(Math.random() * d.suKienMau.length)];
        qs.suKien.unshift({ luc: gioHienTai(), loi: mau });
        qs.suKien = qs.suKien.slice(0, 12);
        const khay = document.getElementById("dong-su-kien");
        if (khay) khay.innerHTML = qs.suKien.map((s) => `<div class="su-kien"><span class="gio">${s.luc}</span><span>${App.esc(s.loi)}</span></div>`).join("");
      }, 8000, true);

      App.routes["quan-sat"].sauVe();
    },
  });

  /* ---------- Hành động ---------- */
  Object.assign(App.hanhDong, {
    "qs-robot": (el) => { qs.robotId = el.dataset.id; qs.dangTai = true; qs.giay = 0; App.render(); },
    "qs-chup": () => App.toast("Đã chụp và lưu vào Kỷ niệm của gia đình"),
    "qs-loa": () => { qs.loaBat = !qs.loaBat; App.toast(qs.loaBat ? "Đang nghe âm thanh từ phòng của con" : "Đã tắt âm thanh nghe về"); veLai(); },
    "qs-danh-thuc": () => App.toast("Đã gửi lệnh đánh thức. Bi Đậu sẽ mở camera khi rời dock."),
    "qs-di": (el) => {
      const h = el.dataset.huong;
      const v = qs.viTri;
      if (h === "len") v.y = Math.max(10, v.y - 14);
      if (h === "xuong") v.y = Math.min(72, v.y + 14);
      if (h === "trai") v.x = Math.max(4, v.x - 14);
      if (h === "phai") v.x = Math.min(86, v.x + 14);
      const diem = document.querySelector(".diem-robot");
      if (diem) { diem.style.left = v.x + "%"; diem.style.top = v.y + "%"; }
    },
    "qs-dung-yen": () => App.toast("Robot đứng yên tại chỗ"),
    "qs-ve-dock": () => {
      qs.viTri = { x: 82, y: 62 };
      const diem = document.querySelector(".diem-robot");
      if (diem) { diem.style.left = "82%"; diem.style.top = "62%"; }
      App.toast(App.robot(qs.robotId).ten + " đang tự về dock sạc");
    },
    "qs-dung-khan": () => {
      const rb = App.robot(qs.robotId);
      rb.tamDung = true;
      App.toast("DỪNG KHẨN: " + rb.ten + " đã dừng mọi hoạt động và chờ bố mẹ", "do");
    },
  });
})();
