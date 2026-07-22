/* ============================================================
   MÀN HÔM NAY + MÀN CẢNH BÁO
   ============================================================ */

(function () {
  /* ---------- Hôm nay ---------- */
  function loiChao() {
    const g = new Date().getHours();
    if (g < 11) return "Chào buổi sáng";
    if (g < 13) return "Chào buổi trưa";
    if (g < 18) return "Chào buổi chiều";
    return "Chào buổi tối";
  }

  function theBe(b) {
    const d = App.state.data;
    const hn = d.homNay[b.id];
    const rb = App.robotCuaBe(b.id);
    const nv = d.nhiemVu[b.id] || [];
    const xong = nv.filter((n) => n.xong).length;

    if (!rb) {
      return `<article class="the" aria-label="Tình hình của ${App.esc(b.biDanh)}">
        <div class="hang" style="margin-bottom:12px">${App.avatar(b)}<div><b style="font-size:15.5px">${App.esc(b.biDanh)}</b><br><span style="font-size:12.5px;color:var(--muc-2)">${b.tuoi} tuổi · ${App.esc(b.lop)}</span></div></div>
        <div class="trong" style="padding:16px 8px 8px">
          ${biFace({ mau: "var(--vien-2)", net: "#fff", size: 56, bieuCam: "ngu" })}
          <h3 style="font-size:14.5px">${App.esc(b.biDanh)} chưa có robot đồng hành</h3>
          <p style="font-size:13px">Ghép một bạn Bi cho ${App.esc(b.biDanh)} để bắt đầu hành trình học và chơi.</p>
          <a class="nut nut-mem nut-nho" href="#/robot/ket-noi">${I("cong", "", 16)} Kết nối robot cho ${App.esc(b.biDanh)}</a>
        </div>
      </article>`;
    }

    return `<article class="the" aria-label="Tình hình của ${App.esc(b.biDanh)}">
      <div class="hang-gian" style="margin-bottom:12px">
        <div class="hang">${App.avatar(b)}<div><b style="font-size:15.5px">${App.esc(b.biDanh)}</b><br><span style="font-size:12.5px;color:var(--muc-2)">${b.tuoi} tuổi · ${App.esc(b.lop)}</span></div></div>
        <span class="chip ${rb.tamDung ? "chip-cho" : rb.online ? "chip-tot" : ""}">
          <span class="diem-song ${rb.online && !rb.tamDung ? "nhap-nhay" : "tat"}" style="${rb.tamDung ? "background:var(--canh-bao)" : ""}"></span>
          ${rb.tamDung ? "Robot tạm dừng" : rb.dangSac ? "Đang sạc" : rb.online ? "Đang hoạt động" : "Ngoại tuyến"}
        </span>
      </div>
      <p style="font-size:13.5px;color:var(--muc-2);margin-bottom:12px">${I("vi-tri", "", 15)} ${App.esc(rb.ten)} · ${App.esc(rb.viTri)} · ${I("pin", "", 15)} ${rb.pin}%</p>
      <div class="luoi-2" style="gap:10px;margin-bottom:12px">
        <div class="the-lom" style="text-align:center"><span class="so-noi-bat nho">${hn.phutHoc}</span><br><span class="nhan-so">phút học hôm nay</span></div>
        <div class="the-lom" style="text-align:center"><span class="so-noi-bat nho">${xong}/${nv.length || hn.viecTong}</span><br><span class="nhan-so">việc đã xong</span></div>
      </div>
      ${hn.tinHieu ? `<div class="ghi-chu-quan-sat">${I("mat", "", 16)}<span>${App.esc(hn.tinHieu)}</span></div>` : ""}
      <p style="font-size:12.5px;color:var(--muc-2);margin-top:10px">${I("lap-lanh", "", 14)} ${App.esc(hn.hoatDong)}</p>
      <div class="hang" style="margin-top:13px;gap:8px">
        <a class="nut nut-mem nut-nho" href="#/quan-sat">${I("camera", "", 15)} Nhìn ${App.esc(b.biDanh)}</a>
        <a class="nut nut-am nut-nho" href="#/hoc-tap">Việc học ${I("phai", "", 14)}</a>
      </div>
    </article>`;
  }

  App.dangKy("hom-nay", {
    render: () => {
      const d = App.state.data;
      const p = App.state.phien;
      const khan = d.canhBao.filter((c) => c.loai === "an-toan" && !c.daXuLy);
      const nhac = d.canhBao.filter((c) => c.loai !== "an-toan" && !c.daDoc);
      const ngay = new Date().toLocaleDateString("vi-VN", { weekday: "long", day: "numeric", month: "numeric" });

      return `
      ${App.dauTrang(`${loiChao()}, ${App.esc(p.ten)}`, `Hôm nay là ${ngay}. Bi đang ở bên các con, mọi thứ trong nhà mình như sau.`)}

      ${khan.map((c) => `
        <div class="bang-canh-bao khan" style="margin-bottom:14px" role="alert">
          <span class="bieu-tuong">${I("canh-bao", "", 22)}</span>
          <div style="flex:1">
            <b>${App.esc(c.tieuDe)}</b>
            <p>${App.esc(c.chiTiet)}</p>
            <div class="hanh-dong-cb">
              <a class="nut nut-nguy nut-nho" href="#/quan-sat">${I("camera", "", 15)} Mở camera ngay</a>
              <button class="nut nut-vien nut-nho" data-action="cb-xu-ly" data-id="${c.id}">${I("kiem", "", 15)} Đã xử lý</button>
              <a class="nut nut-am nut-nho" href="#/canh-bao">Xem tất cả cảnh báo</a>
            </div>
          </div>
          <span class="chip chip-do">${App.esc(c.luc)}</span>
        </div>`).join("")}

      <section aria-label="Lối tắt nhanh" style="margin-bottom:20px">
        <div class="phim-tat">
          <button class="nut-tat" data-action="hn-tam-dung">
            ${I("tam-dung", "", 21)}
            <span>${d.robots.some((r) => r.tamDung) ? "Cho robot chạy lại" : "Tạm dừng robot"}<br><small style="font-weight:600;color:var(--muc-2)">${d.robots.some((r) => r.tamDung) ? "Bi sẽ tiếp tục đồng hành" : "Bi sẽ im lặng và đứng yên"}</small></span>
          </button>
          <button class="nut-tat" data-action="hn-giao-bai">
            ${I("giao-bai", "", 21)}
            <span>Giao bài cho con<br><small style="font-weight:600;color:var(--muc-2)">Chọn môn, Bi soạn đề ngay</small></span>
          </button>
          <button class="nut-tat" data-action="mo-hoibi">
            ${I("chat", "", 21)}
            <span>Hỏi Bi về con<br><small style="font-weight:600;color:var(--muc-2)">"Hôm nay Bống học thế nào?"</small></span>
          </button>
        </div>
      </section>

      <div class="luoi-3" style="align-items:stretch">
        ${d.treEm.map(theBe).join("")}
      </div>

      ${nhac.length ? `
      <section class="the" style="margin-top:16px" aria-label="Nhắc nhở hôm nay">
        <div class="tieu-de-khoi"><h2>Nhắc nhở hôm nay</h2><a class="xem-het" href="#/canh-bao">Xem tất cả ${I("phai", "", 14)}</a></div>
        ${nhac.slice(0, 3).map((c) => `
          <div class="bang-hang">
            <span class="chip chip-cho" style="flex:none">${I(c.loai === "he-thong" ? "thong-tin" : "chuong", "", 14)}</span>
            <div class="noi"><b>${App.esc(c.tieuDe)}</b><span>${App.esc(c.luc)}</span></div>
            <button class="nut nut-am nut-nho" data-action="cb-doc" data-id="${c.id}">Đã đọc</button>
          </div>`).join("")}
      </section>` : ""}`;
    },
  });

  /* ---------- Cảnh báo ---------- */
  let locCB = "tat-ca";
  const TEN_LOAI = { "an-toan": "An toàn", "nhac-nho": "Nhắc nhở", "he-thong": "Hệ thống" };

  App.dangKy("canh-bao", {
    render: () => {
      const d = App.state.data;
      const ds = d.canhBao.filter((c) => locCB === "tat-ca" || c.loai === locCB);
      const demKhan = d.canhBao.filter((c) => c.loai === "an-toan" && !c.daXuLy).length;

      return `
      ${App.dauTrang("Cảnh báo", "Chuyện an toàn luôn đứng riêng và được tô đỏ. Nhắc nhở thường dùng màu khác để bố mẹ không bị báo động giả.",
        `<button class="nut nut-vien" data-action="cb-doc-het">${I("kiem", "", 16)} Đánh dấu đã đọc hết</button>`)}

      <div class="phan-doan" style="margin-bottom:18px" role="tablist" aria-label="Lọc cảnh báo">
        ${["tat-ca", "an-toan", "nhac-nho", "he-thong"].map((l) => `
          <button role="tab" aria-selected="${locCB === l}" class="${locCB === l ? "mo" : ""}" data-action="cb-loc" data-loc="${l}">
            ${l === "tat-ca" ? "Tất cả" : TEN_LOAI[l]}
            ${l === "an-toan" && demKhan ? `<span class="chip chip-do" style="height:20px;padding:0 8px">${demKhan}</span>` : ""}
          </button>`).join("")}
      </div>

      ${!ds.length ? `
        <div class="the trong">
          ${biFace({ mau: "var(--chinh)", size: 72 })}
          <h3>Không có gì đáng lo</h3>
          <p>Mục này đang trống. Khi có chuyện cần chú ý, Bi sẽ báo ngay tại đây và trên chuông đỏ.</p>
        </div>` : `
      <div class="cum" style="gap:11px">
        ${ds.map((c) => `
          <div class="the" style="padding:16px 18px;${!c.daDoc ? "border-color:var(--vien-2)" : "opacity:.88"}">
            <div class="hang" style="align-items:flex-start;gap:13px">
              <span style="flex:none;width:40px;height:40px;border-radius:13px;display:grid;place-items:center;background:${c.loai === "an-toan" ? "var(--do-nhat)" : c.loai === "nhac-nho" ? "var(--canh-bao-nhat)" : "var(--chinh-nhat)"};color:${c.loai === "an-toan" ? "var(--do)" : c.loai === "nhac-nho" ? "var(--canh-bao)" : "var(--chinh-dam)"}">
                ${I(c.loai === "an-toan" ? "canh-bao" : c.loai === "nhac-nho" ? "chuong" : "thong-tin", "", 20)}
              </span>
              <div style="flex:1;min-width:0">
                <div class="hang" style="gap:8px;flex-wrap:wrap">
                  <b style="font-size:14.5px">${App.esc(c.tieuDe)}</b>
                  ${!c.daDoc ? `<span class="chip ${c.loai === "an-toan" ? "chip-do" : "chip-cho"}" style="height:22px">Mới</span>` : ""}
                  ${c.daXuLy ? `<span class="chip chip-tot" style="height:22px">${I("kiem", "", 13)} Đã xử lý</span>` : ""}
                </div>
                <p style="font-size:13.5px;color:var(--muc-2);margin-top:4px">${App.esc(c.chiTiet)}</p>
                <div class="hang" style="margin-top:10px;gap:8px;flex-wrap:wrap">
                  <span class="chip">${App.esc(c.luc)}</span>
                  ${c.beId ? `<span class="chip">${App.esc(App.be(c.beId).biDanh)}</span>` : ""}
                  ${c.robotId ? `<span class="chip">${App.esc(App.robot(c.robotId).ten)}</span>` : ""}
                  <span style="flex:1"></span>
                  ${c.loai === "an-toan" && !c.daXuLy ? `
                    <a class="nut nut-nguy nut-nho" href="#/quan-sat">${I("camera", "", 15)} Mở camera</a>
                    <button class="nut nut-vien nut-nho" data-action="cb-xu-ly" data-id="${c.id}">Đã xử lý</button>` : ""}
                  ${!c.daDoc ? `<button class="nut nut-am nut-nho" data-action="cb-doc" data-id="${c.id}">Đã đọc</button>` : ""}
                </div>
              </div>
            </div>
          </div>`).join("")}
      </div>`}`;
    },
  });

  /* ---------- Hành động ---------- */
  Object.assign(App.hanhDong, {
    "hn-tam-dung": () => {
      const d = App.state.data;
      const dangDung = d.robots.some((r) => r.tamDung);
      d.robots.forEach((r) => (r.tamDung = !dangDung));
      App.toast(dangDung ? "Bi tiếp tục đồng hành cùng các con" : "Đã tạm dừng cả hai robot. Bi sẽ im lặng chờ bố mẹ.");
      App.render();
    },
    "hn-giao-bai": () => {
      const d = App.state.data;
      const coDuLieu = d.treEm.filter((b) => d.hocTap[b.id]);
      App.moModal({
        tieuDe: "Giao bài cho con",
        ruot: `
          <div class="truong">
            <label for="gb-be">Giao cho bé</label>
            <select class="o-nhap" id="gb-be">${coDuLieu.map((b) => `<option value="${b.id}">${App.esc(b.biDanh)} · ${App.esc(b.lop)}</option>`).join("")}</select>
          </div>
          <div class="truong">
            <label for="gb-mon">Môn</label>
            <select class="o-nhap" id="gb-mon">${(d.hocTap.bong?.mon || []).map((m) => `<option>${App.esc(m.ten)}</option>`).join("")}</select>
          </div>
          <div class="truong">
            <label>Số câu</label>
            <div class="phan-doan" id="gb-cau">
              ${[5, 10, 15].map((n, i) => `<button type="button" class="${i === 1 ? "mo" : ""}" data-action="gb-so-cau" data-n="${n}">${n} câu</button>`).join("")}
            </div>
          </div>
          <div class="truong">
            <label for="gb-luuy">Lời nhắn cho Bi (không bắt buộc)</label>
            <input class="o-nhap" id="gb-luuy" placeholder="vd: ưu tiên bảng nhân 7, hỏi kiểu đố vui">
          </div>`,
        chan: `<button class="nut nut-vien" data-action="dong-modal">Thôi</button>
               <button class="nut nut-chinh" data-action="gb-gui">${I("gui", "", 16)} Giao bài ngay</button>`,
      });
    },
    "gb-so-cau": (el) => {
      el.closest(".phan-doan").querySelectorAll("button").forEach((b) => b.classList.remove("mo"));
      el.classList.add("mo");
    },
    "gb-gui": () => {
      const be = App.be(document.getElementById("gb-be").value);
      const mon = document.getElementById("gb-mon").value;
      const soCau = document.querySelector("#gb-cau .mo")?.dataset.n || 10;
      App.dongModal();
      App.toast(`Đã giao đề ${mon} ${soCau} câu cho ${be.biDanh}. Bi sẽ mời con làm trong giờ học tới.`);
    },
    "cb-loc": (el) => { locCB = el.dataset.loc; App.render(); },
    "cb-doc": (el) => {
      const c = App.state.data.canhBao.find((x) => x.id === el.dataset.id);
      if (c) c.daDoc = true;
      App.render();
    },
    "cb-doc-het": () => {
      App.state.data.canhBao.forEach((c) => (c.daDoc = true));
      App.toast("Đã đánh dấu tất cả là đã đọc");
      App.render();
    },
    "cb-xu-ly": (el) => {
      const c = App.state.data.canhBao.find((x) => x.id === el.dataset.id);
      if (c) { c.daXuLy = true; c.daDoc = true; }
      App.toast("Đã ghi nhận: bố mẹ xử lý xong tình huống này");
      App.render();
    },
  });
})();
