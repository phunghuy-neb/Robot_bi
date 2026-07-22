/* ============================================================
   MÀN HỌC TẬP - tổng quan, câu cần ôn, lịch sử đề, cách học.
   Mức thành thạo dùng thang teal (không bao giờ dùng đỏ).
   ============================================================ */

(function () {
  const ht = { be: "bong", tab: "tong-quan" };
  const NHAN_NGAY = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

  function cotTuan(phut, mau) {
    const max = Math.max(...phut, 45);
    const homNayIdx = (new Date().getDay() + 6) % 7;
    return `<div class="cot-tuan" role="img" aria-label="Phút học 7 ngày gần nhất: ${phut.join(", ")} phút">
      ${phut.map((p, i) => `
        <div class="cot ${i === homNayIdx ? "hom-nay" : ""}">
          <span style="font-size:10.5px;font-weight:700;color:var(--muc-2)" class="bang-so">${p || ""}</span>
          <span class="que ${p === 0 ? "mo-nhat" : ""}" style="height:${Math.max(4, (p / max) * 100)}%;${mau ? `background:${mau}` : ""}${p === 0 ? ";background:var(--nen-2)" : ""}"></span>
          <span class="nhan">${NHAN_NGAY[i]}</span>
        </div>`).join("")}
    </div>`;
  }

  function chuoiCham(soNgay) {
    return `<span class="cham-chuoi" role="img" aria-label="Chuỗi ${soNgay} ngày học liên tục">
      ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<i class="${i < Math.min(soNgay, 7) ? "co" : ""}"></i>`).join("")}
    </span>`;
  }

  function tongQuanBe(beId) {
    const b = App.be(beId);
    const dl = App.state.data.hocTap[beId];
    if (!dl) {
      return `<div class="the trong">
        ${biFace({ mau: b.mau, size: 76, bieuCam: "vui" })}
        <h3>${App.esc(b.biDanh)} sắp bắt đầu hành trình</h3>
        <p>${App.esc(b.biDanh)} mới gia nhập, chưa có dữ liệu học. Ghép robot và giao thử một hoạt động nhỏ, những bước đầu tiên sẽ hiện ở đây.</p>
        <div class="hang" style="justify-content:center;gap:9px">
          <a class="nut nut-chinh" href="#/robot/ket-noi">${I("cong", "", 16)} Kết nối robot cho ${App.esc(b.biDanh)}</a>
          <a class="nut nut-vien" href="#/nhiem-vu">Giao việc nhỏ đầu tiên</a>
        </div>
      </div>`;
    }
    return `
    <div class="luoi-3">
      <div class="the">
        <div class="hang-gian"><span class="nhan-so">Chuỗi ngày học</span>${I("lap-lanh", "", 17)}</div>
        <div class="so-noi-bat" style="margin:6px 0 8px">${dl.chuoi} <span style="font-size:15px;font-weight:700">ngày</span></div>
        ${chuoiCham(dl.chuoi)}
        <p style="font-size:12.5px;color:var(--muc-2);margin-top:9px">Chỉ cần 10 phút mỗi ngày để giữ chuỗi.</p>
      </div>
      <div class="the">
        <div class="hang-gian"><span class="nhan-so">Điểm kinh nghiệm (XP)</span>${I("cup", "", 17)}</div>
        <div class="so-noi-bat" style="margin:6px 0 8px">${dl.xp.toLocaleString("vi-VN")}</div>
        <span class="chip chip-vang">${I("sao", "", 14)} ${dl.sao} sao đang có</span>
        <p style="font-size:12.5px;color:var(--muc-2);margin-top:9px">Sao dùng để đổi thưởng ở mục Nhiệm vụ.</p>
      </div>
      <div class="the">
        <div class="hang-gian"><span class="nhan-so">Phút học 7 ngày</span>${I("dong-ho", "", 17)}</div>
        <div style="margin-top:10px">${cotTuan(dl.tuanPhut, b.mau)}</div>
      </div>
    </div>

    <div class="the" style="margin-top:16px">
      <div class="tieu-de-khoi">
        <h2>Mức thành thạo theo môn</h2>
        <span class="chip" style="margin-left:auto">${I("thong-tin", "", 14)} Càng đậm màu càng vững, không có môn nào "kém"</span>
      </div>
      ${dl.mon.map((m) => {
        const muc = App.mucTT(m.diem);
        return `<div class="hang-mon">
          <span class="ten-mon">${App.esc(m.ten)}</span>
          <div class="thanh day" role="img" aria-label="${App.esc(m.ten)}: ${m.diem} trên 100, mức ${muc.ten}"><i style="width:${m.diem}%;background:${muc.mau}"></i></div>
          <span class="muc-chu"><b class="bang-so" style="color:var(--muc)">${m.diem}</b> · ${muc.ten} <span style="color:var(--tot)">↗ +${m.doi}</span></span>
        </div>`;
      }).join("")}
      <p style="font-size:12.5px;color:var(--muc-2);margin-top:10px">Số bên phải là thay đổi so với 30 ngày trước. Môn mới bắt đầu chỉ cần đi lên từng chút một.</p>
    </div>`;
  }

  function tongQuanCaNha() {
    const d = App.state.data;
    return `
    <div class="cum">
      ${d.treEm.map((b) => {
        const dl = d.hocTap[b.id];
        if (!dl) return `
          <div class="the" style="display:flex;align-items:center;gap:14px">
            ${App.avatar(b)}
            <div style="flex:1"><b>${App.esc(b.biDanh)}</b><p style="font-size:13px;color:var(--muc-2)">Chưa có dữ liệu học. Bé mới cần được ghép robot trước.</p></div>
            <a class="nut nut-mem nut-nho" href="#/robot/ket-noi">Ghép robot</a>
          </div>`;
        return `
        <div class="the">
          <div class="hang" style="gap:13px;margin-bottom:12px">
            ${App.avatar(b)}
            <div><b style="font-size:15.5px">${App.esc(b.biDanh)}</b><br><span style="font-size:12.5px;color:var(--muc-2)">${App.esc(b.lop)}</span></div>
            <span style="flex:1"></span>
            <span class="chip chip-vang">${I("sao", "", 14)} ${dl.sao}</span>
            <span class="chip chip-chinh">${dl.xp.toLocaleString("vi-VN")} XP</span>
            <button class="nut nut-am nut-nho" data-action="ht-be" data-be="${b.id}">Xem riêng ${I("phai", "", 14)}</button>
          </div>
          <div class="luoi-2" style="grid-template-columns:auto 1fr;gap:20px;align-items:center">
            <div><span class="nhan-so">Chuỗi</span><div class="so-noi-bat nho" style="margin:2px 0 6px">${dl.chuoi} ngày</div>${chuoiCham(dl.chuoi)}</div>
            <div>${cotTuan(dl.tuanPhut, b.mau)}</div>
          </div>
        </div>`;
      }).join("")}
    </div>`;
  }

  function tabCauCanOn() {
    const d = App.state.data;
    const nguon = ht.be === "ca-nha" ? d.treEm.map((b) => [b, d.hocTap[b.id]]) : [[App.be(ht.be), d.hocTap[ht.be]]];
    const cau = nguon.flatMap(([b, dl]) => (dl ? dl.cauCanOn.map((c) => ({ ...c, be: b })) : []));
    if (!cau.length) return `<div class="the trong">${biFace({ mau: "var(--chinh)", size: 68 })}<h3>Chưa có câu nào cần ôn</h3><p>Khi bé làm sai câu nào nhiều lần, Bi sẽ gom lại đây để bố mẹ giao ôn đúng chỗ.</p></div>`;
    return `<div class="the">
      <div class="tieu-de-khoi"><h2>Câu hay sai, cần ôn lại</h2><span class="chip chip-chinh" style="margin-left:auto">Bi tự gom từ bài làm</span></div>
      ${cau.map((c) => `
        <div class="bang-hang">
          ${App.avatar(c.be, "nho")}
          <div class="noi"><b>${App.esc(c.cau)}</b><span>${App.esc(c.mon)} · sai ${c.soLan} lần gần đây</span></div>
          <button class="nut nut-mem nut-nho" data-action="ht-giao-on" data-cau="${App.esc(c.cau)}" data-be="${c.be.biDanh}">${I("giao-bai", "", 15)} Giao ôn tập</button>
        </div>`).join("")}
    </div>`;
  }

  function tabLichSuDe() {
    const d = App.state.data;
    const nguon = ht.be === "ca-nha" ? d.treEm.map((b) => [b, d.hocTap[b.id]]) : [[App.be(ht.be), d.hocTap[ht.be]]];
    const de = nguon.flatMap(([b, dl]) => (dl ? dl.lichSuDe.map((x) => ({ ...x, be: b })) : []));
    if (!de.length) return `<div class="the trong">${biFace({ mau: "var(--chinh)", size: 68, bieuCam: "cham" })}<h3>Chưa có đề nào</h3><p>Bấm "Giao bài cho con" ở màn Hôm nay để Bi soạn đề đầu tiên.</p></div>`;
    return `<div class="the">
      <div class="tieu-de-khoi"><h2>Lịch sử làm đề</h2></div>
      ${de.map((x) => `
        <div class="bang-hang">
          ${App.avatar(x.be, "nho")}
          <div class="noi"><b>${App.esc(x.ten)}</b><span>${x.ngay} · làm trong ${x.phut} phút</span></div>
          <span class="chip ${parseInt(x.diem) >= 8 ? "chip-tot" : "chip-chinh"} bang-so">${x.diem}</span>
        </div>`).join("")}
    </div>`;
  }

  function tabCachHoc() {
    const d = App.state.data;
    return `
    <div class="ghi-chu-quan-sat" style="margin-bottom:14px">${I("bong-den", "", 16)}<span>Chọn cách Bi dạy từng bé. Có thể bật nhiều cách cùng lúc, Bi sẽ tự phối hợp cho khéo.</span></div>
    <div class="luoi-2">
      ${d.cachHoc.map((m) => `
        <div class="the">
          <div class="hang-gian" style="margin-bottom:6px">
            <b style="font-size:15px">${App.esc(m.ten)}</b>
            ${m.thongSo ? `<span class="chip">${App.esc(m.thongSo)}</span>` : ""}
          </div>
          <p style="font-size:13.5px;color:var(--muc-2);margin-bottom:13px">${App.esc(m.moTa)}</p>
          <div class="hang" style="gap:8px;flex-wrap:wrap">
            ${d.treEm.map((b) => {
              const bat = m.batChoBe.includes(b.id);
              return `<button class="chip" style="${bat ? `background:${b.mau};color:#fff` : ""};height:30px;cursor:pointer" data-action="ch-doi" data-cach="${m.id}" data-be="${b.id}" aria-pressed="${bat}">
                ${bat ? I("kiem", "", 13) : I("cong", "", 13)} ${App.esc(b.biDanh)}
              </button>`;
            }).join("")}
          </div>
        </div>`).join("")}
    </div>`;
  }

  App.dangKy("hoc-tap", {
    render: () => {
      const TAB = [["tong-quan", "Tổng quan"], ["can-on", "Câu cần ôn"], ["lich-su", "Lịch sử đề"], ["cach-hoc", "Cách học"]];
      return `
      ${App.dauTrang("Học tập", "Nhìn cả chặng đường của con: chuỗi ngày, mức thành thạo và những chỗ cần ôn thêm.")}
      ${App.chonBe(ht.be, true, "ht-be")}
      <div class="tab-thanh" style="margin-top:16px" role="tablist">
        ${TAB.map(([id, ten]) => `<button role="tab" aria-selected="${ht.tab === id}" class="${ht.tab === id ? "mo" : ""}" data-action="ht-tab" data-tab="${id}">${ten}</button>`).join("")}
      </div>
      ${ht.tab === "tong-quan" ? (ht.be === "ca-nha" ? tongQuanCaNha() : tongQuanBe(ht.be)) : ""}
      ${ht.tab === "can-on" ? tabCauCanOn() : ""}
      ${ht.tab === "lich-su" ? tabLichSuDe() : ""}
      ${ht.tab === "cach-hoc" ? tabCachHoc() : ""}`;
    },
  });

  Object.assign(App.hanhDong, {
    "ht-be": (el) => { ht.be = el.dataset.be; App.render(); },
    "ht-tab": (el) => { ht.tab = el.dataset.tab; App.render(); },
    "ht-giao-on": (el) => {
      App.toast(`Đã xếp "${el.dataset.cau}" vào buổi ôn tới của ${el.dataset.be}. Bi sẽ hỏi lại theo lịch giãn cách.`);
    },
    "ch-doi": (el) => {
      const m = App.state.data.cachHoc.find((x) => x.id === el.dataset.cach);
      const be = el.dataset.be;
      const i = m.batChoBe.indexOf(be);
      if (i >= 0) m.batChoBe.splice(i, 1); else m.batChoBe.push(be);
      App.toast(`${i >= 0 ? "Đã tắt" : "Đã bật"} "${m.ten}" cho ${App.be(be).biDanh}`);
      App.render();
    },
  });
})();
