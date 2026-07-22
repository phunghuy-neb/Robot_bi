/* ============================================================
   BỘ ICON SVG - nét 1.8, đầu tròn, viewBox 24, một phong cách.
   Dùng: I("ten-icon")  hoặc  I("ten-icon", "lop-css", 20)
   Mặt Bi: biFace({ mau, nen, bieuCam, size })
   ============================================================ */

(function () {
  const P = {
    "nha":        '<path d="M3 11 12 3.5 21 11"/><path d="M5.5 9.5V20.5h4.6v-5.4h3.8v5.4h4.6V9.5"/>',
    "camera":     '<rect x="2.5" y="6.5" width="12.5" height="11" rx="2.5"/><path d="M15 11.2l6-3.2v8l-6-3.2"/>',
    "sach":       '<path d="M12 6.6C10.2 5 7.4 4.2 4 4.2v14.6c3.4 0 6.2.8 8 2.4 1.8-1.6 4.6-2.4 8-2.4V4.2c-3.4 0-6.2.8-8 2.4Z"/><path d="M12 6.6v14.6"/>',
    "trai-tim":   '<path d="M12 20.2S4.2 15.3 4.2 9.9C4.2 7.2 6.3 5.2 8.8 5.2c1.3 0 2.5.6 3.2 1.7.7-1.1 1.9-1.7 3.2-1.7 2.5 0 4.6 2 4.6 4.7 0 5.4-7.8 10.3-7.8 10.3Z"/>',
    "la-ban":     '<circle cx="12" cy="12" r="8.6"/><path d="M15.4 8.6l-2.2 4.6-4.6 2.2 2.2-4.6 4.6-2.2Z"/>',
    "sao":        '<path d="M12 3.8l2.4 5 5.5.7-4 3.9 1 5.5-4.9-2.7-4.9 2.7 1-5.5-4-3.9 5.5-.7 2.4-5Z"/>',
    "gia-dinh":   '<circle cx="9" cy="8.3" r="3.3"/><path d="M3.2 19.8c.6-3.3 2.9-5.2 5.8-5.2s5.2 1.9 5.8 5.2"/><path d="M15.4 5.4a3.3 3.3 0 0 1 0 5.8"/><path d="M17.6 14.9c1.7.7 2.9 2.4 3.2 4.9"/>',
    "cai-dat":    '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>',
    "goi":        '<rect x="3" y="5.8" width="18" height="12.8" rx="2.4"/><path d="M3 10.2h18M7 14.6h4.4"/>',
    "chuong":     '<path d="M18.2 16.2H5.8c1.2-1.5 1.9-3.6 1.9-5.6 0-3.5 1.8-6 4.3-6s4.3 2.5 4.3 6c0 2 .7 4.1 1.9 5.6Z"/><path d="M10 19.3a2.1 2.1 0 0 0 4 0"/>',
    "cong":       '<path d="M12 5.2v13.6M5.2 12h13.6"/>',
    "dong":       '<path d="M6.2 6.2l11.6 11.6M17.8 6.2 6.2 17.8"/>',
    "trai":       '<path d="M14.6 6 8.6 12l6 6"/>',
    "phai":       '<path d="M9.4 6l6 6-6 6"/>',
    "len":        '<path d="M6 14.6l6-6 6 6"/>',
    "xuong":      '<path d="M6 9.4l6 6 6-6"/>',
    "kiem":       '<path d="M5 12.6l4.4 4.4L19 7.4"/>',
    "kiem-tron":  '<circle cx="12" cy="12" r="8.6"/><path d="M8.4 12.3l2.5 2.5 4.7-5.2"/>',
    "canh-bao":   '<path d="M12 4.6 21 19.4H3L12 4.6Z"/><path d="M12 10.2v3.6M12 16.6v.05"/>',
    "thong-tin":  '<circle cx="12" cy="12" r="8.6"/><path d="M12 11.2v4.6M12 8v.05"/>',
    "khien":      '<path d="M12 3.6l7 2.7v5.2c0 4.5-2.9 7.6-7 8.9-4.1-1.3-7-4.4-7-8.9V6.3l7-2.7Z"/>',
    "khien-kiem": '<path d="M12 3.6l7 2.7v5.2c0 4.5-2.9 7.6-7 8.9-4.1-1.3-7-4.4-7-8.9V6.3l7-2.7Z"/><path d="M9 11.6l2.2 2.2 3.8-4.2"/>',
    "khoa":       '<rect x="5.5" y="10.6" width="13" height="9" rx="2.2"/><path d="M8.5 10.6V8.2a3.5 3.5 0 0 1 7 0v2.4"/>',
    "chia-khoa":  '<circle cx="8.2" cy="14.8" r="3.6"/><path d="M10.8 12.2 19.4 3.6M16.2 6.8l2.6 2.6M13.6 9.4l2 2"/>',
    "mat":        '<path d="M2.8 12S6.2 5.9 12 5.9 21.2 12 21.2 12 17.8 18.1 12 18.1 2.8 12 2.8 12Z"/><circle cx="12" cy="12" r="2.7"/>',
    "mic":        '<rect x="9.2" y="3.4" width="5.6" height="9.6" rx="2.8"/><path d="M5.8 11.6a6.2 6.2 0 0 0 12.4 0M12 17.8v2.8"/>',
    "loa":        '<path d="M4 9.6h3.4L12.6 5v14l-5.2-4.6H4V9.6Z"/><path d="M15.8 9.2a4.3 4.3 0 0 1 0 5.6M18.4 6.9a7.6 7.6 0 0 1 0 10.2"/>',
    "loa-tat":    '<path d="M4 9.6h3.4L12.6 5v14l-5.2-4.6H4V9.6Z"/><path d="M16.4 9.8l4.4 4.4M20.8 9.8l-4.4 4.4"/>',
    "anh":        '<path d="M4.2 8.3h2.9l1.8-2.5h6.2l1.8 2.5h2.9c.8 0 1.4.6 1.4 1.4v8.4c0 .8-.6 1.4-1.4 1.4H4.2c-.8 0-1.4-.6-1.4-1.4V9.7c0-.8.6-1.4 1.4-1.4Z"/><circle cx="12" cy="13.3" r="3.1"/>',
    "dung-vuong": '<rect x="6.8" y="6.8" width="10.4" height="10.4" rx="1.6"/>',
    "sac":        '<path d="M13.2 3 5.4 13.4h5.2L10.8 21l7.8-10.4h-5.2L13.2 3Z"/>',
    "wifi":       '<path d="M2.6 9.3c5.5-4.9 13.3-4.9 18.8 0M5.6 12.8c3.9-3.4 8.9-3.4 12.8 0M8.7 16.2c1.9-1.6 4.7-1.6 6.6 0"/><circle cx="12" cy="19.2" r="1.1" fill="currentColor" stroke="none"/>',
    "pin":        '<rect x="2.6" y="8" width="17" height="8.4" rx="2"/><path d="M22 10.8v2.8"/>',
    "song":       '<path d="M4.5 18.5v-2.2M9 18.5v-5.1M13.5 18.5v-8.2M18 18.5V7.4"/>',
    "dong-ho":    '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3.1 2"/>',
    "vi-tri":     '<path d="M12 20.8S5.6 15.5 5.6 10.9a6.4 6.4 0 0 1 12.8 0c0 4.6-6.4 9.9-6.4 9.9Z"/><circle cx="12" cy="10.9" r="2.4"/>',
    "lam-moi":    '<path d="M4.6 12a7.4 7.4 0 0 1 12.6-5.2L19.4 9M19.4 4.6V9H15M19.4 12a7.4 7.4 0 0 1-12.6 5.2L4.6 15M4.6 19.4V15H9"/>',
    "tam-dung":   '<path d="M9.2 6.2v11.6M14.8 6.2v11.6"/>',
    "phat":       '<path d="M8.4 5.6v12.8L18.4 12 8.4 5.6Z"/>',
    "but":        '<path d="M14.6 5.4l4 4L8.2 19.8H4.2v-4L14.6 5.4Z"/><path d="M12.6 7.4l4 4"/>',
    "thung":      '<path d="M4.6 7h14.8M9.6 7V5.2c0-.7.6-1.3 1.3-1.3h2.2c.7 0 1.3.6 1.3 1.3V7M6.6 7l.9 12.4c.05.7.6 1.2 1.3 1.2h6.4c.7 0 1.25-.5 1.3-1.2L17.4 7M10.1 11v5M13.9 11v5"/>',
    "sao-chep":   '<rect x="9.3" y="9.3" width="10.4" height="10.4" rx="1.8"/><path d="M6 14.7H5.2c-1 0-1.8-.8-1.8-1.8V5.2c0-1 .8-1.8 1.8-1.8h7.7c1 0 1.8.8 1.8 1.8V6"/>',
    "tai-xuong":  '<path d="M12 4.2v10.6M7.6 10.8 12 15.2l4.4-4.4M4.6 19.4h14.8"/>',
    "tim-kiem":   '<circle cx="11" cy="11" r="6.4"/><path d="M15.7 15.7l4.7 4.7"/>',
    "gui":        '<path d="M20.4 3.6 10.2 13.8M20.4 3.6 14 20.4l-3.8-6.6-6.6-3.8 16.8-6.4Z"/>',
    "thoat":      '<path d="M9.6 4.2H6c-.9 0-1.6.7-1.6 1.6v12.4c0 .9.7 1.6 1.6 1.6h3.6M15.2 8l4 4-4 4M19.2 12H9.6"/>',
    "lich":       '<rect x="3.4" y="5.4" width="17.2" height="15.2" rx="2.2"/><path d="M3.4 10h17.2M8 3.4v3.8M16 3.4v3.8"/>',
    "chat":       '<path d="M20.6 11.6a8.6 8.6 0 0 1-12.7 7.5L3.4 20.6l1.5-4.5a8.6 8.6 0 1 1 15.7-4.5Z"/>',
    "lap-lanh":   '<path d="M11 4.4l1.5 4.1 4.1 1.5-4.1 1.5L11 15.6l-1.5-4.1-4.1-1.5 4.1-1.5L11 4.4Z"/><path d="M18.2 14.6l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z"/>',
    "qr":         '<rect x="4" y="4" width="6.2" height="6.2" rx="1"/><rect x="13.8" y="4" width="6.2" height="6.2" rx="1"/><rect x="4" y="13.8" width="6.2" height="6.2" rx="1"/><path d="M13.8 13.8h2.6v2.6M20 13.8v2.6M16.4 20h3.6M13.8 20v-2.6"/>',
    "thu":        '<rect x="3" y="5.4" width="18" height="13.2" rx="2.2"/><path d="M3.6 7.2l8.4 5.9 8.4-5.9"/>',
    "dien-thoai": '<path d="M8.8 4.1c.4 1.9.9 3.4 1.7 4.8L8.6 10.8a15.2 15.2 0 0 0 4.6 4.6l1.9-1.9c1.4.8 2.9 1.3 4.8 1.7.7.1 1.2.7 1.2 1.4v2.3c0 .9-.7 1.6-1.6 1.6C11 20.1 3.9 13 3.5 4.6c0-.9.7-1.6 1.6-1.6h2.3c.7 0 1.3.5 1.4 1.1Z"/>',
    "nguoi":      '<circle cx="12" cy="8.2" r="3.7"/><path d="M4.8 19.8c.8-3.5 3.7-5.4 7.2-5.4s6.4 1.9 7.2 5.4"/>',
    "bong-den":   '<path d="M12 3.6a5.7 5.7 0 0 0-3.2 10.4c.7.5 1.2 1.2 1.2 2v.4h4v-.4c0-.8.5-1.5 1.2-2A5.7 5.7 0 0 0 12 3.6Z"/><path d="M9.6 19.2h4.8M10.6 21.4h2.8"/>',
    "giao-bai":   '<rect x="5" y="4.8" width="14" height="16" rx="2.2"/><path d="M9.4 3.2h5.2v3.2H9.4z"/><path d="M9 11.6h6M9 15.2h4"/>',
    "ba-cham":    '<circle cx="5.5" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.3" fill="currentColor" stroke="none"/>',
    "luoi":       '<rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/>',
    "muiten-phai":'<path d="M4.6 12h14.8M13.4 6l6 6-6 6"/>',
    "cam":        '<circle cx="12" cy="12" r="8.6"/><path d="M6 6l12 12"/>',
    "timer":      '<circle cx="12" cy="13.2" r="7.4"/><path d="M12 9.6v3.6l2.3 1.5M9.8 3.4h4.4"/>',
    "nhac":       '<path d="M9.6 17.6V5.8l9-1.8v11.6"/><circle cx="7.2" cy="17.6" r="2.4"/><circle cx="16.2" cy="15.6" r="2.4"/>',
    "youtube":    '<rect x="3" y="6" width="18" height="12.4" rx="3"/><path d="M10.2 9.4l4.6 2.8-4.6 2.8V9.4Z"/>',
    "cup":        '<path d="M8 4.6h8v5.6a4 4 0 0 1-8 0V4.6Z"/><path d="M8 6H5.2a2.6 2.6 0 0 0 2.9 3.4M16 6h2.8a2.6 2.6 0 0 1-2.9 3.4M12 14.2v3M8.8 20h6.4M12 17.2V20"/>',
    "ngoi-sao-nho":'<path d="M12 5.8l1.7 3.6 3.9.5-2.8 2.7.7 3.9L12 14.6l-3.5 1.9.7-3.9-2.8-2.7 3.9-.5L12 5.8Z"/>',
    "trang":      '<path d="M19.8 14.2A8.2 8.2 0 0 1 9.8 4.2a8.2 8.2 0 1 0 10 10Z"/>',
  };

  /** Icon stroke: I("ten") -> chuỗi <svg>. */
  window.I = function (ten, lop, size) {
    const s = size || 20;
    const d = P[ten];
    if (!d) return `<svg class="ic ${lop || ""}" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`;
    return `<svg class="ic ${lop || ""}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  };

  /**
   * Mặt Bi - linh vật của hệ giao diện.
   * opts: { mau (nền đầu), net (màu mắt/miệng), bieuCam: vui|ngu|cham|lo, size, nhay (bool: chớp mắt) }
   */
  window.biFace = function (opts) {
    const o = Object.assign({ mau: "#0E7569", net: "#FFF6E8", bieuCam: "vui", size: 44, nhay: false }, opts);
    let mat = "", mieng = "";
    if (o.bieuCam === "ngu") {
      mat = `<path d="M14 25.5h6M28 25.5h6" stroke="${o.net}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
      mieng = `<path d="M21 33c1 .9 2 1.4 3 1.4s2-.5 3-1.4" stroke="${o.net}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
    } else if (o.bieuCam === "cham") {
      mat = `<circle cx="17" cy="25" r="2.9" fill="${o.net}"/><circle cx="31" cy="25" r="2.9" fill="${o.net}"/>`;
      mieng = `<circle cx="24" cy="33" r="2.6" stroke="${o.net}" stroke-width="2.4" fill="none"/>`;
    } else if (o.bieuCam === "lo") {
      mat = `<circle cx="17" cy="25" r="3.2" fill="${o.net}"/><circle cx="31" cy="25" r="3.2" fill="${o.net}"/>`;
      mieng = `<path d="M20 34c1.2-1.3 2.6-2 4-2s2.8.7 4 2" stroke="${o.net}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
    } else {
      mat = `<g class="${o.nhay ? "bi-mat-nhay" : ""}"><circle cx="17" cy="25" r="3.2" fill="${o.net}"/><circle cx="31" cy="25" r="3.2" fill="${o.net}"/></g>`;
      mieng = `<path d="M18.5 31.5c1.7 1.9 3.6 2.9 5.5 2.9s3.8-1 5.5-2.9" stroke="${o.net}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
    }
    return `<svg class="bi-face" width="${o.size}" height="${o.size}" viewBox="0 0 48 48" aria-hidden="true">
      <line x1="24" y1="7" x2="24" y2="11.5" stroke="${o.mau}" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="24" cy="5" r="2.2" fill="${o.mau}"/>
      <rect x="7" y="11.5" width="34" height="30" rx="11.5" fill="${o.mau}"/>
      ${mat}${mieng}
    </svg>`;
  };
})();
