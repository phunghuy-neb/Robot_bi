/* ============================================================
   MÀN GIA ĐÌNH & QUYỀN + MÀN ROBOT (kèm luồng kết nối robot)
   ============================================================ */

(function () {
  const TEN_VAI = { chu: "Chủ gia đình", "phu-huynh": "Phụ huynh", be: "Bé" };

  /* ================= GIA ĐÌNH & QUYỀN ================= */
  App.dangKy("gia-dinh", {
    render: () => {
      const d = App.state.data;
      return `
      ${App.dauTrang("Gia đình & Quyền", "Ai thuộc về tổ ấm này, ai được xem gì. Quyền của bé mặc định khóa hết, chỉ Chủ gia đình mở được.")}

      <div class="luoi-2" style="align-items:start">
        <div class="cum">
          <section class="the" aria-label="Mã gia đình">
            <div class="tieu-de-khoi"><h2>Mã gia đình</h2></div>
            <div class="hang" style="gap:12px;flex-wrap:wrap">
              <span class="ma-lon">${d.giaDinh.ma}
                <button class="nut nut-am nut-tron nut-nho" data-action="sao-chep" data-text="${d.giaDinh.ma}" aria-label="Sao chép mã gia đình">${I("sao-chep", "", 17)}</button>
              </span>
              <p style="font-size:13px;color:var(--muc-2);flex:1;min-width:180px">Bé nhập mã này trên robot hoặc màn hình đăng nhập, chọn hình của mình rồi nhập PIN là vào được góc học tập.</p>
            </div>
          </section>

          <section class="the" aria-label="Thành viên">
            <div class="tieu-de-khoi">
              <h2>Thành viên (${d.thanhVien.length})</h2>
              <button class="xem-het nut nut-mem nut-nho" style="margin-left:auto" data-action="gd-moi">${I("cong", "", 15)} Mời người lớn</button>
            </div>
            ${d.thanhVien.map((tv) => {
              const be = tv.beId ? App.be(tv.beId) : null;
              return `<div class="bang-hang">
                ${be ? App.avatar(be) : `<span class="hinh-dai-dien" style="background:${tv.vaiTro === "chu" ? "var(--chinh)" : "var(--muc-2)"}">${App.esc(tv.ten[0])}</span>`}
                <div class="noi">
                  <b>${App.esc(tv.ten)} ${tv.trangThai === "cho-moi" ? `<span class="chip chip-cho" style="height:21px">Chờ nhận lời mời</span>` : ""}</b>
                  <span>${App.esc(tv.ghiChu)}</span>
                </div>
                <span class="chip ${tv.vaiTro === "chu" ? "chip-chinh" : tv.vaiTro === "be" ? "chip-vang" : ""}">${TEN_VAI[tv.vaiTro]}</span>
                ${tv.vaiTro === "chu"
                  ? `<span class="chip">${I("khoa", "", 13)} Cố định</span>`
                  : `<button class="nut nut-am nut-tron nut-nho" data-action="gd-menu" data-id="${tv.id}" aria-label="Tùy chọn cho ${App.esc(tv.ten)}">${I("ba-cham", "", 17)}</button>`}
              </div>`;
            }).join("")}
          </section>

          <section class="the" aria-label="Tài khoản cho bé">
            <div class="tieu-de-khoi"><h2>Tài khoản đăng nhập của bé</h2></div>
            ${d.treEm.map((b) => `
              <div class="bang-hang">
                ${App.avatar(b, "nho")}
                <div class="noi"><b>${App.esc(b.biDanh)}</b><span>${b.coTaiKhoan ? "Đã có tài khoản · đăng nhập bằng mã gia đình + PIN" : "Chưa có tài khoản"}</span></div>
                ${b.coTaiKhoan
                  ? `<button class="nut nut-am nut-nho" data-action="gd-doi-pin" data-be="${b.id}">Đổi PIN</button>`
                  : `<button class="nut nut-mem nut-nho" data-action="gd-tao-tk" data-be="${b.id}">${I("cong", "", 14)} Tạo tài khoản</button>`}
              </div>`).join("")}
          </section>
        </div>

        <section class="the" aria-label="Bé được xem gì">
          <div class="tieu-de-khoi"><h2>Bé được xem gì trên robot</h2></div>
          <div class="bang-canh-bao thuong" style="margin-bottom:14px">
            <span class="bieu-tuong">${I("khoa", "", 20)}</span>
            <div><b>Mặc định Bi khóa tất cả</b><p>Chỉ Chủ gia đình mở được từng quyền. Áp dụng chung cho mọi bé trong nhà.</p></div>
          </div>
          ${d.quyenCuaBe.map((q) => `
            <div class="bang-hang" style="align-items:flex-start">
              <div class="noi"><b>${App.esc(q.ten)}</b><span>${App.esc(q.moTa)}</span></div>
              <label class="cong-tac" style="margin-top:3px">
                <input type="checkbox" ${q.bat ? "checked" : ""} data-quyen="${q.id}" aria-label="${App.esc(q.ten)}">
                <span class="vet"></span>
              </label>
            </div>`).join("")}
          <p style="font-size:12.5px;color:var(--muc-2);margin-top:12px">${I("khien", "", 14)} Nguyên tắc của Bi: quyền nào chưa bật thì bé hỏi Bi cũng chỉ nhận câu trả lời "con nhờ bố mẹ mở giúp nhé".</p>
        </section>
      </div>`;
    },
    mount: () => {
      document.querySelectorAll("[data-quyen]").forEach((o) => {
        o.addEventListener("change", () => {
          const q = App.state.data.quyenCuaBe.find((x) => x.id === o.dataset.quyen);
          q.bat = o.checked;
          App.toast(q.bat ? `Đã mở: ${q.ten}` : `Đã khóa lại: ${q.ten}`);
        });
      });
    },
  });

  Object.assign(App.hanhDong, {
    "gd-moi": () => {
      App.moModal({
        tieuDe: "Mời người lớn vào gia đình",
        ruot: `
          <div class="truong"><label for="moi-ten">Tên gọi trong nhà</label><input class="o-nhap" id="moi-ten" placeholder="vd: Bà Nội, Dì Ngọc"></div>
          <div class="truong"><label for="moi-lh">Email hoặc số điện thoại</label><input class="o-nhap" id="moi-lh" placeholder="vd: ba.noi@gmail.com"></div>
          <p class="goi-y-chu">Người được mời sẽ vào vai Phụ huynh: xem được mọi thứ, nhưng không sửa được quyền của bé.</p>`,
        chan: `<button class="nut nut-vien" data-action="dong-modal">Thôi</button>
               <button class="nut nut-chinh" data-action="gd-moi-gui">${I("gui", "", 16)} Gửi lời mời</button>`,
      });
    },
    "gd-moi-gui": () => {
      const ten = document.getElementById("moi-ten").value.trim() || "Người thân";
      App.state.data.thanhVien.push({ id: "tv" + Date.now(), ten, vaiTro: "phu-huynh", trangThai: "cho-moi", ghiChu: "Đã gửi lời mời hôm nay" });
      App.dongModal();
      App.toast(`Đã gửi lời mời tới ${ten} (giả lập)`);
      App.render();
    },
    "gd-menu": (el) => {
      const tv = App.state.data.thanhVien.find((x) => x.id === el.dataset.id);
      App.moModal({
        tieuDe: `Tùy chọn: ${tv.ten}`,
        ruot: `
          <div class="truong">
            <label for="vai-moi">Vai trong gia đình</label>
            <select class="o-nhap" id="vai-moi">
              <option value="phu-huynh" ${tv.vaiTro === "phu-huynh" ? "selected" : ""}>Phụ huynh (người lớn)</option>
              <option value="be" ${tv.vaiTro === "be" ? "selected" : ""}>Bé</option>
            </select>
          </div>
          <p class="goi-y-chu">Đổi vai có hiệu lực ngay. Vai Bé chỉ dùng được mã gia đình + PIN.</p>`,
        chan: `<button class="nut nut-vien" data-action="gd-go" data-id="${tv.id}">${I("thung", "", 15)} Gỡ khỏi gia đình</button>
               <button class="nut nut-chinh" data-action="gd-doi-vai" data-id="${tv.id}">Lưu vai mới</button>`,
      });
    },
    "gd-doi-vai": (el) => {
      const tv = App.state.data.thanhVien.find((x) => x.id === el.dataset.id);
      tv.vaiTro = document.getElementById("vai-moi").value;
      App.dongModal();
      App.toast(`${tv.ten} giờ là ${TEN_VAI[tv.vaiTro]}`);
      App.render();
    },
    "gd-go": (el) => {
      const ds = App.state.data.thanhVien;
      const tv = ds.find((x) => x.id === el.dataset.id);
      App.dongModal();
      App.hoi(`Gỡ ${tv.ten}?`, `${App.esc(tv.ten)} sẽ không còn vào được ${App.esc(App.state.data.giaDinh.ten)} nữa. Có thể mời lại bất cứ lúc nào.`, "Gỡ khỏi gia đình", () => {
        ds.splice(ds.indexOf(tv), 1);
        App.toast(`Đã gỡ ${tv.ten} khỏi gia đình`);
        App.render();
      });
    },
    "gd-tao-tk": (el) => {
      const b = App.be(el.dataset.be);
      App.moModal({
        tieuDe: `Tạo tài khoản cho ${b.biDanh}`,
        ruot: `
          <div class="the-lom" style="margin-bottom:14px">
            <div class="hang" style="gap:11px">${App.avatar(b)}<div><b>${App.esc(b.biDanh)}</b><br><span style="font-size:12.5px;color:var(--muc-2)">${b.tuoi} tuổi · ${App.esc(b.lop)}</span></div></div>
          </div>
          <div class="truong">
            <label for="tk-pin">Đặt PIN 4 số cho bé</label>
            <div style="position:relative">
              <input class="o-nhap" id="tk-pin" type="password" inputmode="numeric" maxlength="4" placeholder="••••" style="letter-spacing:.4em;font-weight:800;padding-right:48px">
              <button type="button" class="nut nut-am nut-tron nut-nho" data-action="auth-mat" data-o="tk-pin" aria-label="Hiện PIN" style="position:absolute;right:7px;top:6px">${I("mat", "", 18)}</button>
            </div>
            <span class="goi-y-chu">Chọn số bé dễ nhớ nhưng đừng dùng ngày sinh.</span>
          </div>
          <div class="the-lom">
            <b style="font-size:13px">Cách bé đăng nhập trên robot:</b>
            <ol style="font-size:13px;color:var(--muc-2);margin:6px 0 0 18px;display:grid;gap:3px">
              <li>Nhập mã gia đình <b class="bang-so">${App.state.data.giaDinh.ma}</b></li>
              <li>Chọn hình của ${App.esc(b.biDanh)}</li>
              <li>Nhập PIN vừa đặt</li>
            </ol>
          </div>`,
        chan: `<button class="nut nut-vien" data-action="dong-modal">Thôi</button>
               <button class="nut nut-chinh" data-action="gd-tao-tk-gui" data-be="${b.id}">Tạo tài khoản</button>`,
      });
    },
    "gd-tao-tk-gui": (el) => {
      const pin = document.getElementById("tk-pin").value;
      if (!/^\d{4}$/.test(pin)) { document.getElementById("tk-pin").classList.add("loi"); return; }
      const b = App.be(el.dataset.be);
      b.coTaiKhoan = true;
      App.state.data.thanhVien.push({ id: "tv" + Date.now(), ten: b.biDanh, vaiTro: "be", trangThai: "hoat-dong", beId: b.id, ghiChu: "Đăng nhập bằng mã gia đình + PIN" });
      App.dongModal();
      App.toast(`${b.biDanh} đã có tài khoản. Bé đăng nhập được ngay trên robot.`);
      App.render();
    },
    "gd-doi-pin": (el) => {
      const b = App.be(el.dataset.be);
      App.moModal({
        tieuDe: `Đổi PIN của ${b.biDanh}`,
        ruot: `<div class="truong">
            <label for="pin-moi">PIN mới (4 số)</label>
            <input class="o-nhap" id="pin-moi" type="password" inputmode="numeric" maxlength="4" placeholder="••••" style="letter-spacing:.4em;font-weight:800">
          </div>`,
        chan: `<button class="nut nut-vien" data-action="dong-modal">Thôi</button>
               <button class="nut nut-chinh" data-action="gd-doi-pin-gui">Lưu PIN mới</button>`,
      });
    },
    "gd-doi-pin-gui": () => {
      const pin = document.getElementById("pin-moi").value;
      if (!/^\d{4}$/.test(pin)) { document.getElementById("pin-moi").classList.add("loi"); return; }
      App.dongModal();
      App.toast("Đã đổi PIN. Nhớ nói nhỏ cho bé thôi nhé!");
    },
  });

  /* ================= ROBOT ================= */
  const wz = { buoc: 0, ten: "", beId: null };

  function theRobot(r) {
    const be = App.be(r.beId);
    return `<article class="the" aria-label="Robot ${App.esc(r.ten)}">
      <div class="hang" style="gap:13px;margin-bottom:13px">
        ${biFace({ mau: be ? be.mau : "var(--chinh)", size: 52, bieuCam: r.dangSac ? "ngu" : "vui", nhay: !r.dangSac })}
        <div style="flex:1">
          <b style="font-size:16px">${App.esc(r.ten)}</b>
          <br><span style="font-size:12px;color:var(--muc-2)" class="bang-so">SN ${r.sn}</span>
        </div>
        <span class="chip ${r.tamDung ? "chip-cho" : r.online ? "chip-tot" : ""}">
          ${r.tamDung ? "Tạm dừng" : r.dangSac ? "Đang sạc" : r.online ? "Hoạt động" : "Ngoại tuyến"}
        </span>
      </div>

      <div class="bang-hang" style="border-top:1px solid var(--vien)">
        <span style="color:var(--muc-2)">${I("nguoi", "", 17)}</span>
        <div class="noi"><b>Robot của ${be ? App.esc(be.biDanh) : "…"}</b><span>Mỗi robot gắn với một bé</span></div>
        <button class="nut nut-am nut-nho" data-action="rb-doi-be" data-id="${r.id}">Đổi bé</button>
      </div>
      <div class="bang-hang">
        <span style="color:var(--muc-2)">${I("pin", "", 17)}</span>
        <div class="noi" style="display:flex;align-items:center;gap:10px">
          <div class="thanh" style="flex:1"><i style="width:${r.pin}%;${r.pin <= 20 ? "background:var(--canh-bao)" : ""}"></i></div>
          <b class="bang-so" style="font-size:13px">${r.pin}%</b>
        </div>
        ${r.pin < 40 && !r.dangSac ? `<span class="chip chip-cho">Nên sạc</span>` : ""}
      </div>
      <div class="bang-hang">
        <span style="color:var(--muc-2)">${I("wifi", "", 17)}</span>
        <div class="noi"><b>${App.esc(r.wifi.ten)}</b><span>Tín hiệu ${App.esc(r.wifi.tinHieu)} (${r.wifi.dbm} dBm) · ${App.esc(r.viTri)}</span></div>
        <button class="nut nut-am nut-nho" data-action="rb-wifi" data-id="${r.id}">Đổi WiFi</button>
      </div>
      <div class="bang-hang">
        <span style="color:var(--muc-2)">${I("lam-moi", "", 17)}</span>
        <div class="noi"><b>Firmware ${r.firmware}</b><span>${r.coCapNhat ? `Có bản mới ${r.banMoi}` : "Đang là bản mới nhất"}</span></div>
        ${r.coCapNhat ? `<button class="nut nut-mem nut-nho" data-action="rb-cap-nhat" data-id="${r.id}">Cập nhật</button>` : `<span class="chip chip-tot">${I("kiem", "", 13)} Mới nhất</span>`}
      </div>

      <div class="hang" style="gap:8px;margin-top:13px;flex-wrap:wrap">
        <button class="nut nut-vien nut-nho" data-action="rb-tim" data-id="${r.id}">${I("loa", "", 15)} Tìm robot</button>
        <button class="nut nut-vien nut-nho" data-action="rb-tam-dung" data-id="${r.id}">${I(r.tamDung ? "phat" : "tam-dung", "", 15)} ${r.tamDung ? "Chạy lại" : "Tạm dừng"}</button>
        <span style="flex:1"></span>
        <button class="nut nut-am nut-nho" data-action="rb-go" data-id="${r.id}">${I("thung", "", 15)} Gỡ ghép</button>
      </div>
    </article>`;
  }

  App.dangKy("robot", {
    render: () => {
      const d = App.state.data;
      const hm = d.goi.hanMuc.find((h) => h.ten === "Robot ghép nối");
      return `
      ${App.dauTrang("Robot của nhà mình", `Đang dùng ${d.robots.length}/${hm.tong} robot trong gói ${App.esc(d.goi.ten)}. Mỗi robot gắn với một bé.`,
        `<button class="nut nut-chinh" data-action="rb-ket-noi">${I("qr", "", 17)} Kết nối robot mới</button>`)}
      <div class="luoi-2" style="align-items:start">
        ${d.robots.map(theRobot).join("")}
        <button class="the the-bam" style="border-style:dashed;display:grid;place-items:center;min-height:220px;text-align:center" data-action="rb-ket-noi">
          <div>
            ${biFace({ mau: "var(--vien-2)", net: "#fff", size: 56, bieuCam: "cham" })}
            <b style="display:block;margin-top:10px">Kết nối robot mới</b>
            <span style="font-size:13px;color:var(--muc-2)">Quét mã QR dưới đế robot là xong</span>
          </div>
        </button>
      </div>`;
    },
    mount: (thamSo) => {
      if (thamSo && thamSo[0] === "ket-noi") {
        history.replaceState(null, "", "#/robot");
        App.hanhDong["rb-ket-noi"]();
      }
    },
  });

  function veWizard() {
    const d = App.state.data;
    const cham = `<div class="buoc-cham">${[1, 2, 3].map((i) => `<i class="${wz.buoc >= i ? "xong" : ""}"></i>`).join("")}</div>`;
    if (wz.buoc === 1) {
      App.moModal({
        tieuDe: "Kết nối robot mới",
        ruot: `${cham}
          <div class="khung-qr">
            <span class="goc g1"></span><span class="goc g2"></span><span class="goc g3"></span><span class="goc g4"></span>
            <span class="tia-quet"></span>
            ${I("qr", "", 64)}
          </div>
          <p style="text-align:center;font-size:13.5px;color:var(--muc-2);margin-top:14px">Lật đế robot lên, đưa mã QR vào khung. Bi sẽ tự nhận ra bạn ấy.</p>`,
      });
      setTimeout(() => { if (wz.buoc === 1) { wz.buoc = 2; wz.ten = d.robotMoi.tenGoiY; veWizard(); } }, 2300);
    } else if (wz.buoc === 2) {
      App.moModal({
        tieuDe: "Tìm thấy một bạn Bi!",
        ruot: `${cham}
          <div style="text-align:center;margin-bottom:14px">
            ${biFace({ mau: "var(--chinh)", size: 74, bieuCam: "vui", nhay: true })}
            <p style="margin-top:8px"><span class="chip chip-tot">${I("kiem", "", 13)} Robot Bi · <span class="bang-so">SN ${d.robotMoi.sn}</span></span></p>
          </div>
          <div class="truong">
            <label for="wz-ten">Đặt tên cho robot</label>
            <input class="o-nhap" id="wz-ten" value="${App.esc(wz.ten)}" placeholder="vd: Bi Kem">
            <span class="goi-y-chu">Nhà mình đang có Bi Sữa và Bi Đậu, đặt tên cùng bộ cho vui nhé.</span>
          </div>`,
        chan: `<button class="nut nut-vien" data-action="rb-wz-huy">Thôi</button>
               <button class="nut nut-chinh" data-action="rb-wz-b3">Tiếp: chọn bé ${I("phai", "", 15)}</button>`,
      });
    } else if (wz.buoc === 3) {
      App.moModal({
        tieuDe: `Robot này của bé nào?`,
        ruot: `${cham}
          <div class="luoi-3" style="gap:10px">
            ${d.treEm.map((b) => {
              const daCo = !!App.robotCuaBe(b.id);
              return `<button class="the-ho-so" style="${wz.beId === b.id ? "border-color:var(--chinh);box-shadow:var(--bong-2)" : ""}" data-action="rb-wz-chon-be" data-be="${b.id}">
                <span class="hinh-dai-dien to" style="background:${b.mau}">${App.esc(b.biDanh[0])}</span>
                ${App.esc(b.biDanh)}
                <small>${daCo ? "đã có robot" : "chưa có robot"}</small>
                ${!daCo ? `<span class="chip chip-vang" style="height:21px">${I("lap-lanh", "", 12)} Nên chọn</span>` : ""}
              </button>`;
            }).join("")}
          </div>`,
        chan: `<button class="nut nut-vien" data-action="rb-wz-huy">Thôi</button>
               <button class="nut nut-chinh" data-action="rb-wz-xong" ${wz.beId ? "" : "disabled"}>Hoàn tất kết nối</button>`,
      });
    } else if (wz.buoc === 4) {
      const b = App.be(wz.beId);
      App.moModal({
        tieuDe: "Kết nối thành công!",
        ruot: `
          <div style="text-align:center;padding:8px 0 4px">
            ${biFace({ mau: b.mau, size: 92, bieuCam: "vui", nhay: true })}
            <h3 style="margin-top:12px;font-size:18px">${App.esc(wz.ten)} đã về đội của ${App.esc(b.biDanh)}!</h3>
            <p style="color:var(--muc-2);font-size:13.5px;margin-top:6px">Robot sẽ tự cập nhật phần mềm rồi chào ${App.esc(b.biDanh)} bằng tên. Bố mẹ xem được camera ngay ở mục Quan sát.</p>
          </div>`,
        chan: `<a class="nut nut-chinh" href="#/quan-sat" data-action="dong-modal-di">${I("camera", "", 16)} Mở Quan sát</a>
               <button class="nut nut-vien" data-action="dong-modal">Để sau</button>`,
      });
    }
  }

  Object.assign(App.hanhDong, {
    "rb-ket-noi": () => {
      const d = App.state.data;
      const hm = d.goi.hanMuc.find((h) => h.ten === "Robot ghép nối");
      if (d.robots.length >= hm.tong) {
        App.toast("Gói hiện tại đã dùng hết chỗ robot. Xem mục Gói & Tài khoản nhé.");
        return;
      }
      wz.buoc = 1; wz.beId = null; veWizard();
    },
    "rb-wz-huy": () => { wz.buoc = 0; App.dongModal(); },
    "rb-wz-b3": () => { wz.ten = document.getElementById("wz-ten").value.trim() || "Bi Kem"; wz.buoc = 3; veWizard(); },
    "rb-wz-chon-be": (el) => { wz.beId = el.dataset.be; veWizard(); },
    "rb-wz-xong": () => {
      const d = App.state.data;
      d.robots.push({
        id: "rb" + Date.now(), ten: wz.ten, sn: d.robotMoi.sn, beId: wz.beId,
        pin: 68, dangSac: false, online: true, viTri: "Phòng khách", tamDung: false,
        wifi: { ten: "MayHome_5G", tinHieu: "Tốt", dbm: -52 }, firmware: "2.4.1", coCapNhat: false,
        mic: true, loa: true, camera: true, onlineHomNayPhut: 0,
      });
      App.render();
      wz.buoc = 4; veWizard();
    },
    "rb-doi-be": (el) => {
      const r = App.robot(el.dataset.id);
      App.moModal({
        tieuDe: `${r.ten} sẽ là robot của bé nào?`,
        ruot: `<div class="luoi-3" style="gap:10px">
          ${App.state.data.treEm.map((b) => `
            <button class="the-ho-so" data-action="rb-doi-be-gui" data-id="${r.id}" data-be="${b.id}" style="${r.beId === b.id ? "border-color:var(--chinh)" : ""}">
              <span class="hinh-dai-dien to" style="background:${b.mau}">${App.esc(b.biDanh[0])}</span>
              ${App.esc(b.biDanh)}<small>${App.robotCuaBe(b.id) ? "đã có robot" : "chưa có robot"}</small>
            </button>`).join("")}
        </div>`,
      });
    },
    "rb-doi-be-gui": (el) => {
      const r = App.robot(el.dataset.id);
      r.beId = el.dataset.be;
      App.dongModal();
      App.toast(`${r.ten} giờ là robot của ${App.be(r.beId).biDanh}`);
      App.render();
    },
    "rb-wifi": (el) => {
      const r = App.robot(el.dataset.id);
      App.moModal({
        tieuDe: `Đổi WiFi cho ${r.ten}`,
        ruot: `
          <p class="goi-y-chu" style="margin-bottom:10px">Các mạng ${r.ten} đang bắt được:</p>
          <div class="cum" style="gap:8px;margin-bottom:14px" role="radiogroup" aria-label="Chọn mạng WiFi">
            ${[["MayHome_5G", "Tốt"], ["MayHome_2.4G", "Khá"], ["TangTret_Guest", "Yếu"]].map(([ten, manh], i) => `
              <label class="the-lom" style="display:flex;gap:11px;align-items:center;cursor:pointer">
                <input type="radio" name="wifi-chon" value="${ten}" ${i === 0 ? "checked" : ""} style="accent-color:var(--chinh);width:18px;height:18px">
                ${I("wifi", "", 17)}<b style="flex:1;font-size:13.5px">${ten}</b>
                <span class="chip">${manh}</span>
              </label>`).join("")}
          </div>
          <div class="truong">
            <label for="wifi-mk">Mật khẩu WiFi</label>
            <input class="o-nhap" id="wifi-mk" type="password" placeholder="Nhập mật khẩu mạng">
          </div>
          <div id="wifi-trang-thai"></div>`,
        chan: `<button class="nut nut-vien" data-action="dong-modal">Thôi</button>
               <button class="nut nut-chinh" data-action="rb-wifi-gui" data-id="${r.id}" id="nut-wifi">Kết nối</button>`,
      });
    },
    "rb-wifi-gui": (el) => {
      const r = App.robot(el.dataset.id);
      const ten = document.querySelector("input[name=wifi-chon]:checked").value;
      const nut = document.getElementById("nut-wifi");
      nut.disabled = true;
      document.getElementById("wifi-trang-thai").innerHTML = `<div class="hang" style="gap:9px;color:var(--muc-2);font-size:13px"><span class="xuong" style="width:18px;height:18px;border-radius:50%"></span> Đang kết nối ${App.esc(ten)}...</div>`;
      setTimeout(() => {
        r.wifi = { ten, tinHieu: "Tốt", dbm: -50 };
        App.dongModal();
        App.toast(`${r.ten} đã nối vào ${ten}`);
        App.render();
      }, 1400);
    },
    "rb-cap-nhat": (el) => {
      const r = App.robot(el.dataset.id);
      r.firmware = r.banMoi; r.coCapNhat = false;
      App.toast(`${r.ten} sẽ tự cập nhật lên ${r.firmware} lúc 02:00 đêm nay`);
      App.render();
    },
    "rb-tim": (el) => App.toast(`${App.robot(el.dataset.id).ten} đang kêu "bíp bíp" và nháy đèn để bố mẹ tìm`),
    "rb-tam-dung": (el) => {
      const r = App.robot(el.dataset.id);
      r.tamDung = !r.tamDung;
      App.toast(r.tamDung ? `${r.ten} tạm dừng, đứng yên chờ bố mẹ` : `${r.ten} hoạt động trở lại`);
      App.render();
    },
    "rb-go": (el) => {
      const d = App.state.data;
      const r = App.robot(el.dataset.id);
      App.hoi(`Gỡ ghép ${r.ten}?`, `${App.esc(r.ten)} sẽ rời khỏi tài khoản gia đình và ${App.esc(App.be(r.beId).biDanh)} tạm thời không có robot. Dữ liệu học của bé vẫn được giữ nguyên.`, "Gỡ ghép robot", () => {
        d.robots.splice(d.robots.indexOf(r), 1);
        App.toast(`Đã gỡ ${r.ten} khỏi gia đình`);
        App.render();
      });
    },
  });
})();
