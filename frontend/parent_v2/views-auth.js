/* ============================================================
   MÀN XÁC THỰC - đăng nhập (phụ huynh | cho bé), đăng ký,
   quên mật khẩu. Prototype: không xác minh, nhập gì cũng vào.
   ============================================================ */

(function () {
  const tt = { che: "phu-huynh", buoc: 1, hoSoId: null, pin: "" };

  function canhTrai() {
    return `
    <div class="canh-auth">
      <div class="thuong-hieu">
        ${biFace({ mau: "var(--vang)", net: "#24313C", size: 46, nhay: true })}
        <div><b>Robot Bi</b><span class="phu">Robot gia sư của gia đình</span></div>
      </div>
      <div class="loi-chao">
        ${biFace({ mau: "var(--chinh)", size: 88, nhay: true })}
        <h2 style="margin-top:18px">Bi ở bên con,<br>còn đây là góc của bố mẹ.</h2>
        <p class="cau-phu">Bi trông chừng, dạy học và kể lại trung thực những gì quan sát được. Quyết định luôn thuộc về bố mẹ.</p>
        <div class="cum" style="gap:9px;margin-top:22px">
          <div class="hang">${I("khien-kiem", "", 19)}<span style="font-size:13.5px;font-weight:600">An toàn của con là ưu tiên số 1</span></div>
          <div class="hang">${I("mat", "", 19)}<span style="font-size:13.5px;font-weight:600">Bi ghi nhận tín hiệu, không phán xét thay bố mẹ</span></div>
          <div class="hang">${I("khoa", "", 19)}<span style="font-size:13.5px;font-weight:600">Mọi quyền của bé mặc định khóa, bố mẹ mở thủ công</span></div>
        </div>
      </div>
      <div class="chan-auth" style="font-size:12.5px;color:var(--muc-2)">Robot Bi · Đồng hành cùng bé 3-18 tuổi</div>
      <span class="sao-troi" style="top:12%;right:14%">${I("lap-lanh", "", 26)}</span>
      <span class="sao-troi" style="top:34%;right:7%;animation-delay:1.2s">${I("ngoi-sao-nho", "", 20)}</span>
      <span class="sao-troi" style="bottom:22%;right:18%;animation-delay:2s">${I("ngoi-sao-nho", "", 16)}</span>
    </div>`;
  }

  function congTacChe() {
    return `<div class="phan-doan" style="width:100%;margin-bottom:20px" role="tablist" aria-label="Chọn kiểu đăng nhập">
      <button role="tab" aria-selected="${tt.che === "phu-huynh"}" style="flex:1;justify-content:center" class="${tt.che === "phu-huynh" ? "mo" : ""}" data-action="auth-che" data-che="phu-huynh">${I("nguoi", "", 17)} Phụ huynh</button>
      <button role="tab" aria-selected="${tt.che === "cho-be"}" style="flex:1;justify-content:center" class="${tt.che === "cho-be" ? "mo" : ""}" data-action="auth-che" data-che="cho-be">${I("lap-lanh", "", 17)} Cho bé</button>
    </div>`;
  }

  function formPhuHuynh() {
    return `
      <h1>Chào bố mẹ đã về!</h1>
      <p class="mo-ta">Bản dùng thử: nhập thông tin bất kỳ để vào thẳng, chưa cần tài khoản thật.</p>
      ${congTacChe()}
      <form data-form="auth-dn">
        <div class="truong">
          <label for="dn-ten">Tên đăng nhập hoặc email</label>
          <input class="o-nhap" id="dn-ten" autocomplete="username" placeholder="vd: bohuy hoặc huy@gmail.com">
          <span class="loi-chu an" id="loi-dn-ten">${I("thong-tin", "", 14)} Nhập tên đăng nhập giúp Bi nhé</span>
        </div>
        <div class="truong">
          <label for="dn-mk">Mật khẩu</label>
          <div style="position:relative">
            <input class="o-nhap" id="dn-mk" type="password" autocomplete="current-password" placeholder="Nhập mật khẩu" style="padding-right:48px">
            <button type="button" class="nut nut-am nut-tron nut-nho" data-action="auth-mat" data-o="dn-mk" aria-label="Hiện mật khẩu" style="position:absolute;right:7px;top:6px">${I("mat", "", 18)}</button>
          </div>
          <span class="loi-chu an" id="loi-dn-mk">${I("thong-tin", "", 14)} Nhập mật khẩu giúp Bi nhé</span>
        </div>
        <button class="nut nut-chinh nut-to nut-khoi" type="submit">Vào góc phụ huynh</button>
      </form>
      <div class="hang-gian" style="margin-top:15px">
        <a href="#/quen-mat-khau" style="font-size:13.5px;font-weight:700">Quên mật khẩu?</a>
        <a href="#/dang-ky" style="font-size:13.5px;font-weight:700">Tạo tài khoản gia đình</a>
      </div>`;
  }

  function formChoBe() {
    const d = window.MOCK;
    if (tt.buoc === 1) {
      return `
        <h1>Chào con!</h1>
        <p class="mo-ta">Con nhập mã gia đình do bố mẹ đưa nhé (bản demo: nhập gì cũng được).</p>
        ${congTacChe()}
        <form data-form="auth-ma">
          <div class="truong">
            <label for="be-ma">Mã gia đình</label>
            <input class="o-nhap" id="be-ma" placeholder="VD: MAY-4729" style="text-transform:uppercase;font-family:var(--chu-so);font-weight:700;letter-spacing:.08em;font-size:17px" autocomplete="off">
          </div>
          <button class="nut nut-chinh nut-to nut-khoi" type="submit">Tiếp tục ${I("muiten-phai", "", 18)}</button>
        </form>`;
    }
    if (tt.buoc === 2) {
      return `
        <h1>Con là ai nè?</h1>
        <p class="mo-ta">Gia đình ${App.esc(d.giaDinh.ten)} · chọn đúng hình của con nhé.</p>
        <div class="luoi-3" style="gap:11px">
          ${d.treEm.map((b) => `
            <button class="the-ho-so" data-action="auth-hoso" data-be="${b.id}">
              <span class="hinh-dai-dien to" style="background:${b.mau}">${App.esc(b.biDanh[0])}</span>
              ${App.esc(b.biDanh)}<small>${b.tuoi} tuổi</small>
            </button>`).join("")}
        </div>
        <button class="nut nut-am" style="margin-top:18px" data-action="auth-lui">${I("trai", "", 17)} Nhập lại mã</button>`;
    }
    const b = d.treEm.find((x) => x.id === tt.hoSoId);
    return `
      <div style="text-align:center">
        <span class="hinh-dai-dien to" style="background:${b.mau};margin:0 auto">${App.esc(b.biDanh[0])}</span>
        <h1 style="margin-top:10px">Chào ${App.esc(b.biDanh)}!</h1>
        <p class="mo-ta" style="margin-bottom:6px">Nhập 4 số bí mật của con</p>
        <div class="o-pin" id="o-pin" aria-label="Mã PIN, đã nhập ${tt.pin.length} trên 4 số">
          ${[0, 1, 2, 3].map((i) => `<i class="${i < tt.pin.length ? "day" : ""}"></i>`).join("")}
        </div>
        <input type="password" class="chi-doc-may" id="pin-an" value="${"•".repeat(tt.pin.length)}" readonly aria-hidden="true" tabindex="-1">
        <div class="ban-pin">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((s) => `<button data-action="auth-pin" data-so="${s}">${s}</button>`).join("")}
          <button data-action="auth-lui2" aria-label="Chọn lại hồ sơ">${I("trai", "", 21)}</button>
          <button data-action="auth-pin" data-so="0">0</button>
          <button data-action="auth-pin-xoa" aria-label="Xóa số vừa nhập">${I("dong", "", 21)}</button>
        </div>
      </div>`;
  }

  App.dangKy("dang-nhap", {
    render: () => `
      <div class="vo-auth">
        ${canhTrai()}
        <div class="form-auth"><div class="hop-form">
          ${tt.che === "phu-huynh" ? formPhuHuynh() : formChoBe()}
        </div></div>
      </div>`,
  });

  App.dangKy("dang-ky", {
    render: () => `
      <div class="vo-auth">
        ${canhTrai()}
        <div class="form-auth"><div class="hop-form">
          <h1>Tạo tổ ấm trên Bi</h1>
          <p class="mo-ta">Một tài khoản cho cả nhà: nhiều bé, nhiều robot. Bản dùng thử chưa cần xác minh email hay số điện thoại.</p>
          <form data-form="auth-dk">
            <div class="truong">
              <label for="dk-ten">Họ tên bố/mẹ</label>
              <input class="o-nhap" id="dk-ten" placeholder="vd: Phùng Quang Huy" autocomplete="name">
            </div>
            <div class="luoi-2" style="gap:0 12px">
              <div class="truong">
                <label for="dk-email">Email</label>
                <input class="o-nhap" id="dk-email" placeholder="ban@vidu.vn" autocomplete="email">
              </div>
              <div class="truong">
                <label for="dk-sdt">Số điện thoại</label>
                <input class="o-nhap" id="dk-sdt" placeholder="09xx xxx xxx" autocomplete="tel">
              </div>
            </div>
            <div class="truong">
              <label for="dk-mk">Mật khẩu</label>
              <input class="o-nhap" id="dk-mk" type="password" autocomplete="new-password" placeholder="Ít nhất 6 ký tự">
            </div>
            <div class="truong">
              <label for="dk-mk2">Nhập lại mật khẩu</label>
              <input class="o-nhap" id="dk-mk2" type="password" autocomplete="new-password" placeholder="Gõ lại y hệt bên trên">
              <span class="loi-chu an" id="loi-dk">${I("thong-tin", "", 14)} <span id="loi-dk-chu">Có chỗ chưa ổn</span></span>
            </div>
            <label class="hang" style="align-items:flex-start;gap:9px;margin:2px 0 16px;cursor:pointer">
              <input type="checkbox" id="dk-dieukhoan" style="width:19px;height:19px;margin-top:1px;accent-color:var(--chinh)">
              <span style="font-size:13.5px;color:var(--muc-2)">Tôi đồng ý với <a href="#" data-action="auth-dieu-khoan">Điều khoản sử dụng và Cam kết an toàn trẻ em</a> của Robot Bi</span>
            </label>
            <button class="nut nut-chinh nut-to nut-khoi" type="submit">Tạo tài khoản gia đình</button>
          </form>
          <p style="margin-top:15px;font-size:13.5px;text-align:center">Đã có tài khoản? <a href="#/dang-nhap" style="font-weight:700">Đăng nhập</a></p>
        </div></div>
      </div>`,
  });

  App.dangKy("quen-mat-khau", {
    render: () => `
      <div class="vo-auth">
        ${canhTrai()}
        <div class="form-auth"><div class="hop-form" id="hop-quen">
          <h1>Lấy lại mật khẩu</h1>
          <p class="mo-ta">Nhập email đã đăng ký, Bi sẽ gửi liên kết đặt lại mật khẩu (bản demo chỉ giả lập việc gửi).</p>
          <form data-form="auth-quen">
            <div class="truong">
              <label for="qmk-email">Email của bố mẹ</label>
              <input class="o-nhap" id="qmk-email" placeholder="ban@vidu.vn" autocomplete="email">
            </div>
            <button class="nut nut-chinh nut-to nut-khoi" type="submit">Gửi liên kết đặt lại</button>
          </form>
          <p style="margin-top:15px;font-size:13.5px;text-align:center"><a href="#/dang-nhap" style="font-weight:700">${I("trai", "", 14)} Quay lại đăng nhập</a></p>
        </div></div>
      </div>`,
  });

  /* ---------- Hành động ---------- */
  Object.assign(App.hanhDong, {
    "auth-che": (el) => { tt.che = el.dataset.che; tt.buoc = 1; tt.pin = ""; App.render(); },
    "auth-lui": () => { tt.buoc = 1; App.render(); },
    "auth-lui2": () => { tt.buoc = 2; tt.pin = ""; App.render(); },
    "auth-hoso": (el) => { tt.hoSoId = el.dataset.be; tt.buoc = 3; tt.pin = ""; App.render(); },
    "auth-mat": (el) => {
      const o = document.getElementById(el.dataset.o);
      o.type = o.type === "password" ? "text" : "password";
      el.setAttribute("aria-label", o.type === "password" ? "Hiện mật khẩu" : "Ẩn mật khẩu");
    },
    "auth-pin": (el) => {
      if (tt.pin.length >= 4) return;
      tt.pin += el.dataset.so;
      App.render();
      if (tt.pin.length === 4) {
        setTimeout(() => {
          const beId = tt.hoSoId;
          tt.che = "phu-huynh"; tt.buoc = 1; tt.pin = "";
          App.state.hocMode = { buoc: "trao", beId };
          App.veHocMode();
          App.toast("Bé đăng nhập thành công, chuyển sang chế độ học");
        }, 260);
      }
    },
    "auth-pin-xoa": () => { tt.pin = tt.pin.slice(0, -1); App.render(); },
    "auth-dieu-khoan": (el, e) => {
      e.preventDefault();
      App.moModal({
        tieuDe: "Điều khoản và Cam kết an toàn",
        ruot: `<div class="cum" style="gap:11px;font-size:14px;color:var(--muc-2)">
          <p><b style="color:var(--muc)">1. An toàn trẻ em trước hết.</b> Mọi nội dung Bi nói với bé đều đi qua bộ lọc an toàn theo lứa tuổi.</p>
          <p><b style="color:var(--muc)">2. Dữ liệu thuộc về gia đình.</b> Nhật ký, hình ảnh và giọng nói chỉ gia đình bạn xem được; xóa là mất vĩnh viễn.</p>
          <p><b style="color:var(--muc)">3. Bi không phán xét.</b> Bi ghi nhận tín hiệu quan sát được và luôn nói rõ đó không phải kết luận.</p>
          <p><b style="color:var(--muc)">4. Bố mẹ toàn quyền.</b> Quyền xem của bé mặc định tắt; chỉ Chủ gia đình mở được.</p>
          <p style="font-size:12.5px">(Bản demo rút gọn cho prototype)</p>
        </div>`,
        chan: `<button class="nut nut-chinh" data-action="dong-modal">Đã hiểu</button>`,
      });
    },
    "auth-dn": (f) => {
      let ok = true;
      const ten = f.querySelector("#dn-ten"), mk = f.querySelector("#dn-mk");
      [[ten, "loi-dn-ten"], [mk, "loi-dn-mk"]].forEach(([o, idLoi]) => {
        const rong = !o.value.trim();
        o.classList.toggle("loi", rong);
        document.getElementById(idLoi).classList.toggle("an", !rong);
        if (rong) ok = false;
      });
      if (!ok) return;
      App.vaoApp(window.MOCK.taiKhoan.ten, "chu");
      App.toast(`Chào mừng ${window.MOCK.taiKhoan.ten} quay lại với ${window.MOCK.giaDinh.ten}`);
    },
    "auth-ma": (f) => {
      const o = f.querySelector("#be-ma");
      if (!o.value.trim()) { o.classList.add("loi"); o.focus(); return; }
      tt.buoc = 2; App.render();
    },
    "auth-dk": (f) => {
      const ten = f.querySelector("#dk-ten").value.trim();
      const mk = f.querySelector("#dk-mk").value, mk2 = f.querySelector("#dk-mk2").value;
      const dk = f.querySelector("#dk-dieukhoan").checked;
      const loi = document.getElementById("loi-dk"), loiChu = document.getElementById("loi-dk-chu");
      const bao = (m) => { loi.classList.remove("an"); loiChu.textContent = m; };
      if (!ten) return bao("Cho Bi biết tên bố mẹ nhé");
      if (mk.length < 6) return bao("Mật khẩu cần ít nhất 6 ký tự");
      if (mk !== mk2) return bao("Hai lần nhập mật khẩu chưa khớp nhau");
      if (!dk) return bao("Cần đồng ý điều khoản để tiếp tục");
      App.vaoApp(ten, "chu");
      App.toast(`Đã tạo ${window.MOCK.giaDinh.ten}. Chào mừng ${ten}!`);
    },
    "auth-quen": (f) => {
      const email = f.querySelector("#qmk-email").value.trim();
      if (!email) { f.querySelector("#qmk-email").classList.add("loi"); return; }
      document.getElementById("hop-quen").innerHTML = `
        <div class="trong" style="padding-top:10px">
          ${biFace({ mau: "var(--chinh)", size: 76, bieuCam: "vui" })}
          <h3>Đã gửi rồi nhé! (giả lập)</h3>
          <p>Nếu <b>${App.esc(email)}</b> có trong hệ thống, một liên kết đặt lại mật khẩu sẽ tới hộp thư trong ít phút. Nhớ kiểm tra cả mục Spam.</p>
          <a class="nut nut-chinh" href="#/dang-nhap">${I("trai", "", 16)} Về màn đăng nhập</a>
        </div>`;
    },
  });
})();
