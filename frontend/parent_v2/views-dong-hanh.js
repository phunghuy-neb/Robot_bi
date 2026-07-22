/* ============================================================
   MÀN KHÁM PHÁ (duyệt nội dung cho bé) + NHIỆM VỤ & SAO
   ============================================================ */

(function () {
  /* ================= KHÁM PHÁ ================= */
  const kp = { loai: "tat-ca", tuKhoa: "" };
  const LOAI_KP = [
    ["tat-ca", "Tất cả", "la-ban"],
    ["video", "Video", "camera"],
    ["nhac", "Nhạc & Radio", "nhac"],
    ["youtube", "YouTube", "youtube"],
    ["truyen", "Truyện", "sach"],
    ["trithuc", "Tri thức", "bong-den"],
  ];
  const TEN_TT = { duyet: "Bé xem được", cho: "Chờ duyệt", chan: "Đã chặn" };

  function locKhamPha() {
    const d = App.state.data.khamPha;
    const tk = kp.tuKhoa.trim().toLowerCase();
    return d.filter((x) =>
      (kp.loai === "tat-ca" || x.loai === kp.loai) &&
      (!tk || (x.ten + " " + x.moTa + " " + x.nguon).toLowerCase().includes(tk))
    );
  }

  function theKhamPha(x) {
    const icLoai = LOAI_KP.find((l) => l[0] === x.loai);
    return `<article class="the the-noi-dung" style="${x.trangThai === "chan" ? "opacity:.72" : ""}">
      <div class="hinh-tren" style="background:var(--nen-2)">
        <span style="color:var(--chinh)">${I(icLoai[2], "", 34)}</span>
        <span class="chip ${x.trangThai === "duyet" ? "chip-tot" : x.trangThai === "cho" ? "chip-cho" : "chip-muc"}" style="position:absolute;top:10px;right:10px">
          ${x.trangThai === "duyet" ? I("kiem", "", 13) : x.trangThai === "cho" ? I("dong-ho", "", 13) : I("cam", "", 13)} ${TEN_TT[x.trangThai]}
        </span>
      </div>
      <div class="ruot-noi-dung">
        <b>${App.esc(x.ten)}</b>
        <span style="font-size:12px;color:var(--muc-2)">${App.esc(x.nguon)} · phù hợp ${x.tuoi} tuổi</span>
        <span class="mo-ta-nd">${App.esc(x.moTa)}</span>
        <div class="hang" style="gap:8px;margin-top:4px">
          ${x.trangThai !== "duyet" ? `<button class="nut nut-mem nut-nho" style="flex:1" data-action="kp-doi" data-id="${x.id}" data-tt="duyet">${I("kiem", "", 14)} Duyệt cho bé</button>` : ""}
          ${x.trangThai !== "chan" ? `<button class="nut nut-vien nut-nho" style="flex:1" data-action="kp-doi" data-id="${x.id}" data-tt="chan">${I("cam", "", 14)} Chặn</button>` : ""}
          ${x.trangThai === "chan" ? `<button class="nut nut-vien nut-nho" style="flex:1" data-action="kp-doi" data-id="${x.id}" data-tt="cho">Bỏ chặn, xét lại</button>` : ""}
        </div>
      </div>
    </article>`;
  }

  function luoiKhamPha() {
    const ds = locKhamPha();
    if (!ds.length) return `<div class="the trong" style="grid-column:1/-1">
      ${biFace({ mau: "var(--chinh)", size: 66, bieuCam: "cham" })}
      <h3>Không tìm thấy nội dung nào</h3>
      <p>Thử từ khóa khác hoặc đổi bộ lọc. Bi bổ sung kho tuyển chọn mỗi tuần.</p>
    </div>`;
    return ds.map(theKhamPha).join("");
  }

  App.dangKy("kham-pha", {
    render: () => `
      ${App.dauTrang("Khám phá", "Bố mẹ duyệt trước, bé mới được xem. Nội dung chờ duyệt sẽ không bao giờ tự phát cho con.")}
      <div class="hang" style="gap:10px;margin-bottom:14px;flex-wrap:wrap">
        <div style="position:relative;flex:1;min-width:220px">
          <span style="position:absolute;left:13px;top:12px;color:var(--muc-3)">${I("tim-kiem", "", 19)}</span>
          <input class="o-nhap" id="kp-tim" placeholder="Tìm video, truyện, chủ đề..." style="padding-left:42px" value="${App.esc(kp.tuKhoa)}" aria-label="Tìm nội dung">
        </div>
      </div>
      <div class="phan-doan" style="margin-bottom:16px" role="tablist" aria-label="Lọc theo loại">
        ${LOAI_KP.map(([id, ten, ic]) => `<button role="tab" aria-selected="${kp.loai === id}" class="${kp.loai === id ? "mo" : ""}" data-action="kp-loc" data-loai="${id}">${I(ic, "", 15)} ${ten}</button>`).join("")}
      </div>
      <div class="luoi-3" id="luoi-kp">${luoiKhamPha()}</div>`,
    mount: () => {
      const o = document.getElementById("kp-tim");
      if (o) o.addEventListener("input", () => {
        kp.tuKhoa = o.value;
        const luoi = document.getElementById("luoi-kp");
        if (luoi) luoi.innerHTML = luoiKhamPha();
      });
    },
  });

  /* ================= NHIỆM VỤ & SAO ================= */
  function cotNhiemVu(b) {
    const d = App.state.data;
    const ds = d.nhiemVu[b.id] || [];
    const dl = d.hocTap[b.id];
    return `<div class="the">
      <div class="hang" style="gap:11px;margin-bottom:13px">
        ${App.avatar(b)}
        <div><b style="font-size:15px">${App.esc(b.biDanh)}</b><br><span style="font-size:12px;color:var(--muc-2)">tuần này +${d.saoTuan[b.id] || 0} sao</span></div>
        <span class="chip chip-vang" style="margin-left:auto;height:32px;font-size:14px">${I("sao", "", 16)} <b class="so">${dl ? dl.sao : 0}</b></span>
      </div>
      ${!ds.length ? `
        <div class="trong" style="padding:18px 6px">
          ${biFace({ mau: b.mau, size: 52, bieuCam: "cham" })}
          <p style="margin-top:10px;font-size:13px">Chưa có việc nào. Bé ${b.tuoi >= 4 ? "đã" : "sắp"} đến tuổi tập làm việc nhỏ rồi đó!</p>
        </div>` : `
      <div class="cum" style="gap:8px;margin-bottom:13px">
        ${ds.map((n) => `
          <div class="the-lom" style="display:flex;align-items:center;gap:11px;${n.xong ? "opacity:.75" : ""}">
            <button class="nut-tron" style="width:30px;height:30px;border-radius:10px;border:2px solid ${n.xong ? "var(--tot)" : "var(--vien-2)"};background:${n.xong ? "var(--tot)" : "var(--the)"};color:#fff;display:grid;place-items:center"
              data-action="nv-tick" data-be="${b.id}" data-id="${n.id}" aria-label="${n.xong ? "Bỏ đánh dấu xong" : "Đánh dấu đã xong"}">
              ${n.xong ? I("kiem", "", 15) : ""}
            </button>
            <div style="flex:1;min-width:0">
              <b style="font-size:13.5px;${n.xong ? "text-decoration:line-through" : ""}">${App.esc(n.ten)}</b>
              ${n.goiY ? `<span class="chip chip-chinh" style="height:20px;font-size:10.5px;margin-left:5px">${I("lap-lanh", "", 11)} Bi gợi ý</span>` : ""}
              <br><span style="font-size:11.5px;color:var(--muc-2)">${I("chuong", "", 12)} nhắc lúc ${n.gioNhac}</span>
            </div>
            <span class="chip chip-vang" style="flex:none">${I("sao", "", 13)} ${n.sao}</span>
            <button class="nut nut-am nut-tron nut-nho" data-action="nv-xoa" data-be="${b.id}" data-id="${n.id}" aria-label="Xóa việc">${I("thung", "", 15)}</button>
          </div>`).join("")}
      </div>`}
      <button class="nut nut-vien nut-khoi" data-action="nv-them" data-be="${b.id}">${I("cong", "", 16)} Thêm việc cho ${App.esc(b.biDanh)}</button>
    </div>`;
  }

  App.dangKy("nhiem-vu", {
    render: () => `
      ${App.dauTrang("Nhiệm vụ & Sao", "Việc nhỏ mỗi ngày, sao thưởng rõ ràng. Bé làm xong, Bi xác nhận và cộng sao; phần thưởng thật do bố mẹ tự quy ước.")}
      <div class="luoi-3" style="align-items:start">
        ${App.state.data.treEm.map(cotNhiemVu).join("")}
      </div>`,
  });

  Object.assign(App.hanhDong, {
    "kp-loc": (el) => { kp.loai = el.dataset.loai; App.render(); },
    "kp-doi": (el) => {
      const x = App.state.data.khamPha.find((k) => k.id === el.dataset.id);
      x.trangThai = el.dataset.tt;
      App.toast(x.trangThai === "duyet" ? `Đã duyệt "${x.ten}". Bé mở được từ robot.` : x.trangThai === "chan" ? `Đã chặn "${x.ten}". Bi sẽ không nhắc tới nữa.` : `Đưa "${x.ten}" về trạng thái chờ duyệt.`);
      App.render();
    },
    "nv-tick": (el) => {
      const n = App.state.data.nhiemVu[el.dataset.be].find((x) => x.id === el.dataset.id);
      n.xong = !n.xong;
      const b = App.be(el.dataset.be);
      const dl = App.state.data.hocTap[el.dataset.be];
      if (dl) dl.sao += n.xong ? n.sao : -n.sao;
      App.state.data.saoTuan[el.dataset.be] += n.xong ? n.sao : -n.sao;
      App.toast(n.xong ? `${b.biDanh} được cộng ${n.sao} sao cho "${n.ten}"` : `Đã bỏ đánh dấu "${n.ten}"`);
      App.render();
    },
    "nv-xoa": (el) => {
      const ds = App.state.data.nhiemVu[el.dataset.be];
      const n = ds.find((x) => x.id === el.dataset.id);
      App.hoi("Xóa việc này?", `"${App.esc(n.ten)}" sẽ được gỡ khỏi danh sách của ${App.esc(App.be(el.dataset.be).biDanh)}. Sao đã cộng vẫn giữ nguyên.`, "Xóa việc", () => {
        ds.splice(ds.indexOf(n), 1);
        App.toast("Đã xóa việc");
        App.render();
      });
    },
    "nv-them": (el) => {
      const beId = el.dataset.be;
      App.moModal({
        tieuDe: "Thêm việc nhỏ",
        ruot: `
          <div class="truong">
            <label for="nv-cho">Giao cho bé</label>
            <select class="o-nhap" id="nv-cho">${App.state.data.treEm.map((b) => `<option value="${b.id}" ${b.id === beId ? "selected" : ""}>${App.esc(b.biDanh)}</option>`).join("")}</select>
          </div>
          <div class="truong">
            <label for="nv-ten">Tên việc</label>
            <input class="o-nhap" id="nv-ten" placeholder="vd: Xếp gọn giá sách">
            <span class="loi-chu an" id="nv-loi">${I("thong-tin", "", 14)} Đặt tên việc giúp Bi nhé</span>
          </div>
          <div class="truong">
            <label for="nv-gio">Giờ Bi nhắc bé</label>
            <input class="o-nhap" id="nv-gio" type="time" value="17:00">
          </div>
          <div class="truong">
            <label>Sao thưởng</label>
            <div class="phan-doan" id="nv-sao">
              ${[1, 2, 3, 5].map((s, i) => `<button type="button" class="${i === 1 ? "mo" : ""}" data-action="nv-sao-chon" data-s="${s}">${I("sao", "", 14)} ${s}</button>`).join("")}
            </div>
          </div>`,
        chan: `<button class="nut nut-vien" data-action="dong-modal">Thôi</button>
               <button class="nut nut-chinh" data-action="nv-them-gui">${I("cong", "", 16)} Giao việc</button>`,
      });
    },
    "nv-sao-chon": (el) => {
      el.closest(".phan-doan").querySelectorAll("button").forEach((b) => b.classList.remove("mo"));
      el.classList.add("mo");
    },
    "nv-them-gui": () => {
      const beId = document.getElementById("nv-cho").value;
      const ten = document.getElementById("nv-ten").value.trim();
      if (!ten) { document.getElementById("nv-ten").classList.add("loi"); document.getElementById("nv-loi").classList.remove("an"); return; }
      const gio = document.getElementById("nv-gio").value || "17:00";
      const sao = +(document.querySelector("#nv-sao .mo")?.dataset.s || 2);
      App.state.data.nhiemVu[beId].push({ id: "nv" + Date.now(), ten, gioNhac: gio, sao, xong: false });
      App.dongModal();
      App.toast(`Đã giao "${ten}" cho ${App.be(beId).biDanh}. Bi sẽ nhắc lúc ${gio}.`);
      App.render();
    },
  });
})();
