/* ============================================================
   MÀN NHẬT KÝ - trò chuyện với Bi, tín hiệu cảm xúc (quan sát,
   không phán xét), kỷ niệm đặc biệt.
   ============================================================ */

(function () {
  const nk = { be: "ca-nha", tab: "tro-chuyen" };

  function locTheoBe(ds) {
    return nk.be === "ca-nha" ? ds : ds.filter((x) => x.beId === nk.be);
  }

  function tabTroChuyen() {
    const ds = locTheoBe(App.state.data.nhatKy.troChuyen);
    if (!ds.length) {
      const b = nk.be !== "ca-nha" ? App.be(nk.be) : null;
      return `<div class="the trong">
        ${biFace({ mau: b ? b.mau : "var(--chinh)", size: 72, bieuCam: "cham" })}
        <h3>${b ? `${App.esc(b.biDanh)} chưa trò chuyện với Bi` : "Chưa có cuộc trò chuyện nào"}</h3>
        <p>${b && !App.robotCuaBe(b.id) ? `${App.esc(b.biDanh)} chưa có robot. Ghép một bạn Bi để bắt đầu những câu chuyện đầu tiên.` : "Khi bé nói chuyện với Bi, toàn bộ cuộc trò chuyện sẽ được lưu lại đây cho bố mẹ."}</p>
        ${b && !App.robotCuaBe(b.id) ? `<a class="nut nut-chinh" href="#/robot/ket-noi">${I("cong", "", 16)} Kết nối robot</a>` : ""}
      </div>`;
    }
    return `<div class="cum" style="gap:11px">
      ${ds.map((t) => {
        const b = App.be(t.beId);
        return `<button class="the the-bam" style="text-align:left;width:100%" data-action="nk-mo-tc" data-id="${t.id}">
          <div class="hang" style="gap:13px">
            ${App.avatar(b)}
            <div style="flex:1;min-width:0">
              <div class="hang" style="gap:8px;flex-wrap:wrap"><b style="font-size:14.5px">${App.esc(t.tieuDe)}</b><span class="chip">${App.esc(t.chuDe)}</span></div>
              <span style="font-size:12.5px;color:var(--muc-2)">${App.esc(b.biDanh)} · ${App.esc(t.luc)} · ${t.soLuot} lượt nói</span>
            </div>
            ${I("phai", "", 18)}
          </div>
        </button>`;
      }).join("")}
    </div>`;
  }

  function tabCamXuc() {
    const ds = locTheoBe(App.state.data.nhatKy.camXuc.map((c) => ({ ...c, beId: c.beId })));
    return `
    <div class="ghi-chu-quan-sat" style="margin-bottom:14px">
      ${I("mat", "", 16)}
      <span>Bi chỉ ghi lại <b>tín hiệu quan sát được</b> (số lần cười, âm lượng giọng, khoảng im lặng). Đây không phải kết luận tâm lý; hiểu con nhất vẫn là bố mẹ.</span>
    </div>
    ${!ds.length ? `<div class="the trong">${biFace({ mau: "var(--chinh)", size: 68, bieuCam: "cham" })}<h3>Chưa có tín hiệu nào</h3><p>Khi bé học và chơi cùng Bi, các tín hiệu quan sát sẽ hiện ở đây theo từng ngày.</p></div>`
      : `<div class="cum" style="gap:11px">
      ${ds.map((c) => {
        const b = App.be(c.beId);
        return `<div class="the">
          <div class="hang" style="gap:11px;margin-bottom:9px">
            ${App.avatar(b, "nho")}<b>${App.esc(b.biDanh)}</b>
            <span class="chip" style="margin-left:auto">${App.esc(c.ngay)}</span>
          </div>
          <div class="hang" style="gap:7px;flex-wrap:wrap;margin-bottom:9px">
            ${c.tinHieu.map((t) => `<span class="chip chip-chinh">${App.esc(t)}</span>`).join("")}
          </div>
          <p style="font-size:13.5px;color:var(--muc-2)">${App.esc(c.ghiChu)}</p>
        </div>`;
      }).join("")}</div>`}`;
  }

  function tabKyNiem() {
    const ds = locTheoBe(App.state.data.nhatKy.kyNiem);
    if (!ds.length) return `<div class="the trong">${biFace({ mau: "var(--vang)", net: "#24313C", size: 72 })}<h3>Chưa có kỷ niệm nào được lưu</h3><p>Những khoảnh khắc đáng nhớ (lần đầu đọc trọn một truyện, câu nói dễ thương...) sẽ được Bi cất vào đây.</p></div>`;
    return `<div class="luoi-3">
      ${ds.map((k, i) => {
        const b = App.be(k.beId);
        return `<div class="the" style="background:var(--vang-nhat);border-color:#EFD9A8">
          <div class="hang-gian" style="margin-bottom:10px">
            <span class="chip chip-vang">${I("sao", "", 14)} Kỷ niệm</span>
            <span style="font-size:12px;font-weight:700;color:var(--muc-2)" class="bang-so">${k.ngay}</span>
          </div>
          <b style="font-size:15px;display:block;margin-bottom:8px">${App.esc(k.tieuDe)}</b>
          <p style="font-size:14px;font-style:normal;color:var(--muc-2);border-left:3px solid var(--vang);padding-left:11px">"${App.esc(k.trich)}"</p>
          <div class="hang-gian" style="margin-top:13px">
            <span class="hang" style="gap:7px">${App.avatar(b, "nho")}<b style="font-size:13px">${App.esc(b.biDanh)}</b></span>
            <button class="nut nut-am nut-nho" data-action="nk-luu" data-i="${i}">${I("tai-xuong", "", 15)} Lưu về máy</button>
          </div>
        </div>`;
      }).join("")}
    </div>`;
  }

  App.dangKy("nhat-ky", {
    render: () => {
      const TAB = [["tro-chuyen", "Trò chuyện"], ["cam-xuc", "Tín hiệu cảm xúc"], ["ky-niem", "Kỷ niệm"]];
      return `
      ${App.dauTrang("Nhật ký của con", "Mỗi cuộc trò chuyện với Bi đều được kể lại trung thực cho bố mẹ.")}
      ${App.chonBe(nk.be, true, "nk-be")}
      <div class="tab-thanh" style="margin-top:16px" role="tablist">
        ${TAB.map(([id, ten]) => `<button role="tab" aria-selected="${nk.tab === id}" class="${nk.tab === id ? "mo" : ""}" data-action="nk-tab" data-tab="${id}">${ten}</button>`).join("")}
      </div>
      ${nk.tab === "tro-chuyen" ? tabTroChuyen() : nk.tab === "cam-xuc" ? tabCamXuc() : tabKyNiem()}`;
    },
  });

  Object.assign(App.hanhDong, {
    "nk-be": (el) => { nk.be = el.dataset.be; App.render(); },
    "nk-tab": (el) => { nk.tab = el.dataset.tab; App.render(); },
    "nk-luu": () => App.toast("Đã lưu kỷ niệm thành ảnh trong máy (giả lập)"),
    "nk-mo-tc": (el) => {
      const t = App.state.data.nhatKy.troChuyen.find((x) => x.id === el.dataset.id);
      const b = App.be(t.beId);
      App.moModal({
        tieuDe: t.tieuDe,
        rong: 620,
        ruot: `
          <div class="hang" style="gap:8px;margin-bottom:14px;flex-wrap:wrap">
            <span class="chip">${App.esc(b.biDanh)}</span><span class="chip">${App.esc(t.luc)}</span>
            <span class="chip">${App.esc(t.chuDe)}</span><span class="chip">${t.soLuot} lượt nói</span>
          </div>
          <div class="cum" style="gap:10px">
            ${t.noiDung.map((n) => n.ai === "bi"
              ? `<div class="hang" style="align-items:flex-start;gap:9px">
                   ${biFace({ mau: "var(--chinh)", size: 30 })}
                   <div class="bong-chat cua-bi" style="max-width:100%">${App.esc(n.loi)}</div>
                 </div>`
              : `<div class="hang" style="align-items:flex-start;gap:9px;flex-direction:row-reverse">
                   ${App.avatar(b, "nho")}
                   <div class="bong-chat" style="background:${b.mau};color:#fff;border-bottom-right-radius:7px">${App.esc(n.loi)}</div>
                 </div>`).join("")}
          </div>
          <p style="font-size:12px;color:var(--muc-2);margin-top:14px">${I("khien", "", 13)} Bản ghi đầy đủ, không cắt xén. Chỉ gia đình mình xem được.</p>`,
        chan: `<button class="nut nut-vien" data-action="dong-modal">Đóng</button>`,
      });
    },
  });
})();
