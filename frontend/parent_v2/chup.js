/* ============================================================
   HARNESS CHỤP ẢNH MÀN HÌNH - chỉ chạy khi mở
   index.html?chup=<kich-ban>. Mở bình thường thì file này im lặng.
   Dùng cho demo/chụp ảnh tự động, không ảnh hưởng luồng thật.
   ============================================================ */

(function () {
  const q = new URLSearchParams(location.search);
  const kb = q.get("chup");
  if (!kb) return;

  // Ảnh chụp là tĩnh: tắt mọi animation/transition để không dính khung hình dở dang
  const tatDong = document.createElement("style");
  tatDong.textContent = "*,*::before,*::after{animation:none!important;transition:none!important}";
  document.documentElement.appendChild(tatDong);

  document.addEventListener("DOMContentLoaded", () => {
    const A = window.App;
    const H = A.hanhDong;
    const el = (d) => ({ dataset: d });
    const khongLogin = kb.startsWith("auth") || kb === "dang-ky" || kb === "quen";
    if (!khongLogin) A.state.phien = { ten: "Bố Huy", vaiTro: "chu" };

    const KICH_BAN = {
      "auth-ph": ["#/dang-nhap"],
      "auth-be-hoso": ["#/dang-nhap",
        () => H["auth-che"](el({ che: "cho-be" })),
        () => { document.getElementById("be-ma").value = "MAY-4729"; H["auth-ma"](document); }],
      "auth-be-pin": ["#/dang-nhap",
        () => H["auth-che"](el({ che: "cho-be" })),
        () => { document.getElementById("be-ma").value = "MAY-4729"; H["auth-ma"](document); },
        () => H["auth-hoso"](el({ be: "bong" })),
        () => H["auth-pin"](el({ so: "2" })),
        () => H["auth-pin"](el({ so: "7" }))],
      "dang-ky": ["#/dang-ky"],
      "quen": ["#/quen-mat-khau"],
      "hoc-tap-ca-nha": ["#/hoc-tap", () => H["ht-be"](el({ be: "ca-nha" }))],
      "cach-hoc": ["#/hoc-tap", () => H["ht-tab"](el({ tab: "cach-hoc" }))],
      "nk-transcript": ["#/nhat-ky", () => H["nk-mo-tc"](el({ id: "tc1" }))],
      "cam-xuc": ["#/nhat-ky", () => H["nk-tab"](el({ tab: "cam-xuc" }))],
      "ky-niem": ["#/nhat-ky", () => H["nk-tab"](el({ tab: "ky-niem" }))],
      "robot-wizard": ["#/robot", () => H["rb-ket-noi"]()],
      "wifi": ["#/robot", () => H["rb-wifi"](el({ id: "bi-sua" }))],
      "tao-tk": ["#/gia-dinh", () => H["gd-tao-tk"](el({ be: "su" }))],
      "giao-bai": ["#/hom-nay", () => H["hn-giao-bai"]()],
      "hoibi": ["#/hom-nay",
        () => H["mo-hoibi"](),
        () => H["goi-y-hoibi"](el({ cau: "Tuần này con hay sai gì nhất?" }))],
      "hoc-mode": ["#/hom-nay", () => H["mo-hoc"]()],
      "hoc-trao": ["#/hom-nay", () => H["mo-hoc"](), () => H["chon-be-hoc"](el({ be: "bong" }))],
      "them": ["#/hom-nay", () => H["mo-them"]()],
      "2fa": ["#/cai-dat",
        () => H["cd-bat-2fa"](),
        () => H["cd-2fa-b2"](),
        () => { document.getElementById("ma-2fa").value = "284917"; H["cd-2fa-b3"](); }],
    };

    const buoc = KICH_BAN[kb] || ["#/" + kb];
    location.hash = buoc[0];
    let t = 150;
    buoc.slice(1).forEach((f) => { setTimeout(f, t); t += 150; });
  });
})();
