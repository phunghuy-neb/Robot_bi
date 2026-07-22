/* ============================================================
   MÀN CÀI ĐẶT (hồ sơ trẻ, giờ giấc, nội dung & an toàn,
   bảo mật 2FA + mã khôi phục, phiên đăng nhập) + MÀN GÓI
   ============================================================ */

(function () {
  /* ================= CÀI ĐẶT ================= */
  App.dangKy("cai-dat", {
    render: () => {
      const d = App.state.data;
      return `
      ${App.dauTrang("Cài đặt", "Mọi thứ vận hành của gia đình: hồ sơ các bé, giờ giấc, an toàn nội dung và bảo mật tài khoản.")}

      <div class="cum">
        <section class="the" aria-label="Hồ sơ trẻ">
          <div class="tieu-de-khoi">
            <h2>Hồ sơ các bé</h2>
            <button class="xem-het nut nut-mem nut-nho" style="margin-left:auto" data-action="cd-ho-so" data-be="">${I("cong", "", 15)} Thêm hồ sơ</button>
          </div>
          ${d.treEm.map((b) => `
            <div class="bang-hang">
              ${App.avatar(b)}
              <div class="noi">
                <b>${App.esc(b.biDanh)} · ${App.esc(b.ten)}</b>
                <span>${b.tuoi} tuổi · ${App.esc(b.lop)}${b.soThich.length ? " · thích " + b.soThich.map(App.esc).join(", ") : ""}</span>
              </div>
              <button class="nut nut-am nut-nho" data-action="cd-ho-so" data-be="${b.id}">${I("but", "", 15)} Sửa</button>
              <button class="nut nut-am nut-tron nut-nho" data-action="cd-xoa-ho-so" data-be="${b.id}" aria-label="Xóa hồ sơ ${App.esc(b.biDanh)}">${I("thung", "", 15)}</button>
            </div>`).join("")}
        </section>

        <section class="the" aria-label="Giờ hoạt động và giấc ngủ">
          <div class="tieu-de-khoi"><h2>Giờ hoạt động & giấc ngủ</h2></div>
          <p style="font-size:13px;color:var(--muc-2);margin-bottom:14px">Ngoài khung giờ hoạt động, Bi im lặng và không nhận lệnh của bé. Đến giờ ngủ, Bi chúc ngủ ngon rồi tự tắt tiếng.</p>
          <div class="luoi-3">
            ${d.treEm.map((b) => `
              <div class="the-lom">
                <div class="hang" style="gap:9px;margin-bottom:11px">${App.avatar(b, "nho")}<b>${App.esc(b.biDanh)}</b></div>
                <div class="truong" style="margin-bottom:10px">
                  <label for="gio-tu-${b.id}">Bi hoạt động từ - đến</label>
                  <div class="hang" style="gap:7px">
                    <input class="o-nhap" style="height:40px" type="time" id="gio-tu-${b.id}" value="${b.gioHoatDong.tu}" data-gio="${b.id}|tu" aria-label="Giờ bắt đầu của ${App.esc(b.biDanh)}">
                    <input class="o-nhap" style="height:40px" type="time" value="${b.gioHoatDong.den}" data-gio="${b.id}|den" aria-label="Giờ kết thúc của ${App.esc(b.biDanh)}">
                  </div>
                </div>
                <div class="truong" style="margin-bottom:10px">
                  <label for="gio-ngu-${b.id}">Giờ đi ngủ</label>
                  <input class="o-nhap" style="height:40px" type="time" id="gio-ngu-${b.id}" value="${b.gioNgu}" data-gio="${b.id}|ngu">
                </div>
                <div class="hang-gian">
                  <span style="font-size:13px;font-weight:700">${I("trang", "", 15)} Nghỉ trưa yên tĩnh</span>
                  <label class="cong-tac"><input type="checkbox" ${b.nguTrua ? "checked" : ""} data-ngu-trua="${b.id}" aria-label="Nghỉ trưa yên tĩnh cho ${App.esc(b.biDanh)}"><span class="vet"></span></label>
                </div>
              </div>`).join("")}
          </div>
        </section>

        <section class="the" aria-label="Nội dung và an toàn">
          <div class="tieu-de-khoi"><h2>Nội dung & an toàn</h2></div>
          <div class="luoi-3">
            ${d.treEm.map((b) => `
              <div class="the-lom">
                <div class="hang" style="gap:9px;margin-bottom:11px">${App.avatar(b, "nho")}<b>${App.esc(b.biDanh)}</b></div>
                <div class="truong" style="margin-bottom:10px">
                  <label for="loc-${b.id}">Bộ lọc nội dung theo tuổi</label>
                  <select class="o-nhap" style="height:40px" id="loc-${b.id}" data-loc-tuoi="${b.id}">
                    ${["3-5 tuổi", "6-8 tuổi", "9-12 tuổi", "13-18 tuổi"].map((l) => `<option ${b.locTuoi === l ? "selected" : ""}>${l}</option>`).join("")}
                  </select>
                </div>
                <div class="truong" style="margin-bottom:4px">
                  <label>Giới hạn mỗi ngày</label>
                  <div class="hang" style="gap:9px">
                    <button class="nut nut-vien nut-tron nut-nho" data-action="cd-phut" data-be="${b.id}" data-doi="-15" aria-label="Giảm 15 phút">-</button>
                    <b class="bang-so" style="min-width:74px;text-align:center">${b.gioiHanPhut} phút</b>
                    <button class="nut nut-vien nut-tron nut-nho" data-action="cd-phut" data-be="${b.id}" data-doi="15" aria-label="Tăng 15 phút">+</button>
                  </div>
                </div>
                <div class="hang" style="gap:6px;flex-wrap:wrap;margin-top:9px">
                  ${b.chuDeTranh.map((c) => `<span class="chip">${App.esc(c)} <button data-action="cd-bo-chu-de" data-be="${b.id}" data-cd="${App.esc(c)}" aria-label="Bỏ chủ đề ${App.esc(c)}" style="display:inline-flex">${I("dong", "", 12)}</button></span>`).join("")}
                  <button class="chip chip-chinh" style="cursor:pointer" data-action="cd-them-chu-de" data-be="${b.id}">${I("cong", "", 12)} Chủ đề tránh</button>
                </div>
              </div>`).join("")}
          </div>
        </section>

        <section class="the" aria-label="Bảo mật">
          <div class="tieu-de-khoi"><h2>Bảo mật tài khoản</h2></div>
          <div class="bang-hang" style="border-top:0">
            <span style="color:var(--muc-2)">${I("khoa", "", 18)}</span>
            <div class="noi"><b>Mật khẩu đăng nhập</b><span>Đổi định kỳ cho an toàn</span></div>
            <button class="nut nut-vien nut-nho" data-action="cd-doi-mk">Đổi mật khẩu</button>
          </div>
          <div class="bang-hang" style="align-items:flex-start">
            <span style="color:var(--muc-2)">${I("khien-kiem", "", 18)}</span>
            <div class="noi">
              <b>Xác minh 2 bước (tùy chọn)</b>
              <span>Thêm một lớp khóa: đăng nhập cần thêm mã 6 số từ ứng dụng xác thực, kèm 8 mã khôi phục dự phòng.</span>
              ${d.baoMat.xacMinh2Buoc ? `<div style="margin-top:8px" class="hang"><span class="chip chip-tot">${I("kiem", "", 13)} Đang bật</span>
                <button class="nut nut-am nut-nho" data-action="cd-xem-ma">Xem mã khôi phục</button></div>` : ""}
            </div>
            ${d.baoMat.xacMinh2Buoc
              ? `<button class="nut nut-vien nut-nho" data-action="cd-tat-2fa">Tắt</button>`
              : `<button class="nut nut-mem nut-nho" data-action="cd-bat-2fa">Bật xác minh 2 bước</button>`}
          </div>
          <div class="bang-hang" style="align-items:flex-start">
            <span style="color:var(--muc-2)">${I("mat", "", 18)}</span>
            <div class="noi">
              <b>Phiên đang đăng nhập</b>
              ${d.baoMat.phien.map((s) => `<span style="display:block">${App.esc(s.thietBi)} · ${s.hienTai ? `<b style="color:var(--tot)">${App.esc(s.luc)}</b>` : App.esc(s.luc)}</span>`).join("")}
            </div>
            <button class="nut nut-vien nut-nho" data-action="cd-thoat-khac">Đăng xuất máy khác</button>
          </div>
        </section>

        <div class="luoi-3">
          <a class="the the-bam" href="#/robot" style="display:flex;gap:12px;align-items:center">
            ${I("wifi", "", 22)}<div><b>Robot & WiFi</b><br><span style="font-size:12.5px;color:var(--muc-2)">Đổi mạng, cập nhật, gỡ ghép</span></div>
            <span style="margin-left:auto">${I("phai", "", 18)}</span>
          </a>
          <a class="the the-bam" href="#/goi" style="display:flex;gap:12px;align-items:center">
            ${I("goi", "", 22)}<div><b>Gói & Tài khoản</b><br><span style="font-size:12.5px;color:var(--muc-2)">Hạn mức đang dùng</span></div>
            <span style="margin-left:auto">${I("phai", "", 18)}</span>
          </a>
          <button class="the the-bam" data-action="cd-dat-lai" style="display:flex;gap:12px;align-items:center;text-align:left">
            ${I("lam-moi", "", 22)}<div><b>Đặt lại dữ liệu demo</b><br><span style="font-size:12.5px;color:var(--muc-2)">Trả mọi thứ về ban đầu</span></div>
          </button>
        </div>
      </div>`;
    },
    mount: () => {
      document.querySelectorAll("[data-gio]").forEach((o) => o.addEventListener("change", () => {
        const [beId, loai] = o.dataset.gio.split("|");
        const b = App.be(beId);
        if (loai === "ngu") b.gioNgu = o.value; else b.gioHoatDong[loai] = o.value;
        App.toast(`Đã lưu giờ mới cho ${b.biDanh}`);
      }));
      document.querySelectorAll("[data-ngu-trua]").forEach((o) => o.addEventListener("change", () => {
        const b = App.be(o.dataset.nguTrua);
        b.nguTrua = o.checked;
        App.toast(o.checked ? `Bi sẽ giữ yên tĩnh giờ trưa cho ${b.biDanh}` : `Đã tắt nghỉ trưa yên tĩnh của ${b.biDanh}`);
      }));
      document.querySelectorAll("[data-loc-tuoi]").forEach((o) => o.addEventListener("change", () => {
        const b = App.be(o.dataset.locTuoi);
        b.locTuoi = o.value;
        App.toast(`Bộ lọc của ${b.biDanh}: ${o.value}`);
      }));
    },
  });

  /* ---------- Hành động Cài đặt ---------- */
  const cd2fa = { buoc: 0 };

  function veModal2fa() {
    const d = App.state.data;
    const cham = `<div class="buoc-cham">${[1, 2, 3].map((i) => `<i class="${cd2fa.buoc >= i ? "xong" : ""}"></i>`).join("")}</div>`;
    if (cd2fa.buoc === 1) {
      App.moModal({
        tieuDe: "Bật xác minh 2 bước",
        ruot: `${cham}
          <div class="cum" style="gap:12px">
            <div class="hang" style="align-items:flex-start;gap:11px">${I("khien-kiem", "", 22)}<p style="font-size:14px;color:var(--muc-2)"><b style="color:var(--muc)">Vì sao nên bật?</b> Nếu lộ mật khẩu, kẻ xấu vẫn không vào được nơi lưu nhật ký và camera của các con.</p></div>
            <div class="hang" style="align-items:flex-start;gap:11px">${I("dien-thoai", "", 22)}<p style="font-size:14px;color:var(--muc-2)"><b style="color:var(--muc)">Cần gì?</b> Một ứng dụng xác thực trên điện thoại (Google Authenticator, 1Password...).</p></div>
          </div>`,
        chan: `<button class="nut nut-vien" data-action="dong-modal">Để sau</button>
               <button class="nut nut-chinh" data-action="cd-2fa-b2">Bắt đầu ${I("phai", "", 15)}</button>`,
      });
    } else if (cd2fa.buoc === 2) {
      App.moModal({
        tieuDe: "Quét mã bằng ứng dụng xác thực",
        ruot: `${cham}
          <div style="text-align:center;margin-bottom:14px">
            <span style="display:inline-grid;place-items:center;width:150px;height:150px;background:var(--the);border:1.5px solid var(--vien-2);border-radius:16px">${I("qr", "", 92)}</span>
            <p style="font-size:12px;color:var(--muc-2);margin-top:8px" class="bang-so">Hoặc nhập tay: BIAPP-${d.giaDinh.ma}-2FA</p>
          </div>
          <div class="truong">
            <label for="ma-2fa">Nhập mã 6 số từ ứng dụng</label>
            <input class="o-nhap" id="ma-2fa" inputmode="numeric" maxlength="6" placeholder="000000" style="letter-spacing:.35em;font-weight:800;text-align:center;font-size:19px">
          </div>`,
        chan: `<button class="nut nut-vien" data-action="dong-modal">Hủy</button>
               <button class="nut nut-chinh" data-action="cd-2fa-b3">Xác nhận mã</button>`,
      });
    } else if (cd2fa.buoc === 3) {
      App.moModal({
        tieuDe: "Cất kỹ 8 mã khôi phục",
        ruot: `${cham}
          <p style="font-size:13.5px;color:var(--muc-2);margin-bottom:12px">Mất điện thoại vẫn vào được tài khoản bằng 1 trong 8 mã này. Mỗi mã dùng được một lần.</p>
          <div class="luoi-ma">${d.baoMat.maKhoiPhuc.map((m) => `<code>${m}</code>`).join("")}</div>
          <div class="hang" style="gap:9px;margin-top:12px">
            <button class="nut nut-vien nut-nho" data-action="sao-chep" data-text="${d.baoMat.maKhoiPhuc.join(" ")}">${I("sao-chep", "", 15)} Chép tất cả</button>
            <button class="nut nut-vien nut-nho" data-action="cd-tai-ma">${I("tai-xuong", "", 15)} Tải tệp .txt</button>
          </div>
          <label class="hang" style="gap:9px;margin-top:14px;cursor:pointer">
            <input type="checkbox" id="da-cat-ma" style="width:19px;height:19px;accent-color:var(--chinh)">
            <span style="font-size:13.5px">Tôi đã cất các mã này ở nơi an toàn</span>
          </label>`,
        chan: `<button class="nut nut-chinh" data-action="cd-2fa-xong">Hoàn tất, bật bảo vệ</button>`,
      });
    }
  }

  Object.assign(App.hanhDong, {
    "cd-ho-so": (el) => {
      const b = el.dataset.be ? App.be(el.dataset.be) : null;
      if (!b && App.state.data.treEm.length >= 3) {
        App.toast("Gói Bi Gia Đình tối đa 3 hồ sơ bé. Xem mục Gói & Tài khoản nhé.");
        return;
      }
      App.moModal({
        tieuDe: b ? `Sửa hồ sơ ${b.biDanh}` : "Thêm hồ sơ bé",
        ruot: `
          <div class="luoi-2" style="gap:0 12px">
            <div class="truong"><label for="hs-ten">Họ tên đầy đủ</label><input class="o-nhap" id="hs-ten" value="${b ? App.esc(b.ten) : ""}" placeholder="vd: Nguyễn Hà My"></div>
            <div class="truong"><label for="hs-bd">Tên gọi ở nhà</label><input class="o-nhap" id="hs-bd" value="${b ? App.esc(b.biDanh) : ""}" placeholder="vd: Su"></div>
          </div>
          <div class="luoi-2" style="gap:0 12px">
            <div class="truong"><label for="hs-tuoi">Tuổi</label><input class="o-nhap" id="hs-tuoi" type="number" min="3" max="18" value="${b ? b.tuoi : ""}" placeholder="3-18"></div>
            <div class="truong"><label for="hs-lop">Lớp / cấp học</label><input class="o-nhap" id="hs-lop" value="${b ? App.esc(b.lop) : ""}" placeholder="vd: Lớp 1"></div>
          </div>
          <div class="truong"><label for="hs-thich">Sở thích (phân cách bằng dấu phẩy)</label><input class="o-nhap" id="hs-thich" value="${b ? App.esc(b.soThich.join(", ")) : ""}" placeholder="vd: Vẽ, Khủng long"></div>
          <span class="loi-chu an" id="hs-loi">${I("thong-tin", "", 14)} Cần ít nhất tên gọi và tuổi (3-18)</span>`,
        chan: `<button class="nut nut-vien" data-action="dong-modal">Thôi</button>
               <button class="nut nut-chinh" data-action="cd-ho-so-luu" data-be="${b ? b.id : ""}">${b ? "Lưu thay đổi" : "Tạo hồ sơ"}</button>`,
      });
    },
    "cd-ho-so-luu": (el) => {
      const bd = document.getElementById("hs-bd").value.trim();
      const tuoi = +document.getElementById("hs-tuoi").value;
      if (!bd || !tuoi || tuoi < 3 || tuoi > 18) { document.getElementById("hs-loi").classList.remove("an"); return; }
      const d = App.state.data;
      const duLieu = {
        ten: document.getElementById("hs-ten").value.trim() || bd,
        biDanh: bd, tuoi,
        lop: document.getElementById("hs-lop").value.trim() || (tuoi <= 5 ? "Mầm non" : "Tiểu học"),
        soThich: document.getElementById("hs-thich").value.split(",").map((s) => s.trim()).filter(Boolean),
      };
      if (el.dataset.be) {
        Object.assign(App.be(el.dataset.be), duLieu);
        App.toast(`Đã lưu hồ sơ ${bd}`);
      } else {
        d.treEm.push({
          id: "be" + Date.now(), ...duLieu, mau: "#5A8FA8", coTaiKhoan: false,
          gioHoatDong: { tu: "08:00", den: "19:30" }, gioNgu: "20:30", nguTrua: true,
          locTuoi: tuoi <= 5 ? "3-5 tuổi" : tuoi <= 8 ? "6-8 tuổi" : tuoi <= 12 ? "9-12 tuổi" : "13-18 tuổi",
          gioiHanPhut: 45, chuDeTranh: [],
        });
        d.nhiemVu[d.treEm[d.treEm.length - 1].id] = [];
        d.saoTuan[d.treEm[d.treEm.length - 1].id] = 0;
        d.homNay[d.treEm[d.treEm.length - 1].id] = { phutHoc: 0, viecXong: 0, viecTong: 0, tinHieu: null, hoatDong: bd + " chưa có robot đồng hành" };
        App.toast(`Đã tạo hồ sơ cho ${bd}. Giờ ghép robot cho bé nhé!`);
      }
      App.dongModal();
      App.render();
    },
    "cd-xoa-ho-so": (el) => {
      const d = App.state.data;
      const b = App.be(el.dataset.be);
      if (App.robotCuaBe(b.id)) { App.toast(`${b.biDanh} đang có robot. Gỡ ghép robot trước rồi mới xóa được hồ sơ.`); return; }
      App.hoi(`Xóa hồ sơ ${b.biDanh}?`, `Toàn bộ nhật ký, tiến độ học và sao của ${App.esc(b.biDanh)} sẽ bị xóa vĩnh viễn. Việc này không hoàn tác được.`, "Xóa vĩnh viễn", () => {
        d.treEm.splice(d.treEm.indexOf(b), 1);
        App.toast(`Đã xóa hồ sơ ${b.biDanh}`);
        App.render();
      });
    },
    "cd-phut": (el) => {
      const b = App.be(el.dataset.be);
      b.gioiHanPhut = Math.min(240, Math.max(15, b.gioiHanPhut + +el.dataset.doi));
      App.toast(`${b.biDanh}: tối đa ${b.gioiHanPhut} phút mỗi ngày`);
      App.render();
    },
    "cd-them-chu-de": (el) => {
      const b = App.be(el.dataset.be);
      App.moModal({
        tieuDe: `Chủ đề Bi nên tránh với ${b.biDanh}`,
        ruot: `<div class="truong"><label for="cd-moi">Chủ đề</label><input class="o-nhap" id="cd-moi" placeholder="vd: Phim kinh dị"></div>`,
        chan: `<button class="nut nut-vien" data-action="dong-modal">Thôi</button>
               <button class="nut nut-chinh" data-action="cd-them-chu-de-luu" data-be="${b.id}">Thêm</button>`,
      });
    },
    "cd-them-chu-de-luu": (el) => {
      const v = document.getElementById("cd-moi").value.trim();
      if (v) { App.be(el.dataset.be).chuDeTranh.push(v); App.toast(`Bi sẽ tránh chủ đề "${v}"`); }
      App.dongModal(); App.render();
    },
    "cd-bo-chu-de": (el) => {
      const b = App.be(el.dataset.be);
      b.chuDeTranh = b.chuDeTranh.filter((c) => c !== el.dataset.cd);
      App.render();
    },
    "cd-doi-mk": () => {
      App.moModal({
        tieuDe: "Đổi mật khẩu",
        ruot: `
          <div class="truong"><label for="mk-cu">Mật khẩu hiện tại</label><input class="o-nhap" id="mk-cu" type="password" autocomplete="current-password"></div>
          <div class="truong"><label for="mk-moi">Mật khẩu mới</label><input class="o-nhap" id="mk-moi" type="password" autocomplete="new-password" placeholder="Ít nhất 6 ký tự"></div>
          <div class="truong"><label for="mk-moi2">Nhập lại mật khẩu mới</label><input class="o-nhap" id="mk-moi2" type="password" autocomplete="new-password"></div>
          <span class="loi-chu an" id="mk-loi">${I("thong-tin", "", 14)} <span id="mk-loi-chu"></span></span>`,
        chan: `<button class="nut nut-vien" data-action="dong-modal">Thôi</button>
               <button class="nut nut-chinh" data-action="cd-doi-mk-luu">Đổi mật khẩu</button>`,
      });
    },
    "cd-doi-mk-luu": () => {
      const moi = document.getElementById("mk-moi").value, moi2 = document.getElementById("mk-moi2").value;
      const loi = document.getElementById("mk-loi");
      if (moi.length < 6) { loi.classList.remove("an"); document.getElementById("mk-loi-chu").textContent = "Mật khẩu mới cần ít nhất 6 ký tự"; return; }
      if (moi !== moi2) { loi.classList.remove("an"); document.getElementById("mk-loi-chu").textContent = "Hai lần nhập chưa khớp"; return; }
      App.dongModal(); App.toast("Đã đổi mật khẩu (giả lập)");
    },
    "cd-bat-2fa": () => { cd2fa.buoc = 1; veModal2fa(); },
    "cd-2fa-b2": () => { cd2fa.buoc = 2; veModal2fa(); },
    "cd-2fa-b3": () => {
      const ma = document.getElementById("ma-2fa").value;
      if (!/^\d{6}$/.test(ma)) { document.getElementById("ma-2fa").classList.add("loi"); return; }
      cd2fa.buoc = 3; veModal2fa();
    },
    "cd-2fa-xong": () => {
      if (!document.getElementById("da-cat-ma").checked) { App.toast("Tick xác nhận đã cất mã khôi phục trước nhé"); return; }
      App.state.data.baoMat.xacMinh2Buoc = true;
      App.dongModal(); App.toast("Xác minh 2 bước đã bật. Tài khoản được khóa 2 lớp.");
      App.render();
    },
    "cd-tat-2fa": () => {
      App.hoi("Tắt xác minh 2 bước?", "Tài khoản sẽ chỉ còn khóa bằng mật khẩu. Bạn có thể bật lại bất cứ lúc nào.", "Tắt bảo vệ 2 bước", () => {
        App.state.data.baoMat.xacMinh2Buoc = false;
        App.toast("Đã tắt xác minh 2 bước");
        App.render();
      });
    },
    "cd-xem-ma": () => {
      const d = App.state.data;
      App.moModal({
        tieuDe: "Mã khôi phục của bạn",
        ruot: `<div class="luoi-ma">${d.baoMat.maKhoiPhuc.map((m) => `<code>${m}</code>`).join("")}</div>
          <div class="hang" style="gap:9px;margin-top:12px">
            <button class="nut nut-vien nut-nho" data-action="sao-chep" data-text="${d.baoMat.maKhoiPhuc.join(" ")}">${I("sao-chep", "", 15)} Chép tất cả</button>
            <button class="nut nut-vien nut-nho" data-action="cd-tai-ma">${I("tai-xuong", "", 15)} Tải tệp .txt</button>
          </div>`,
        chan: `<button class="nut nut-chinh" data-action="dong-modal">Đóng</button>`,
      });
    },
    "cd-tai-ma": () => {
      const noiDung = "MA KHOI PHUC ROBOT BI - " + App.state.data.giaDinh.ma + "\n\n" + App.state.data.baoMat.maKhoiPhuc.join("\n");
      const a = document.createElement("a");
      a.href = "data:text/plain;charset=utf-8," + encodeURIComponent(noiDung);
      a.download = "robot-bi-ma-khoi-phuc.txt";
      a.click();
      App.toast("Đã tải tệp mã khôi phục");
    },
    "cd-thoat-khac": () => App.toast("Đã đăng xuất mọi thiết bị khác (giả lập)"),
    "cd-dat-lai": () => {
      App.hoi("Đặt lại dữ liệu demo?", "Mọi thay đổi trong phiên xem thử (nhiệm vụ, quyền, robot mới...) sẽ trở về trạng thái ban đầu.", "Đặt lại", () => {
        App.state.data = structuredClone(window.MOCK);
        App.toast("Đã đặt lại dữ liệu demo");
        App.render();
      });
    },
  });

  /* ================= GÓI & TÀI KHOẢN ================= */
  App.dangKy("goi", {
    render: () => {
      const d = App.state.data;
      const g = d.goi;
      return `
      ${App.dauTrang("Gói & Tài khoản", "Gia đình đang dùng gì, còn bao nhiêu. Thanh toán trong ứng dụng sẽ mở ở bản sau.")}

      <section class="the" aria-label="Gói hiện tại" style="margin-bottom:16px">
        <div class="tieu-de-khoi">
          <h2>Gói ${App.esc(g.ten)}</h2>
          <span class="chip chip-chinh">Đang dùng</span>
          <span class="chip" style="margin-left:auto">${App.esc(g.chuKy)}</span>
        </div>
        <div class="luoi-2" style="gap:14px">
          ${g.hanMuc.map((h) => {
            const tyLe = h.dung === null ? null : Math.round((h.dung / h.tong) * 100);
            const canDay = tyLe !== null && tyLe >= 90;
            return `<div class="the-lom">
              <div class="hang-gian" style="margin-bottom:7px">
                <b style="font-size:13.5px">${App.esc(h.ten)}</b>
                <span class="bang-so" style="font-size:13px;font-weight:700;color:var(--muc-2)">
                  ${h.dung === null ? `${h.tong} ${App.esc(h.donVi)}` : `${h.dung.toLocaleString("vi-VN")}/${h.tong.toLocaleString("vi-VN")} ${App.esc(h.donVi)}`}
                </span>
              </div>
              ${tyLe === null
                ? `<p style="font-size:12.5px;color:var(--muc-2)">Nhật ký cũ hơn sẽ tự xóa để bảo vệ riêng tư.</p>`
                : `<div class="thanh"><i style="width:${tyLe}%;${canDay ? "background:var(--canh-bao)" : ""}"></i></div>
                   ${canDay ? `<p style="font-size:12px;color:var(--canh-bao);margin-top:6px;font-weight:700">Sắp chạm hạn mức</p>` : ""}`}
            </div>`;
          }).join("")}
        </div>
      </section>

      <div class="luoi-3" style="align-items:stretch">
        ${g.cacGoi.map((goi) => `
          <article class="the" style="${goi.dangDung ? "border:2px solid var(--chinh);box-shadow:var(--bong-2)" : ""}" aria-label="Gói ${App.esc(goi.ten)}">
            <div class="hang-gian" style="margin-bottom:12px">
              <b style="font-size:16.5px;font-family:var(--chu-so)">${App.esc(goi.ten)}</b>
              ${goi.dangDung ? `<span class="chip chip-chinh">${I("kiem", "", 13)} Đang dùng</span>` : ""}
            </div>
            <div class="cum" style="gap:8px">
              ${goi.diem.map((dm) => `<div class="hang" style="gap:8px;align-items:flex-start">${I("kiem", "", 15)}<span style="font-size:13.5px">${App.esc(dm)}</span></div>`).join("")}
            </div>
            ${!goi.dangDung ? `<div style="margin-top:14px"><span class="chip chip-cho">${I("dong-ho", "", 13)} Thanh toán sắp mở</span></div>` : ""}
          </article>`).join("")}
      </div>

      <div class="bang-canh-bao thuong" style="margin-top:16px">
        <span class="bieu-tuong">${I("thong-tin", "", 20)}</span>
        <div>
          <b>Thanh toán trong ứng dụng chưa mở</b>
          <p>Muốn đổi gói sớm, bố mẹ nhắn đội Bi Care qua mục Hỏi Bi. Không có phí ẩn, không tự động trừ tiền.</p>
        </div>
      </div>`;
    },
  });
})();
