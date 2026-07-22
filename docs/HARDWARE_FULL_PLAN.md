# HARDWARE_FULL_PLAN.md — Tài liệu Phần cứng Robot Bi

> Phiên bản: 2.1 · Ngày: 2026-07-10 (bổ sung quyết định màn mặt Bi VUÔNG 1:1 của phiên thiết kế
> 2026-07-09 — mục 2.E; gộp phần còn giá trị của `docs/HARDWARE.md` v1.1 vào Phụ lục A.1) ·
> Bản 2.0: 2026-07-06 · Thay thế bản 1.0 (2026-07-03)
> Trạng thái: **User đã duyệt** (2026-07-06) 3 quyết định khung: robot **bánh xe** theo docs (không phải dạng cầu),
> tài liệu này là **nguồn sự thật phần cứng duy nhất** (nâng cấp tại chỗ), phạm vi **V1 chi tiết + V2 phụ lục**.
> Còn mở: **5 quyết định mua hàng** ở mục 7.2 — trả lời trước khi đặt Đợt 1 (quyết định #3 màn hình
> ĐÃ ĐỔI ĐỀ BÀI theo màn vuông 1:1 — xem 7.2).
> Phạm vi: phần cứng thân robot (motor + audio + display + nguồn + vỏ). KHÔNG gồm firmware code.
> Nguồn đối chiếu: `firmware/Robot_BI/Robot_BI.ino`, `firmware/ESP32S3_Mic_Test/`, `firmware/ESP32S3_Speaker_Test/`,
> `docs/HARDWARE.md` v1.1 (đã gộp vào Phụ lục A.1), `docs/ARCHITECTURE.md`, `docs/SRS_Robot_Bi_v2.md`,
> `docs/_archive/MASTER_PLAN.md` (snapshot lịch sử, đã lưu trữ 2026-07-10), `docs/PLAN_BACKEND_V1.md`, `PROJECT.md`.
> Quy ước nhãn: **[đề xuất]** = docs không chỉ định, đây là lựa chọn của người lập kèm phương án thay thế ·
> **[CẦN ĐO/VERIFY]** = không được đoán, phải đo/kiểm trước khi chốt · **[chưa chắc]** = thông tin chưa xác nhận được.

---

## 1. Tổng quan hệ thống

### 1.1 Kiến trúc

Robot Bi là robot dạy học để bàn kiểu EMO/Vector (SRS v2 §3.1): **không tay, không cơ chế gật/lắc đầu**,
di chuyển bằng **2 bánh chủ động drive vi sai + caster**, "mặt" là màn TFT, "quay nhìn" = xoay cả thân bằng 2 bánh.

- **PC/laptop = Home Hub (não)**: chạy toàn bộ AI/API (STT, LLM, TTS, SafetyFilter, FastAPI, SQLite, ChromaDB). Nguồn riêng, không lấy điện từ robot.
- **Thân robot = 2 board ESP32** (tách motor khỏi audio để giảm nhiễu — ARCHITECTURE.md §8):
  - **ESP32 classic**: motor qua L298N (giữ L298N V1 vì firmware đã chạy; TB6612FNG dự phòng cho firmware v2).
  - **ESP32-S3 N16R8**: audio (2× INMP441 + MAX98357A — đã có, pin đã test) + màn TFT SPI
    **VUÔNG tỉ lệ 1:1** [model CHƯA QUYẾT — quyết định 2026-07-09, xem mục 2.E; đề xuất ILI9488
    480×320 (3:2) cũ không còn khớp đề bài].
- **Nguồn 2 chế độ**: bench = adapter 12V (khuyến nghị cho toàn bộ quá trình ráp/test); mobile = pack Li-ion 3S **có BMS** [CẦN VERIFY pack 18650×3 hiện tại — không BMS thì ngưng dùng].
- **Giao tiếp**: WiFi 2.4GHz WebSocket (PC↔ESP32 motor port 81, PC↔ESP32-S3 planned Phase 6). Gateway Orange Pi đã bị loại khỏi V1 (PLAN_BACKEND_V1 quyết định #9).

### 1.2 Sơ đồ khối (ASCII)

```
                       WiFi LAN (router gia đình — CẦN: băng tần 2.4GHz cho ESP32)
   ┌──────────────────────────────┬──────────────────────────────┐
   │                              │                              │
┌──┴───────────────────┐   ┌──────┴───────────────┐   ┌──────────┴──────────┐
│ PC / HOME HUB        │   │ THÂN ROBOT           │   │ Parent App (browser)│
│ AI, FastAPI, STT/TTS │   │                      │   │ local + named tunnel│
│ SQLite, ChromaDB     │   │ ┌──────────────────┐ │   └─────────────────────┘
│ (nguồn riêng, KHÔNG  │   │ │ ĐIỀU KHIỂN       │ │
│  lấy điện từ robot)  │   │ │ ESP32 MOTOR      │ │        [V1 BẮT BUỘC]
└──────────────────────┘   │ │  └─ L298N        │ │  ESP32 motor + L298N + 2 motor DC + caster
                           │ │      ├─ Motor T  │ │  ESP32-S3 + 2×INMP441 + MAX98357A + loa
                           │ │      └─ Motor P  │ │  Màn TFT VUÔNG 1:1 [model CHƯA QUYẾT — 2.E]
                           │ └──────────────────┘ │  Nguồn: fuse + switch + 2 buck 5V
                           │ ┌──────────────────┐ │  E-stop motor + mute mic + LED status
                           │ │ CẢM BIẾN/GIAO TIẾP│ │
                           │ │ ESP32-S3 N16R8   │ │        [V1 OPTIONAL]
                           │ │  ├─ I2S mic ×2   │ │  Pack 3S+BMS (chạy không dây), đế chống
                           │ │  ├─ I2S amp→loa  │ │  trượt, lưới loa, quạt 5V nếu nóng
                           │ │  └─ SPI → TFT    │ │
                           │ └──────────────────┘ │        [V2 — PHỤ LỤC A]
                           │ ┌──────────────────┐ │  Camera, ultrasonic/ToF, dock + IR beacon,
                           │ │ NGUỒN            │ │  touch sensor, nút SOS, đo áp pin,
                           │ │ 12V adapter(bench)│ │  follow-me, Gateway Orange Pi, khung in 3D
                           │ │ hoặc 3S+BMS (chạy)│ │
                           │ │ fuse→switch→rails │ │        [KHÔNG LÀM]
                           │ └──────────────────┘ │  Face recognition (SRS v2 §3.5 CẤM),
                           └──────────────────────┘  robot-to-robot P2P, pack pin tự chế
```

### 1.3 Ánh xạ chức năng → phần cứng

Mọi chức năng lấy từ file .md của dự án; không bịa thêm. Trạng thái: ✅ đã chạy · 🔧 có phần cứng/firmware một phần · ⬜ planned.

| Chức năng (nguồn) | Trạng thái | Phần cứng đảm nhiệm |
|---|---|---|
| Di chuyển tiến/lùi/rẽ/xoay + joystick Parent App (`Robot_BI.ino`, SRS v2 §3.4, spec 008) | ✅ | ESP32 classic + L298N + 2 motor DC kit + 2 bánh + caster |
| Watchdog tự dừng khi mất lệnh — 2000ms (`Robot_BI.ino:40`) | ✅ | firmware ESP32 motor (không thêm linh kiện) |
| Ngôn ngữ cơ thể theo cảm xúc: lắc lư, quay 90°, spin 360° (MASTER_PLAN Stage 1.5, EMO §8) | ⬜ | dùng chính 2 motor — KHÔNG cần servo đầu/cổ |
| Lắc lư theo nhạc (SRS v2 §7.1, MASTER_PLAN Stage 5) | ⬜ | như trên |
| Nghe bé nói — STT (SRS v2 §5.3; đường robot: PLAN_BACKEND_V1 Phase 6) | ✅ PC / ⬜ robot | 2× INMP441 I2S trên ESP32-S3 |
| Bi nói — TTS chunked (SRS v2 §5.4) | ✅ PC / ⬜ robot | MAX98357A + loa (4Ω 3W [đề xuất]) |
| Phát hiện tiếng khóc — mic riêng khỏi STT (SRS v2 §8.2, PROJECT.md Protected) | ✅ PC | INMP441 thứ 2 (kênh phải) |
| Mom-talk / audio monitor / puppet (API_CONTRACT §13) | ✅ PC | dùng chung loa + mic trên |
| Wake word "Bi ơi" (disabled, chưa train — MASTER_PLAN Stage 0, WAKEWORD_GUIDE) | 🔧 | mic luôn cấp điện → công tắc **mute mic vật lý** bắt buộc |
| Mặt biểu cảm + flashcard (spec mặt 2026-07-09: màn VUÔNG 1:1, chỉ đôi mắt, sáng trên nền đen — DESIGN_SPEC mục 14) | ✅ UI web / ⬜ màn thật | TFT SPI vuông 1:1 [model CHƯA QUYẾT] + backlight PWM; firmware vẽ đầy khung, góc bo do vỏ |
| Màn "mặt ngủ" / giảm sáng ban đêm (EMO §9.2; 2026-07-09: **màn tối = Bi ngủ = camera không chạy** — màn hình chính là đèn báo trạng thái) | ⬜ | MOSFET PWM backlight (GPIO15 [đề xuất]) |
| WiFi setup portal + add-wifi từ app + register (`Robot_BI.ino`, API_CONTRACT §16) | ✅ | ESP32 (NVS Preferences) — không thêm linh kiện |
| Trạng thái nhìn bằng mắt (nguồn/motor-armed/WiFi) | ⬜ | ⚠ Quyết định 2026-07-09: **KHÔNG LED riêng làm tín hiệu trạng thái với người dùng — màn hình chính là đèn báo** (màn tối = Bi ngủ = camera không chạy). Giữ hay bỏ 3 LED kỹ thuật (nguồn/motor-armed/WiFi, giấu trong vỏ, phục vụ lắp ráp/an toàn e-stop): **[CHƯA QUYẾT]** |
| An toàn trẻ em: dừng motor khẩn cấp | ⬜ | công tắc e-stop cắt rail motor |
| Tránh vật cản <20cm (MASTER_PLAN Stage 5, SRS v1 §3.5) | ⬜ V2 | HC-SR04/ToF — Phụ lục A |
| Dock sạc + auto-dock IR; `go_home` hiện CHỈ stop (SRS v2 §3.7, PLAN_BACKEND_V1 §2.3) | ⬜ V2 | dock + IR beacon — Phụ lục A |
| Camera + motion detect; V1 KHÔNG camera (PLAN_BACKEND_V1 quyết định #10) | ⬜ V2 | ESP32-CAM/IMX219 — Phụ lục A. ⚠ 2026-07-09: **KHÔNG privacy LED** — mô hình 3 trạng thái Ngủ/Thức/Bố-mẹ-xem, "Bố mẹ xem" cố ý giống hệt "Thức" (docs/CALL_SPEC.md) |
| Cảm biến chạm/xoa đầu (SRS v1+v2 §3.6) | ⬜ V2 | touch capacitive trên ESP32-S3 — Phụ lục A |
| Nút SOS vật lý (SRS v1 §3.6, MASTER_PLAN §14.4) | ⬜ V2 | nút GPIO — Phụ lục A |
| Đo áp pin + cảnh báo pin yếu (MASTER_PLAN Stage 5) | ⬜ V2 | voltage divider → ADC ESP32 — Phụ lục A |
| Follow-me (experimental v1.5 — MASTER_PLAN §14.4) | ⬜ V2 | camera + obstacle + SOS — Phụ lục A |
| Face recognition | ❌ KHÔNG LÀM | SRS v2 §3.5 cấm vì quyền riêng tư |

Chức năng thuần phần mềm (LLM chain, Learning Hub, Parent App, quota/thanh toán, social, SafetyFilter, RAG…) chạy trên PC Hub — không phát sinh linh kiện robot.

### 1.4 Phân mức

| Mức | Hạng mục |
|---|---|
| **V1 bắt buộc** | ESP32 motor, ESP32-S3, L298N, 2 motor + bánh kit + caster, 2× INMP441, MAX98357A, loa, màn TFT SPI vuông 1:1 [model CHƯA QUYẾT — 2.E], 2 buck 5V, cầu chì + đế, công tắc chính, e-stop motor, mute mic, tụ lọc/decoupling, dây/connector/protoboard, adapter 12V bench, multimeter |
| **V1 optional** | Pack 3S có BMS + sạc (chạy không dây), USB power meter, lưới loa, LED status, đế cao su, quạt 5V nhỏ (chỉ nếu đo thấy nóng) |
| **V2 (Phụ lục A)** | Camera, ultrasonic/ToF, dock + IR beacon, touch sensor, nút SOS, đo áp pin, Gateway Orange Pi, khung in 3D, TB6612FNG thay L298N, pin nâng cao |
| **Không làm** | Face recognition, follow-me khi chưa có obstacle safety, auto-dock khi chưa có cảm biến, robot-to-robot P2P, pack lithium tự chế, motor công suất lớn |

---

## 2. Danh sách linh kiện (BOM)

> "SL" = số lượng khuyến nghị mua (gồm dự phòng hợp lý). Đã có sẵn (theo `docs/HARDWARE.md`): PC, ESP32, ESP32-S3,
> INMP441×2, MAX98357A, L298N, kit xe + motor + bánh, 18650×3 [CẦN VERIFY BMS], 1 buck.
> Model không được docs chỉ định đều là **[đề xuất]** kèm thay thế.

### A. Máy chủ / Home Hub

| Tên | Thông số / Model gợi ý | SL | Vai trò | Ghi chú / thay thế |
|---|---|---|---|---|
| PC/laptop hub | ≥16GB RAM, GPU (đã có RTX 2060S), chạy 24/7 | 1 (có) | Toàn bộ AI stack | Đặt nơi thoáng, nguồn riêng |
| Router WiFi | Có băng tần **2.4GHz** phủ chỗ robot chạy | 1 (có?) | ESP32/S3 không dùng 5GHz | Router chỉ 5GHz → bật thêm SSID 2.4GHz |
| UPS mini | Giữ PC vài phút | 1 | OPT — hub không chết đột ngột | [đề xuất] |

### B. Vi điều khiển

| Tên | Thông số / Model gợi ý | SL | Vai trò | Ghi chú / thay thế |
|---|---|---|---|---|
| ESP32 DevKit (motor) | ESP32-WROOM-32 có USB | 1 (có) +1 dự phòng | Chạy firmware motor hiện tại | Thay thế: ESP32 DevKitC / NodeMCU-32S |
| ESP32-S3 DevKit | **N16R8** (16MB flash, 8MB octal PSRAM) | 1 (có) +1 dự phòng | Audio + display (test firmware dùng PSRAM) | GPIO35/36/37 bị PSRAM chiếm — xem mục 4 |
| Cáp USB data | Có dây data (không phải cáp sạc-only), ≤1m | 2–3 | Nạp firmware + debug serial | Cáp rởm là nguồn lỗi số 1 |

### C. Motor / di chuyển

| Tên | Thông số / Model gợi ý | SL | Vai trò | Ghi chú / thay thế |
|---|---|---|---|---|
| Motor DC + hộp số | Theo kit — nhiều khả năng **TT motor 3–6V 1:48** [CẦN VERIFY nhãn kit] | 2 (có) +2 dự phòng | Di chuyển 2 bánh vi sai | Nếu TT 3–6V: KHÔNG cấp thẳng 11.1V — xem mục 3 |
| Bánh xe | Theo kit (bánh 65mm cho TT motor) | 2 (có) | — | — |
| Caster wheel | Bánh mắt trâu đỡ đầu/đuôi xe | 1–2 (có theo kit?) | Cân bằng khung 2 bánh chủ động | Chọn loại kín — không kẹt tóc/thảm |
| Driver L298N | Module L298N có tản nhiệt | 1 (có) +1 dự phòng | Firmware hiện tại viết cho L298N | Sụt áp nội ~2–3V, nóng khi tải — cần thoáng |
| Driver nâng cấp | **TB6612FNG** (1.2A/kênh, 3.2A peak) | 1 | V2 — thay L298N khi làm firmware v2 | [đề xuất] Thay thế: DRV8833; KHÔNG dùng BTS7960 (quá mạnh). Chỉ thay khi đã đo stall <1.2A/kênh |
| Dây motor | Silicone 20–22AWG, 2 màu | 2m | Chịu dòng motor + rung | KHÔNG dùng jumper Dupont cho dòng motor |
| Đầu nối motor | JST-XH 2 pin hoặc screw terminal | 4 bộ | Tháo lắp không hàn lại | Dây lỏng gây chạy giật |
| Ốc, spacer, mount | Bộ M2.5+M3 + đai ốc + long đen | 1 bộ | Cố định motor/board | — |

**Cảnh báo trẻ em:** motor TT lực nhỏ nhưng bánh răng + khe bánh xe vẫn **kẹp được tóc/ngón tay trẻ**. Vỏ V1 phải che kín hộp số, khe hở bánh <5mm hoặc có chắn; tốc độ cap thấp trong phần mềm (backend đã có clamp 5s + speed 0–100).

### D. Âm thanh

| Tên | Thông số / Model gợi ý | SL | Vai trò | Ghi chú / thay thế |
|---|---|---|---|---|
| INMP441 | I2S digital mic | 2 (có) +1 dự phòng | STT + cry detection | Cấp đúng **3.3V** — 5V làm hỏng mic. Thay thế: SPH0645 (phải đổi code) |
| MAX98357A | I2S class-D amp 3W | 1 (có) +1 dự phòng | Loa robot | **SPK− tuyệt đối KHÔNG nối GND** (đầu ra BTL) |
| Loa | **4Ω 3W full-range 40–50mm** [đề xuất] | 1 +1 dự phòng | Phát TTS/nhạc | Thay thế: 8Ω 2–3W (nhỏ tiếng hơn, êm tai trẻ hơn — quyết định mua hàng #2, mục 7.2) |
| Dây loa | 22–24AWG xoắn đôi ~30cm | 1 | Amp→loa | Không đi song song sát dây motor |
| Lưới che loa | Lưới kim loại/vải 40–50mm | 1 | OPT — chống trẻ chọc màng loa | Bắt buộc nếu loa hướng ra ngoài vỏ |
| Foam chống rung | Mút EVA 2–3mm + vòng đệm loa | ít | OPT — giảm rung vỏ → giảm lọt tiếng vào mic | — |

**Bố trí mic (chống echo):** 2 mic đặt **xa loa nhất có thể** (mic trán/đỉnh đầu hướng trước, loa bụng/hông dưới hướng ra ngoài), đệm cao su cách rung; lỗ mic Ø1–2mm thông thoáng. Echo control V1 = **half-duplex** phần mềm (hub tắt mic khi phát TTS — PLAN_BACKEND_V1 Phase 6), phần cứng không cần AEC.

### E. Màn hình

> **QUYẾT ĐỊNH 2026-07-09 — Mặt Bi = màn hình VUÔNG tỉ lệ 1:1** (phần cứng không mua được
> màn tròn; nguồn: phiên thiết kế 2026-07-09, spec mặt ở `docs/DESIGN_SPEC.md` mục 14):
> - Màn **vuông 1:1**; **firmware vẽ đầy khung**; **góc bo do vỏ máy** (không trông chờ màn bo góc).
> - Nội dung mặt: **chỉ đôi mắt sáng trên nền đen** (5 trạng thái: ngủ · thức · nghe · vui · buồn —
>   3 tham số chiều cao/độ cong/độ nghiêng của cùng đôi mắt). Màu mắt: **TRẮNG `#FFFFFF` trên nền
>   đen — đã chốt 2026-07-10**.
> - **Màn tối = Bi ngủ = camera không chạy.** **KHÔNG có LED riêng** — màn hình chính là đèn báo.
> - Hệ quả BOM: đề xuất ILI9488 3.5" 480×320 và ST7796 4.0" 480×320 (đều tỉ lệ 3:2) **không còn
>   khớp đề bài** — cần chọn model TFT SPI vuông (ví dụ lớp màn 480×480 hoặc 720×720 IPS SPI/RGB,
>   logic 3.3V); model cụ thể **[CHƯA QUYẾT]**, chốt ở quyết định mua hàng #3 (mục 7.2).
>   Lưu ý dòng chữ cũ "khớp 1:1 canvas 480×320" nghĩa là 1:1 *pixel* với canvas web cũ,
>   KHÔNG phải tỉ lệ khung — canvas `robot_display` sẽ vẽ lại theo khung vuông ở phase Display.

| Tên | Thông số / Model gợi ý | SL | Vai trò | Ghi chú / thay thế |
|---|---|---|---|---|
| Màn TFT SPI | **VUÔNG 1:1, logic 3.3V — model [CHƯA QUYẾT]** (quyết định #3 mục 7.2) | 1 (+1 nếu sợ vỡ) | Mặt robot — vẽ đầy khung, góc bo do vỏ | Đề xuất cũ ILI9488 3.5"/ST7796 4.0" (480×320, 3:2) đã bị lật bởi quyết định màn vuông 2026-07-09. [CẦN VERIFY] mức logic module thực mua trước khi cấp 5V |
| Level shifter | TXS0108E | 0–1 | CHỈ nếu module đòi logic 5V (hiếm) | [CẦN VERIFY] theo module thực |
| Backlight control | MOSFET AO3400/NPN 2N2222 + trở | 1 | OPT — PWM giảm sáng ban đêm | [CẦN ĐO] dòng BL (thường 100–150mA) — GPIO không kéo trực tiếp nổi. Chưa cần thì BL→3.3V cố định |
| Cáp nối màn | Dupont F-F 20cm chất lượng, hoặc hàn header | 1 bộ | SPI ≤15cm | Dây SPI dài dễ lỗi, tránh chạy sát dây motor |
| Mica bảo vệ màn | Acrylic trong 2mm cắt theo màn | 1 | OPT — trẻ chạm/va | Vát cạnh |
| Mount màn | Ốc M3 + standoff nylon | 1 bộ | Cố định màn lên vỏ | — |

### F. Nguồn

| Tên | Thông số / Model gợi ý | SL | Vai trò | Ghi chú / thay thế |
|---|---|---|---|---|
| **Adapter 12V bench** | 12V DC **3A**+, jack 5.5×2.1mm, hàng có nhãn | 1 | Test toàn bộ điện tử không cần pin — chế độ khuyến nghị | Không mua adapter trôi nổi |
| Pack pin 3S có BMS | Li-ion 3S 11.1V, BMS tích hợp ≥10A, 2000–3500mAh, đầu XT30 | 1 | OPT — chạy không dây (quyết định #1) | Thay thế an toàn hơn: 3× cell 18650 **protected** + đế + sạc rời XTAR/Nitecore. **Pack 18650×3 hiện tại [CẦN VERIFY BMS] — không có → NGƯNG DÙNG.** KHÔNG tự hàn pack |
| Sạc pin | CC/CV **12.6V** 1–2A đúng chuẩn 3S, hoặc sạc rời chuyên dụng | 1 | OPT | Không sạc qua đêm không giám sát; không sạc trong vỏ kín |
| Buck 5V #1 | **5V/3A** in 7–24V — MINI560 5V [đề xuất] | 1 +1 dự phòng | ESP32 motor + L298N logic | Thay thế: MP1584 chỉnh sẵn; LM2596 (dễ chỉnh sai). Verify đúng 5.0V TRƯỚC khi cắm tải |
| Buck 5V #2 | **5V/3A** riêng | 1 +1 dự phòng | ESP32-S3 + MAX98357 + TFT | Tách rail để nhiễu motor không lọt audio |
| Cầu chì + đế | **5A** [giá trị tạm — chốt sau khi ĐO stall] + đế inline/blade | 1 đế + 5 con | Bảo vệ ngắn mạch | Đặt **ngay sau nguồn**, trước mọi thứ |
| Công tắc nguồn chính | Rocker ≥5A/12VDC | 1 +1 | Tắt toàn robot | Vị trí người lớn dễ với, trẻ khó nghịch |
| Công tắc e-stop motor | Rocker/toggle đỏ ≥5A, chỉ cắt **rail motor** | 1 | Dừng motor tức thời, WiFi/audio/display vẫn sống | Thay thế: nút nấm emergency latching (quyết định #5) |
| Chống ngược cực | Diode Schottky ≥5A (SS54) hoặc module ideal-diode; tối thiểu connector khóa chiều XT30 | 1 | Cắm ngược pin = chết cả dàn | Diode chịu sụt ~0.4V — chấp nhận được |
| Dây nguồn | Silicone **18AWG** cho VBAT/motor; 22AWG cho 5V | 2m/loại | An toàn dòng motor | Không dùng jumper mảnh cho nguồn |
| Connector nguồn | XT30 (pin), DC jack 5.5×2.1 panel (adapter), JST-XH (5V nhánh) | 3–5/loại | Tháo lắp an toàn, khóa chiều | XT60 nếu dây to |
| Terminal block | Domino 2P–4P hoặc Wago 221 | 5 | Điểm chia nguồn + star ground | — |
| USB power meter | Đo V/A cổng USB | 1 | OPT — debug dòng nhanh | — |
| Multimeter | VDC/ADC/thông mạch, **có dải 10A** | 1 | BB — đo stall, sụt áp, thông mạch | UNI-T UT61 series [đề xuất] |

### G. Linh kiện thụ động / phụ trợ

| Tên | Thông số / Model gợi ý | SL | Vai trò | Ghi chú / thay thế |
|---|---|---|---|---|
| Tụ electrolytic 1000µF | **25V** (rail 12V max 12.6V — margin 2×) | 3 | Đầu vào +12V L298N, hấp thụ xung motor | Đúng cực, đặt sát L298N |
| Tụ electrolytic 470µF | 25V | 4 | Đầu vào/ra 2 buck | — |
| Tụ electrolytic 100µF | 16V | 6 | 5V tại ESP32, MAX98357, TFT | Sát chân VIN module |
| Tụ ceramic 0.1µF | 50V | 20 | Decoupling cạnh mọi IC/module + chân VDD mic | — |
| Điện trở 10kΩ | 1/4W | 10 | Pull-up/down, gate MOSFET | — |
| Điện trở 220Ω–1kΩ | 1/4W mỗi loại 10 | 20 | LED, hạn dòng | — |
| Diode flyback | 1N5819/SS14 | 5 | OPT — chỉ nếu thêm relay/motor rời (L298N có diode nội) | — |
| TVS diode | SMBJ15A | 2 | OPT — chống xung cắm rút rail 12V | — |
| Ferrite bead / LC | Bead 5A hoặc 10µH + tụ trên 5V audio | 2 | OPT — lắp nếu test thấy rè (mục 5 bước 11) | — |
| LED 5mm | Xanh (nguồn), đỏ (motor armed), vàng (WiFi) | 6 | ⚠ 2026-07-09: không LED làm tín hiệu trạng thái với người dùng — nếu giữ, chỉ là LED kỹ thuật giấu trong vỏ. Giữ/bỏ: **[CHƯA QUYẾT]** | Kèm trở 1kΩ |
| Nút nhấn tact | 6×6mm | 5 | Reset/BOOT ra ngoài vỏ nếu cần | — |
| Công tắc mute mic | Gạt 2 chân nhỏ (dòng mic ~3mA) | 1 +1 | Cắt 3.3V VDD 2 mic — mute vật lý thật | Dán nhãn 🎤/✕ trên vỏ |
| Header pin 2.54 | Đực + cái, thẳng + góc | 5 dải/loại | Hàn module lên perfboard | — |
| Screw terminal PCB | 2P/3P 5.08mm | 10 | Motor/nguồn lên board | — |
| Jumper Dupont | M-M, M-F, F-F ×40 mỗi loại | 120 | Prototype tín hiệu | KHÔNG dùng cho nguồn motor |
| Dây silicone tín hiệu | 24–26AWG nhiều màu | 5m | Đi dây cố định trong vỏ | — |
| Heat shrink | Bộ Ø1–10mm | 1 hộp | Bọc mối hàn | — |
| Cable tie + đế dán | 2.5mm | 100 | Gọn dây, strain relief | — |
| Ốc/standoff | Bộ M2.5+M3 nylon + đồng | 1 hộp | Board cách vỏ — KHÔNG áp trực tiếp | — |
| Perfboard | 7×9cm + 5×7cm, lỗ mạ 2 mặt | 4 | Board phân phối nguồn + tín hiệu | PCB đặt in để sau khi layout đứng yên |
| Breadboard | 830 lỗ | 1–2 (có?) | OPT — thử nhanh trước khi hàn | Không dùng cho dòng motor |

### H. Vỏ / cơ khí

| Tên | Thông số / Model gợi ý | SL | Vai trò | Ghi chú / thay thế |
|---|---|---|---|---|
| Khung V1 | Kit xe hiện có (đế) + hộp thân mica 3mm / PVC foam 5mm / hộp ABS gia công tay | 1 | Không cần đẹp — cần **kín, chắc, tháo bằng ốc** | Khung in 3D PLA = V2 khi chốt kích thước (MASTER_PLAN Stage 5) |
| Vật liệu vỏ | Mica 3mm hoặc PVC foam 5mm + keo + ke góc | 1 bộ | Nhẹ, dễ cắt lỗ | — |
| Lỗ thoát âm loa | Cụm lỗ Ø3–4mm hoặc khe + lưới | — | Trước màng loa | — |
| Khe tản nhiệt | Gần L298N và 2 buck, đối lưu dưới→trên | — | L298N nóng khi tải | Kiểm nhiệt ở bước test 15 |
| Khay pin | Khay riêng + đai velcro, vách ngăn cách board | 1 | Pin không xê dịch khi lật robot | Đầu pin không tì cạnh sắc |
| Strain relief | Kẹp dây tại mọi điểm xuyên vách | — | Dây không chịu lực tại mối hàn | — |
| Chân cao su | Dải quanh mép đáy | 4 | OPT — giảm rung + chống trượt | — |

### I. Dụng cụ

| Tên | Thông số / Model gợi ý | SL | Vai trò | Ghi chú |
|---|---|---|---|---|
| Multimeter dải 10A | (đã liệt kê nhóm F) | 1 | BB — trung tâm mọi bước test | — |
| Mỏ hàn 60W điều nhiệt | Hakko clone T12 [đề xuất] | 1 | BB | + đế, thiếc 0.8mm có flux, flux riêng |
| Heat gun | (hoặc bật lửa cẩn thận) | 1 | BB — co heat shrink | — |
| Kìm tuốt + kìm cắt | — | 1 bộ | BB | — |
| Crimp tool JST/Dupont | — | 1 | OPT — tự bấm connector | — |
| Clamp meter DC | (hoặc dùng dải 10A multimeter) | 1 trong 2 | BB — **đo stall current motor** | Bắt buộc trước khi chốt cầu chì/driver |
| Bench PSU 0–20V giới hạn dòng | — | 1 | OPT (rất nên có) — test module mới an toàn | — |
| Logic analyzer 8ch / Oscilloscope | — | 1 | OPT — debug I2S/SPI/nhiễu sâu | — |
| Túi chống cháy LiPo | — | 1 | OPT (BB nếu sạc pin trong nhà thường xuyên) | Sạc trên mặt không cháy |

---

## 3. Thiết kế nguồn

### 3.1 Rail điện áp

| Rail | Điện áp | Cấp cho | Nguồn |
|---|---|---|---|
| VBAT | 9.0–12.6V (3S) hoặc 12V adapter | L298N +12V (motor) | Pin/adapter qua cầu chì + công tắc + e-stop |
| 5V #1 | 5.0V | ESP32 motor + L298N logic (nếu bỏ jumper) | Buck #1 |
| 5V #2 | 5.0V | ESP32-S3 + MAX98357A + TFT | Buck #2 |
| 3.3V | 3.3V | INMP441 ×2 (qua công tắc mute), logic | LDO onboard mỗi devkit |

### 3.2 Ước tính dòng tiêu thụ

| Tải | Rail | Dòng | Nguồn số liệu |
|---|---|---|---|
| ESP32 motor (WiFi active) | 5V#1 | tb ~120mA, **peak 300–500mA** | ước lượng datasheet |
| L298N logic | 5V#1 | ~50mA | ước lượng |
| ESP32-S3 N16R8 (WiFi+I2S+SPI) | 5V#2 | tb ~150mA, **peak 400–600mA** | ước lượng (PSRAM octal + WiFi) |
| TFT ILI9488 + backlight | 5V#2/3.3V | **[CẦN ĐO]** (thường 100–180mA, chủ yếu BL) | đo khi có module |
| MAX98357A + loa 4Ω 3W | 5V#2 | im lặng ~3mA; **peak ~0.8–1.0A** | ước lượng (3W/4Ω @5V) |
| INMP441 ×2 | 3.3V | ~3mA tổng | datasheet |
| 2× motor TT không tải | VBAT | ~150–250mA/motor | **[CẦN ĐO kit thật]** |
| 2× motor TT **stall** | VBAT | **[CẦN ĐO — KHÔNG GIẢ ĐỊNH]** (TT @6V thường 0.7–1.2A/motor; áp cao hơn → lớn hơn nhiều) | đo bằng dải 10A, giữ trục 1–2s |

**Tổng 5V#2 peak ước:** ~0.6 + 1.0 + 0.18 ≈ **1.8A** → buck 3A margin ~40%: ĐẠT. **5V#1 peak:** ~0.55A → dư nhiều: ĐẠT. **Rail motor:** chốt sau khi đo stall.

### 3.3 Chọn pin & sạc

- **Bench (khuyến nghị cho toàn bộ ráp/test):** adapter 12V/3A — không rủi ro pin.
- **Mobile:** pack Li-ion 3S 11.1V **có BMS** (quá sạc/quá xả/quá dòng ≥10A), 2000–3500mAh [đề xuất]; hoặc 3 cell 18650 protected + sạc rời chuyên dụng (an toàn nhất, hơi bất tiện). Mục tiêu chạy ≥2 giờ (MASTER_PLAN Stage 5) — [CẦN ĐO] dòng thực để tính dung lượng chính xác.
- **Sạc:** CC/CV 12.6V 1–2A đúng chuẩn 3S. Không sạc qua đêm không giám sát, không sạc trong vỏ kín, sạc trên mặt không cháy.
- **Pack 18650×3 hiện tại: [CẦN VERIFY] có BMS không — không có → ngưng dùng, thay pack có BMS.**

### 3.4 Sơ đồ phân phối nguồn

```
                                (bench)  DC jack 5.5×2.1 panel ── Adapter 12V/3A
                                            │   (chỉ cắm 1 trong 2 nguồn)
  Pack 3S + BMS ── XT30 ──┬─────────────────┘
                          │
                     [CẦU CHÌ 5A]  ← giá trị tạm, chốt sau khi ĐO stall
                          │
                   [CÔNG TẮC CHÍNH]
                          │
                ┌─────────┴────────────┐  ← điểm chia nguồn + STAR GROUND (terminal block)
                │                      │
        ┌───────┴───────┐      ┌───────┴────────┐
        │ RAIL MOTOR    │      │ RAIL LOGIC     │
        │               │      │                │
   [E-STOP MOTOR]  [Buck 5V#1] │           [Buck 5V#2]
        │               │      │                │
   ┌────┴────┐   ESP32 motor   │        ┌───────┼──────────┐
   │ + tụ 1000µF/25V│  (+ L298N logic   │   ESP32-S3   MAX98357A   TFT ILI9488
   │  sát L298N +12V│   nếu bỏ jumper)  │   (+100µF)   (+100µF)    (+100µF)
   └────┬────┘                          │        │
      L298N ── Motor T + Motor P        │   3.3V LDO onboard S3 ──[SW MUTE]── INMP441 ×2
   (diode nội có sẵn trên module)
```

### 3.5 Quy tắc bắt buộc

1. **Cầu chì ngay sau nguồn**, trước công tắc.
2. **E-stop chỉ cắt rail motor** — đập e-stop thì robot đứng im nhưng WiFi/audio/display vẫn sống (dễ debug + Bi vẫn nói được).
3. **2 buck riêng** — không dùng chung 1 buck cho motor-logic và audio.
4. **Vị trí tụ:** 1000µF/25V + 0.1µF sát +12V L298N; 470µF đầu vào/ra mỗi buck; 100µF + 0.1µF sát VIN của ESP32 motor, ESP32-S3, MAX98357A, TFT; 0.1µF cạnh VDD mỗi INMP441.
5. **Star ground:** mọi GND gặp nhau tại MỘT terminal block cạnh công tắc chính. Không nối GND kiểu chuỗi từ L298N sang board audio. Dây GND tín hiệu ESP32↔L298N vẫn đi kèm bó tín hiệu (return path).
6. **L298N jumper 5V-EN:** với VBAT ≤12.6V được phép giữ jumper (L298N tự cấp logic), nhưng **không dùng chân 5V của L298N cấp ESP32**. Sạch hơn: bỏ jumper, cấp logic từ buck #1. Chọn 1 trong 2, ghi vào sổ ráp.
7. **⚠️ Điện áp motor:** nếu motor là TT 3–6V, VBAT 11.1V qua L298N (sụt ~2–3V) vẫn ~8–9V > định mức → **bắt buộc** một trong: (a) cap PWM duty ~50–60% trong firmware, (b) buck 6V riêng cho motor rail, (c) nguồn 2S cho motor. [CẦN VERIFY nhãn motor trước — quyết định #4].
8. **Bảo vệ:** chống ngược cực (diode/ideal-diode/XT30 khóa chiều); BMS lo quá xả/quá dòng phía pin; cầu chì lo ngắn mạch hệ thống.
9. **Test sụt áp:** đo 5V tại chân ESP32 motor và ESP32-S3 lúc lệnh forward full-speed từ đứng yên (bánh nâng khỏi đất) — không được tụt dưới **4.75V**; tụt → tăng tụ, kiểm dây/buck.

---

## 4. Sơ đồ đấu nối & bảng pinout

Trạng thái: ✅ = CONFIRMED (từ firmware hiện tại) · 🟡 = PROPOSED [CẦN VERIFY trước khi hàn] · 🔒 = RESERVED V2 · ⛔ = CẤM DÙNG.

### 4.1 ESP32 motor → L298N → motor (✅ pin từ `Robot_BI.ino`)

```
ESP32 (classic)                    L298N module                       Motors
─────────────                      ────────────                       ──────
GPIO26 ──────────────────────────► IN1  ┐
GPIO27 ──────────────────────────► IN2  ├─ kênh A ── OUT1/OUT2 ────► Motor TRÁI
GPIO25 (PWM 1kHz) ───────────────► ENA  ┘
GPIO14 ──────────────────────────► IN3  ┐
GPIO12 ──────────────────────────► IN4  ├─ kênh B ── OUT3/OUT4 ────► Motor PHẢI
GPIO13 (PWM 1kHz) ───────────────► ENB  ┘
GND    ──────(dây GND đi kèm bó tín hiệu)──► GND L298N

Buck 5V#1 ───► ESP32 VIN/5V
Buck 5V#1 ───► L298N +5V logic (nếu BỎ jumper 5V-EN — mục 3.5.6)
RAIL MOTOR (sau E-STOP) + tụ 1000µF ───► L298N +12V
```
- Chiều quay "trái/phải" thực tế [CẦN VERIFY khi chạy thử] — ngược thì đảo cặp dây OUT của motor đó (không sửa firmware).
- ⚠️ GPIO12 là strapping pin (MTDI): firmware hiện chạy được, nhưng nếu gặp **boot loop khi cắm đủ dây**, rút dây IN4 lúc boot để loại trừ.

### 4.2 ESP32-S3 → 2× INMP441 + MAX98357A (✅ pin từ firmware test)

```
ESP32-S3                    INMP441 TRÁI          INMP441 PHẢI          MAX98357A
────────                    ────────────          ────────────          ─────────
GPIO4 (I2S BCLK/SCK) ─────► SCK ────────────────► SCK ────────────────► BCLK
GPIO5 (I2S WS/LRC)  ─────► WS  ────────────────► WS  ────────────────► LRC
GPIO6 (I2S DATA IN) ◄────── SD ◄────────────────  SD   (2 mic chung dây SD — stereo L/R)
GPIO7 (I2S DATA OUT) ────────────────────────────────────────────────► DIN
3.3V ──[SW MUTE]──────────► VDD ────────────────► VDD
GND  ─────────────────────► GND ────────────────► GND ───────────────► GND
                            L/R ──► GND           L/R ──► 3.3V
Buck 5V#2 ────────────────────────────────────────────────────────────► VIN (MAX98357)
                                                            SPK+ ───► Loa (+)
                                                            SPK− ───► Loa (−)
```
- ⚠️ **SPK− KHÔNG BAO GIỜ nối GND** (đầu ra cầu BTL — nối là hỏng amp).
- ⚠️ INMP441 VDD = **3.3V** (5V hỏng mic). MAX98357 VIN = 5V.
- Chân GAIN MAX98357: để hở = 9dB; [CẦN VERIFY] sau khi nghe thử — GND=12dB, 3.3V=6dB; ưu tiên gain thấp (tai trẻ).
- Công tắc MUTE cắt 3.3V→VDD của **cả 2 mic** (mute vật lý thật, ESP32-S3 vẫn chạy).

### 4.3 ESP32-S3 → TFT ILI9488 SPI (🟡 PROPOSED — [CẦN VERIFY] với devkit + module màn cụ thể trước khi hàn)

```
ESP32-S3                        TFT ILI9488 3.5" SPI
────────                        ────────────────────
GPIO12 (FSPI SCK)  ───────────► SCK
GPIO11 (FSPI MOSI) ───────────► SDI/MOSI
GPIO13 (FSPI MISO) ◄─────────── SDO/MISO   (chỉ nối nếu cần đọc lại; có thể bỏ)
GPIO10 (FSPI CS)   ───────────► CS
GPIO9              ───────────► DC/RS
GPIO8              ───────────► RESET
GPIO15 (LEDC PWM)  ──[MOSFET/NPN]──► LED/BL   (hoặc BL→3.3V cố định nếu chưa cần PWM)
3.3V               ───────────► VCC   ← [CẦN VERIFY]: một số module nhận 5V (có LDO), đa số logic 3.3V
GND                ───────────► GND
```
- Lý do chọn GPIO8–13,15: **không** phải strapping của S3 (strapping: 0/3/45/46), **không** đụng USB (19/20), **không** đụng I2S audio (4/5/6/7), **không** đụng octal PSRAM N16R8 (35/36/37 — cấm).
- [CẦN VERIFY]: (a) sơ đồ pin devkit S3 thực có; (b) module màn có trở hạn dòng backlight chưa; (c) mức logic module.

### 4.4 Nút / công tắc / LED

```
[CÔNG TẮC CHÍNH]  VBAT sau cầu chì → toàn robot            (rocker, hông/lưng, người lớn dễ với)
[E-STOP MOTOR]    chỉ cắt RAIL MOTOR trước L298N +12V      (đỏ, trên đỉnh/lưng, đập tới trong 1 giây)
[SW MUTE MIC]     cắt 3.3V → VDD 2× INMP441                (gạt nhỏ cạnh "tai", nhãn 🎤/✕)
[BOOT/RESET]      dùng nút sẵn trên 2 devkit; vỏ che kín → nối tact switch song song ra vỏ (OPT)
[LED nguồn]       5V#2 ──1kΩ──► LED xanh ──► GND           (sáng = robot bật)
[LED motor armed] RAIL MOTOR ──chia áp 10kΩ+1kΩ──► LED đỏ  (sáng = motor có điện — e-stop chưa đập)
[LED WiFi/status] GPIO ESP32-S3 ──1kΩ──► LED vàng          (🔒 RESERVED — cần 1 dòng firmware, để V1.5)
⚠ 2026-07-09: cả 3 LED trên KHÔNG được lộ ra ngoài như tín hiệu trạng thái với bé/phụ huynh
  (màn hình chính là đèn báo; màn tối = Bi ngủ = camera không chạy). Nếu giữ thì giấu trong vỏ,
  chỉ phục vụ lắp ráp/chẩn đoán. Giữ/bỏ: [CHƯA QUYẾT].
```

### 4.5 Bảng pinout — ESP32 classic (motor board)

| Chân MCU | Nối tới linh kiện | Chức năng | Loại tín hiệu | Trạng thái / rủi ro |
|---|---|---|---|---|
| GPIO26 | L298N IN1 | Chiều motor trái | Digital OUT 3.3V | ✅ |
| GPIO27 | L298N IN2 | Chiều motor trái | Digital OUT 3.3V | ✅ |
| GPIO25 | L298N ENA | Tốc độ motor trái | PWM 1kHz 8-bit | ✅ |
| GPIO14 | L298N IN3 | Chiều motor phải | Digital OUT 3.3V | ✅ |
| GPIO12 | L298N IN4 | Chiều motor phải | Digital OUT 3.3V | ✅ strapping MTDI — boot loop thì rút thử (mục 4.1) |
| GPIO13 | L298N ENB | Tốc độ motor phải | PWM 1kHz 8-bit | ✅ |
| VIN/5V | Buck 5V#1 | Nguồn board | Power 5V | ✅ |
| GND | Star ground + bó tín hiệu L298N | Mass | — | ✅ |
| (trống) | ultrasonic/IR, encoder, ADC pin | — | — | 🔒 V2 (Phụ lục A) |
| — | WiFi | WS server port 81, watchdog 2000ms | — | ✅ firmware hiện tại |

### 4.6 Bảng pinout — ESP32-S3 N16R8 (audio + display board)

| Chân MCU | Nối tới linh kiện | Chức năng | Loại tín hiệu | Trạng thái / rủi ro |
|---|---|---|---|---|
| GPIO4 | 2×INMP441 SCK + MAX98357 BCLK | I2S bit clock | I2S CLK OUT 3.3V | ✅ |
| GPIO5 | 2×INMP441 WS + MAX98357 LRC | I2S word select | I2S WS OUT 3.3V | ✅ |
| GPIO6 | INMP441 SD (chung 2 mic) | Audio vào | I2S DATA IN 3.3V | ✅ |
| GPIO7 | MAX98357 DIN | Audio ra | I2S DATA OUT 3.3V | ✅ |
| GPIO12 | TFT SCK | SPI clock màn | FSPI CLK OUT 3.3V | 🟡 [CẦN VERIFY] |
| GPIO11 | TFT SDI/MOSI | SPI data ra màn | FSPI MOSI OUT 3.3V | 🟡 |
| GPIO13 | TFT SDO/MISO | SPI data về (có thể bỏ) | FSPI MISO IN 3.3V | 🟡 |
| GPIO10 | TFT CS | Chip select màn | Digital OUT 3.3V | 🟡 |
| GPIO9 | TFT DC/RS | Data/command màn | Digital OUT 3.3V | 🟡 |
| GPIO8 | TFT RESET | Reset màn | Digital OUT 3.3V | 🟡 |
| GPIO15 | MOSFET → TFT BL | Backlight PWM | LEDC PWM 3.3V | 🟡 (hoặc BL cố định 3.3V) |
| 3.3V | 2×INMP441 VDD (qua SW MUTE), TFT VCC | Nguồn mic + màn | Power 3.3V | ✅/🟡 |
| VIN/5V | Buck 5V#2 | Nguồn board | Power 5V | ✅ |
| GPIO16/17/18/21 | LED status, nút, touch V2 | — | — | 🔒 RESERVED (Phụ lục A) |
| GPIO0, 3, 45, 46 | — | strapping | — | ⛔ tránh dùng |
| GPIO19, 20 | USB devkit | USB D−/D+ | — | ⛔ |
| GPIO35, 36, 37 | PSRAM nội bộ | Octal PSRAM N16R8 | — | ⛔ **cấm — PSRAM chiếm** |

### 4.7 Quy tắc đi dây

| Đường | Loại dây | Đầu nối | Ghi chú |
|---|---|---|---|
| VBAT / rail motor | Silicone **18AWG** đỏ/đen | XT30 (pin), DC jack panel (adapter), screw terminal | Không jumper Dupont; xoắn đôi dây motor, ngắn nhất có thể |
| 5V các nhánh | Silicone 22AWG | JST-XH / terminal | — |
| Motor → L298N OUT | Silicone 20–22AWG | JST-XH 2P hoặc screw | Xa dây mic/loa |
| Loa | 22–24AWG xoắn đôi ~30cm | hàn + heat shrink | Không song song sát dây motor |
| Tín hiệu (I2S/SPI/IN1-4) | 24–26AWG / Dupont chất lượng | header 2.54 | SPI ≤15cm; I2S ngắn; GND đi kèm bó |
| Mọi dây xuyên vách vỏ | — | — | Strain relief bằng kẹp/cable tie; mối hàn bọc heat shrink |

---

## 5. Hướng dẫn lắp ráp

> Nguyên tắc: **mỗi bước chỉ thêm MỘT thứ mới** — fail ở bước nào, nguyên nhân nằm ở thứ vừa thêm.
> Bước 1–13 chạy bằng **adapter 12V bench**, KHÔNG dùng pin. Pin chỉ vào từ bước 13+ khi mọi thứ ổn.

| # | Bước | Chuẩn bị | Cách đấu/test | PASS | FAIL → kiểm gì trước |
|---|---|---|---|---|---|
| 1 | Đo nguồn vào | Multimeter, adapter 12V | Đo DC jack không tải | 11.5–12.5V ổn định | Adapter khác; dây jack |
| 2 | Buck không tải | 2 buck, cầu chì + công tắc đã đấu | Cấp 12V qua fuse+switch → đo ra buck | Cả 2 buck = 5.0V ±0.1 | Chỉnh vít / buck lỗi — thay |
| 3 | Buck có tải giả | Trở ~5Ω/10W hoặc bóng 12V (tải ~1A) | Tải 1A từng buck 15 phút | Giữ ≥4.9V, buck ấm (<60°C) | Buck dỏm — thay; kiểm dây |
| 4 | ESP32 motor "khô" | ESP32, cáp USB, PC | Cấp qua buck #1 (KHÔNG gắn L298N) → boot, WiFi, serial | Boot sạch, WiFi nối, log `WS server started` | Cáp USB; áp 5V; router 2.4GHz |
| 5 | L298N + motor (hạn dòng) | L298N, 2 motor **nâng khỏi đất**, tụ 1000µF đã hàn | Đấu mục 4.1; bench PSU giới hạn 1A nếu có; lệnh forward/stop | Motor quay/dừng đúng lệnh; **ĐO STALL TẠI ĐÂY** (giữ nhẹ trục 1–2s, đọc A) | Thứ tự IN1-4; jumper 5V-EN; GND chung; tụ |
| 6 | E-stop + watchdog | E-stop đã đấu vào rail motor | Đang forward → đập e-stop; test watchdog: forward rồi tắt router | E-stop dừng tức thời; watchdog dừng ≤2s | E-stop sai rail; watchdog xem serial |
| 7 | S3 speaker-only | S3, MAX98357, loa, firmware `ESP32S3_Speaker_Test` | Đấu mục 4.2 (chưa mic) → nạp test | 5 beep rõ, không rè | SPK− chạm GND? VIN 5V? GAIN? BCLK/LRC/DIN |
| 8 | Dual mic + loa | 2 INMP441, firmware `ESP32S3_Mic_Test` | Đấu đủ mục 4.2 → ghi 5s + phát lại | Nghe lại giọng cả 2 kênh, peak 2 kênh có số | Chân L/R (GND vs 3.3V); dây SD; VDD 3.3V |
| 9 | Display riêng | TFT + sketch demo TFT_eSPI/LovyanGFX | Đấu mục 4.3 **sau khi VERIFY pin** → test màu/chữ | Hình đúng, không sọc/trắng | VCC đúng mức? CS/DC/RST? hạ SPI 20MHz thử |
| 10 | Audio + display cùng lúc | Bước 8 + 9 gộp trên 1 board S3 | Loa phát + màn vẽ đồng thời | Không nhiễu chéo, không reset | Tụ 100µF các module; buck #2 đủ dòng (đo A) |
| 11 | Tích hợp motor (bánh trên không) | Toàn bộ điện tử trên khung, **bánh nâng khỏi đất** | Motor full speed + loa phát + màn vẽ | 5V không tụt <4.75V; audio không rè quá mức; không reset | Star ground; dây motor xa audio; ferrite/LC vào 5V#2; 3 tụ 0.1µF lên motor |
| 12 | WiFi/backend end-to-end | PC hub chạy backend | Register + điều khiển joystick từ Parent App Monitor | Lệnh đi–dừng nhạy, watchdog chạy, backend thấy robot | RSSI tại vị trí robot; router 2.4GHz; flow register hiện cần JWT thủ công (PLAN_BACKEND_V1) |
| 13 | Chạy đất tốc độ thấp | Sàn trống, người trực e-stop | Hạ bánh, speed ≤40%, tiến/lùi/xoay/dừng | Điều khiển đúng, dừng ngay, không giật | Đảo dây OUT motor; cap PWM (mục 3.5.7) |
| 14 | Vào vỏ | Vỏ khoét lỗ sẵn, standoff, cable tie | Lắp từng tầng (xem 5.1) + strain relief mọi dây xuyên vách | Lắp xong vẫn pass lại bước 11–13 | Dây bị kẹp/chạm vỏ; antenna ESP32 bị che kim loại |
| 15 | Rung / nhiễu / nhiệt | Robot hoàn chỉnh | Chạy 30 phút xen kẽ motor + TTS; đo nhiệt L298N/buck/MAX98357; lật nhẹ kiểm pin | Không mùi, không điểm >60°C, pin không xê dịch, ốc không lỏng | Khe tản nhiệt; giảm speed cap; L298N→TB6612 (V2) |

### 5.1 Bố trí trong vỏ & cân bằng (đặc thù robot bánh xe 2 bánh + caster)

- **Phân tầng "ồn" / "tín hiệu":** đáy = motor + driver + pin (tầng ồn, nặng); giữa = board logic; mặt trên/trước = màn + mic + loa (tầng tín hiệu).
- **Trọng tâm:** đặt pin (khối nặng nhất) **thấp và giữa 2 bánh chủ động, hơi lệch về phía caster** — trọng tâm thấp chống lật khi phanh/xoay spin 360°; không dồn nặng ra xa caster (bốc đầu khi lùi).
- **Cân bằng trái–phải:** pin/loa đặt lệch bên nào thì dồn linh kiện nhẹ sang bên kia; lệch trái–phải làm robot đi xiên dù 2 motor đều nhau.
- **Chống rung/lỏng (motor rung liên tục):** board trên standoff (không áp vỏ), mic có đệm cao su cách rung, loa có vòng đệm EVA, mọi mối hàn bọc heat shrink, connector có khóa (JST/XT30), cable tie theo bó; kiểm lại ốc sau bước 15.
- **Antenna WiFi:** 2 board ESP32 đặt sao cho antenna PCB không bị pin/mica dán nhôm/lưới kim loại che.
- **Chống trẻ chạm:** vỏ đóng kín bắt **ốc** (không nắp cài), không lỗ nào lọt ngón tay tới phần dẫn điện, che kín hộp số/bánh răng, khe bánh <5mm.

---

## 6. Kiểm tra & an toàn

### 6.1 Checklist TRƯỚC KHI CẤP NGUỒN LẦN ĐẦU

- [ ] Đo thông mạch: VBAT không chạm GND (đồng hồ chế độ continuity, nguồn CHƯA cắm).
- [ ] Đúng cực mọi tụ electrolytic; đúng chiều diode chống ngược.
- [ ] Cầu chì đã lắp, đúng trị số; e-stop ở vị trí CẮT.
- [ ] INMP441 VDD nối 3.3V (KHÔNG phải 5V); MAX98357 VIN nối 5V; SPK− KHÔNG chạm GND.
- [ ] TFT VCC đúng mức logic module [CẦN VERIFY theo listing].
- [ ] 2 buck đã chỉnh/verify 5.0V **không tải** trước khi nối vào board.
- [ ] Bánh xe nâng khỏi mặt đất.
- [ ] Cấp nguồn lần đầu qua adapter bench (không phải pin), có multimeter theo dõi.

### 6.2 Checklist an toàn trẻ em (3–18 tuổi, ưu tiên trẻ nhỏ)

- [ ] Không mối nối/dây trần — mọi mối hàn bọc heat shrink.
- [ ] Pin trong khay riêng, đai giữ chặt, không xê dịch khi lật robot; cực pin không tì cạnh sắc.
- [ ] **Pack pin có BMS xác nhận được** (hoặc cell protected); pack 18650×3 cũ không dùng nếu chưa VERIFY.
- [ ] Sạc đúng loại CC/CV 12.6V; **không sạc qua đêm không giám sát, không sạc trong vỏ kín, sạc trên mặt không cháy**.
- [ ] Không module nóng chạm được vào vỏ/tay trẻ (L298N, buck có khoảng cách + khe tản nhiệt).
- [ ] Vỏ không cạnh sắc (vát/dũa mọi mép mica).
- [ ] Loa giới hạn âm lượng: gain MAX98357 mức thấp đủ nghe + giới hạn phần mềm.
- [ ] Motor giới hạn tốc độ/lực: cap PWM (mục 3.5.7); clamp 5s backend đã có; bánh răng che kín.
- [ ] **E-stop motor** trên thân, với tới trong 1 giây, đã test bước 6.
- [ ] Công tắc nguồn chính chỗ người lớn dễ thao tác, trẻ khó nghịch.
- [ ] **Robot không tự chạy khi bật nguồn:** bật nguồn 5 lần liên tiếp, motor đứng im tuyệt đối tới khi có lệnh (verify lại sau mỗi lần nạp firmware).
- [ ] Watchdog motor hoạt động: mất WiFi → dừng ≤2s (firmware 2000ms; mục tiêu v2 ~800ms).
- [ ] Công tắc mute mic vật lý hoạt động (gạt → backend nhận im lặng — test thật).
- [ ] Khe tản nhiệt không bị decal/vỏ trang trí bịt; strain relief mọi dây xuyên vách; nắp vỏ bắt ốc.

### 6.3 Checklist nghiệm thu V1

- [ ] 5V hai rail không tụt <4.75V khi motor khởi động full-speed (đo tại chân module).
- [ ] ESP32 motor và ESP32-S3 không reset trong 30 phút chạy xen kẽ motor + TTS + màn.
- [ ] Audio không rè quá mức khi motor chạy (TTS rõ chữ ở 1m khi robot di chuyển).
- [ ] Mic thu giọng trẻ ở **2–3m** phòng bình thường (STT ra chữ đúng mức dùng được — test backend thật).
- [ ] Loa đủ nghe ở 3m, không chói tai ở 0.5m (gain đã chốt).
- [ ] Màn không nhấp nháy/trắng/reset 30 phút; backlight không quá nóng.
- [ ] WiFi ổn định mọi vị trí robot hoạt động (không rớt WS 30 phút — log backend).
- [ ] Motor dừng khi mất lệnh (watchdog) và khi đập e-stop.
- [ ] Robot không tự chạy ngoài ý muốn (bật nguồn ×5, reboot ×3, mất WiFi giữa lệnh).
- [ ] Pin (nếu dùng): 1 phiên 30–45 phút không tụt dưới ngưỡng BMS; pin yếu = **dừng an toàn**, không chạy loạn.
- [ ] Sau 30 phút: không module nào >60°C (không giữ tay được = quá nóng → tản nhiệt).

### 6.4 Lỗi thường gặp & cách xử lý

| Lỗi | Nguyên nhân khả dĩ | Cách kiểm | Cách sửa |
|---|---|---|---|
| ESP32 reset khi motor chạy | Sụt áp 5V do xung motor; GND bẩn; buck yếu | Đo 5V tại chân ESP32 lúc motor khởi động; serial log `brownout` | Tăng tụ buck ra + 100µF tại ESP32; tách buck (đã thiết kế); dây nguồn to hơn; star ground |
| Tiếng loa rè | Nhiễu motor lọt 5V#2; GND loop; dây loa sát dây motor | Rút cầu chì rail motor → còn rè không? (còn = không phải motor) | Ferrite/LC vào 5V#2; đi lại dây; 3 tụ 0.1µF lên motor; kiểm SPK− không chạm GND |
| Mic thu tiếng loa/echo | Mic gần loa; rung truyền qua vỏ | Phát TTS, xem waveform mic (backend) | Dời mic xa loa; đệm cao su mic; half-duplex phần mềm đã lo phần còn lại |
| Display trắng màn | Sai chân CS/DC/RST; VCC sai mức; SPI quá nhanh; cáp dài | Sketch demo bước 9; hạ SPI 20MHz | VERIFY pin map 4.3; dây ≤15cm; đổi module nếu vẫn trắng |
| Buck nóng | Quá tải; buck dỏm | Đo dòng ra thực; sờ nhanh sau 60s | Thay buck dòng cao hơn; chia tải; thông gió |
| Pin tụt áp nhanh | Cell chai; BMS cắt sớm; dòng motor cao hơn dự kiến | Đo áp pack trước/sau 10 phút; đo dòng tổng | Thay pack; đo lại stall + cap PWM; giảm speed |
| Motor chạy ngược chiều lệnh | Đấu OUT ngược | So lệnh forward với chiều quay bước 5 | Đảo 2 dây OUT motor đó (không sửa firmware) |
| WiFi yếu/rớt | Xa router; antenna bị che; router chỉ 5GHz | RSSI trong log; test robot cạnh router | SSID 2.4GHz; xoay board antenna thoát vỏ; thêm AP/mesh |
| Dây lỏng/đứt ngầm | Rung + thiếu strain relief; Dupont cho dòng lớn | Lay nhẹ từng bó dây khi chạy | Hàn + heat shrink đường nguồn; connector khóa; cable tie |
| GND không chung / loop | Quên GND tín hiệu ESP32↔L298N; GND đi vòng | Thông mạch GND; đo chênh áp GND khi motor chạy (>0.2V xấu) | GND theo bó tín hiệu + star ground (mục 3.5.5) |

---

## 7. Giả định & câu hỏi mở

### 7.1 Giả định đã đặt (đánh dấu trong toàn tài liệu)

| # | Giả định | Căn cứ | Rủi ro nếu sai |
|---|---|---|---|
| 1 | Motor kit là TT motor 3–6V 1:48 | Kit xe phổ biến; docs không ghi nhãn | Sai → tính lại điện áp motor + cầu chì (mục 3.5.7) |
| 2 | Màn TFT SPI vuông 1:1, model [CHƯA QUYẾT] (2026-07-09 lật đề xuất ILI9488 480×320 cũ) | Quyết định mặt Bi màn vuông — phiên thiết kế 2026-07-09 | Model vuông SPI khó mua/đắt → phải trình lại phương án cho user, KHÔNG tự quay về màn 3:2 |
| 3 | Pin map TFT GPIO8–13,15 [PROPOSED] | Né strapping/USB/PSRAM/I2S | Devkit thực khác → verify trước khi hàn (mục 4.3) |
| 4 | Loa 4Ω 3W [đề xuất] | MAX98357A ra tối đa 3W/4Ω | User có thể chọn 8Ω êm hơn (quyết định #2) |
| 5 | Cầu chì 5A là giá trị tạm | Chưa đo stall | Chốt lại sau bước 5 mục 5 |
| 6 | Nguồn V1 = adapter 12V bench, pin 3S BMS là optional | An toàn khi ráp/test | Muốn không dây ngay → phải mua pack BMS từ Đợt 1 |
| 7 | Robot giữ 2 board (motor tách audio) | HARDWARE.md/ARCHITECTURE.md chốt; chống nhiễu | Gộp 1 board = đổi kiến trúc + firmware, ngoài phạm vi |
| 8 | UI mặt robot render trên PC/browser, màn TFT do firmware S3 vẽ (LVGL/TFT_eSPI) | ESP32-S3 KHÔNG chạy nổi webview/browser — "web view trong S3" của MASTER_PLAN Task 6.x.56 là không khả thi thực tế [chưa chắc — cần user xác nhận hướng firmware] | Ảnh hưởng khối lượng firmware v2, không ảnh hưởng BOM |

### 7.2 Năm quyết định mua hàng cần user chốt (trước khi đặt Đợt 1)

1. **Pin/nguồn di động:** pack 3S có BMS ráp sẵn · hay 3 cell protected + sạc rời (an toàn nhất, hơi bất tiện) · hay V1 tạm chạy dây adapter (không di động)?
2. **Loa:** 4Ω 3W (to, rõ) hay 8Ω 2–3W (nhỏ tiếng, êm tai trẻ hơn)? — ảnh hưởng gain MAX98357.
3. **Màn hình:** ⚠ ĐỀ BÀI Đà ĐỔI (2026-07-09) — mặt Bi = màn **VUÔNG 1:1**, hai phương án cũ
   ILI9488 3.5"/ST7796 4.0" (480×320, 3:2) không còn hợp lệ. Cần chọn **model TFT vuông cụ thể**
   (ví dụ 480×480 hoặc 720×720 IPS, giao tiếp SPI/RGB, logic 3.3V, kích cỡ 3–4"): **[CHƯA QUYẾT]** —
   khảo giá + trình phương án trước khi đặt Đợt 1.
4. **Điện áp motor:** đọc nhãn motor kit → chọn đối sách: cap PWM ~50–60% hay buck 6V riêng cho motor rail? (Cần trước bước 5 mục 5.)
5. **E-stop:** rocker đỏ (phẳng, trẻ khó nghịch) hay nút nấm emergency (dễ đập nhất nhưng trẻ có thể thích bấm chơi)?

### 7.3 Danh sách [CẦN ĐO/VERIFY] tổng hợp

- Đo **stall current** 2 motor (bước 5) → chốt cầu chì + xác nhận L298N đủ + điều kiện nâng cấp TB6612.
- Verify **nhãn/điện áp motor kit** (quyết định #4).
- Verify **pack 18650×3 có BMS không** — không có thì ngưng dùng.
- Verify **mức logic + trở hạn dòng backlight** của module ILI9488 thực mua; đo dòng backlight trước khi làm PWM.
- Verify **pin map TFT** với devkit S3 thực có trước khi hàn.
- Verify **chiều quay motor** trái/phải khi chạy thử (đảo dây OUT nếu ngược).
- Verify **GAIN MAX98357** bằng tai thật trong phòng (ưu tiên thấp).
- Đo **sụt áp 5V** khi motor khởi động (≥4.75V).
- Verify **loa hiện có** (docs không xác nhận đã có loa rời đạt yêu cầu hay chưa) [chưa chắc].

### 7.4 Điểm docs mâu thuẫn/mơ hồ ảnh hưởng phần cứng (cần user chốt khi đụng tới)

| # | Vấn đề | Hiện trạng | Đề xuất |
|---|---|---|---|
| 1 | Watchdog: firmware 2000ms vs spec 008/`motor_controller.py` ghi 500ms | Firmware thật = 2000ms (`Robot_BI.ino:40`) | Sửa docs về 2000ms; firmware v2 hạ ~800ms (PLAN_BACKEND_V1 Phase 6) |
| 2 | SRS v1 có mic array 4 kênh + DOA "xoay đầu theo giọng"; SRS v2 = 2 mic + "không gật lắc đầu" | Phần cứng thật = 2× INMP441 | Theo v2 — tài liệu này dùng 2 mic |
| 3 | SRS v1 có NFC PN532, barge-in VAD, SLAM báo thức tận nơi — v2 không nhắc | Coi như đã bỏ | Không đưa vào BOM; muốn khôi phục thì bổ sung V2 |
| 4 | Wake word "Bi ơi" vs always-listening chưa quyết (MASTER_PLAN Stage 0) | Mic luôn cấp điện trong cả 2 phương án | Mute mic vật lý là bắt buộc bất kể phương án nào (đã có trong BOM) |
| 5 | Số cell 18650: MASTER_PLAN chỗ ghi ×6, chỗ ghi holder 2–3 | Không nhất quán | Tài liệu này chốt 3S (11.1V) khớp firmware/L298N; ×6 = 3S2P nếu cần chạy lâu hơn [đề xuất] |
| 6 | Kích thước/khối lượng robot: không file nào có số | Trống | Chốt sau khi xếp linh kiện thật lên khung kit (bước 14) |
| 7 | Register flow gãy (firmware không JWT, backend đòi JWT); WS motor port 81 không auth; IP hardcode | Vấn đề firmware/backend, không phải BOM | Theo PLAN_BACKEND_V1 Phase 2/6 (device token, đảo chiều WS) — ngoài phạm vi file này |

---

## Phụ lục A — Định hướng V2 (không mua bây giờ)

> V2 chỉ liệt kê định hướng + chân GPIO dự phòng; thông số cuối chốt khi bắt đầu V2. Tất cả là [đề xuất].

| Hạng mục | Linh kiện định hướng | Đấu vào | GPIO dự phòng | Điều kiện bắt đầu |
|---|---|---|---|---|
| Camera | ESP32-CAM OV2640 (thử nghiệm, MJPEG) hoặc IMX219 + Gateway (chất lượng) — MASTER_PLAN Stage 6 chưa chốt | Board riêng / Gateway | — | Có use case vision đã kiểm chứng privacy. ⚠ 2026-07-09 LẬT yêu cầu "privacy LED bắt buộc" cũ: **KHÔNG privacy LED** — tín hiệu duy nhất là màn hình (màn tối = Bi ngủ = camera không chạy; "Bố mẹ xem" cố ý giống hệt "Thức" — `docs/CALL_SPEC.md`) |
| Tránh vật cản | 2–4× HC-SR04 (rẻ) hoặc ToF VL53L0X (gọn, I2C) | ESP32 motor | Chân trống ESP32 classic | Trước follow-me; ngưỡng stop <20cm (MASTER_PLAN Stage 5) |
| Dock sạc + auto-dock | Dock "nhà của Bi" + IR beacon (dock) + IR receiver (robot); pogo pin sạc | ESP32 motor | Chân trống | Sau khi có obstacle; `go_home` hiện chỉ stop — honest-label V1 |
| Đo áp pin | Voltage divider (100k/22k [đề xuất]) → ADC | ESP32 motor | 1 chân ADC | Cảnh báo pin yếu + về dock (MASTER_PLAN Stage 5) |
| Cảm biến chạm/xoa đầu | Touch capacitive (chân touch native của S3) | ESP32-S3 | GPIO16/17/18/21 nhóm RESERVED | SRS v1+v2 §3.6 |
| Nút SOS vật lý | Nút to GPIO + pull-up | ESP32-S3 hoặc motor | RESERVED | Bắt buộc trước follow-me (MASTER_PLAN §14.4) |
| Follow-me | Camera + person detect (PC) + obstacle + SOS | — | — | Experimental v1.5; KHÔNG làm khi chưa có obstacle safety |
| Driver nâng cấp | TB6612FNG thay L298N | ESP32 motor (cùng pin) | — | Khi làm firmware v2 VÀ stall đo được <1.2A/kênh |
| Gateway | Orange Pi Zero 2W | — | — | CHỈ nếu PC hub không đủ (hiện đủ — quyết định #9) |
| Khung in 3D | PLA, thiết kế Fusion360/FreeCAD | — | — | Sau khi V1 chốt layout thật ("robot trông như robot, không phải kit xe" — MASTER_PLAN Stage 5) |
| Pin nâng cao | Pack 3S2P + dock sạc | — | — | Sau khi có số đo dòng thực V1 |

**Không làm (mọi phiên bản hiện tại):** face recognition (SRS v2 §3.5 cấm), robot-to-robot P2P, pack lithium tự chế, motor công suất lớn (775/RS550/BTS7960 — quá lực cạnh trẻ nhỏ), màn cảm ứng (UI thiết kế không chạm).

### Phụ lục A.1 — Kiến trúc sản xuất có Gateway (gộp từ `docs/HARDWARE.md` v1.1, 2026-07-10)

> Gateway đã bị loại khỏi V1 (PLAN_BACKEND_V1 quyết định #9 — PC hub đủ). Phần này giữ lại
> thiết kế sản xuất tương lai từ HARDWARE.md v1.1 để không mất tri thức khi gỡ file đó.

- **Phân vai sản xuất**: Brain Server (PC) làm toàn bộ AI (STT/LLM/TTS/Safety/Vision) ·
  **Gateway (Orange Pi Zero 2W hoặc tương đương, chạy Linux)** quản thân robot — không làm AI,
  chỉ I/O: body manager, **WebRTC camera stream**, OTA firmware, health monitor, WiFi reconnect,
  bridge ESP32 Motor + ESP32-S3 · ESP32 chỉ làm phần cứng. USB webcam chỉ cho prototype.
- **Linh kiện Gateway** (khi kích hoạt): board Orange Pi Zero 2W + nguồn 5V/2A riêng (tách khỏi
  motor) + kết nối Gateway↔ESP32 qua UART hoặc WiFi (tuỳ firmware). Raspberry Pi dùng được nếu
  không cần tối ưu chi phí.
- **Camera sản xuất**: ⭐ IMX219 (tốt, hỗ trợ libcamera, phổ biến với Orange Pi/RPi) ·
  thay thế OV5647 (rẻ hơn, chất lượng thấp hơn). Camera nối vào **Gateway** (không nối thẳng
  Brain Server); Gateway stream **WebRTC** (trễ thấp hơn MJPEG). Không xử lý AI trên camera/Gateway.
  Prototype tạm: ESP32-CAM OV2640 stream MJPEG về PC (không phải hướng sản xuất; nạp firmware
  cần FTDI/USB-serial rời).
- **Bảng protocol tham chiếu**: PC↔ESP32 Motor = WebSocket/WiFi (lệnh di chuyển) ·
  PC↔ESP32-S3 = WebSocket/WiFi (audio + display command) · PC↔ESP32-CAM = HTTP MJPEG (prototype) ·
  PC↔Browser = HTTPS + WebSocket · ESP32-S3↔INMP441 = I2S in · ESP32-S3↔MAX98357 = I2S out ·
  ESP32-S3↔màn = SPI.

---

## Phụ lục B — Kế hoạch mua theo đợt

### Đợt 1 — điện tử V1 (mua ngay; chặn đường ráp nếu thiếu)
1. **Nguồn:** adapter 12V/3A + 2× buck MINI560 5V/3A (+2 dự phòng) + đế cầu chì + cầu chì 5A ×5 + công tắc chính + e-stop đỏ + XT30 + DC jack panel + terminal block/Wago.
2. **Tụ/trở/phụ kiện:** bộ tụ (1000µF/25V, 470µF/25V, 100µF/16V, 0.1µF), trở 10k/1k/220R, LED, tact switch, công tắc mute, header, screw terminal, perfboard, dây silicone 18/22/24AWG, Dupont, heat shrink, cable tie, ốc M3+standoff.
3. **Display:** màn TFT SPI **vuông 1:1** (logic 3.3V) + mica trong 2mm — ⚠ CHỜ chốt model
   (quyết định #3 mục 7.2 đã đổi đề bài 2026-07-09); KHÔNG đặt ILI9488 480×320 cũ.
4. **Audio còn thiếu:** loa 4Ω 3W 40–50mm (nếu chưa có loa đạt), dây loa; (+1 INMP441, +1 MAX98357 dự phòng nếu muốn).
5. **Dụng cụ:** multimeter dải 10A (nếu chưa có), mỏ hàn + thiếc + flux, heat gun, kìm; (nên có) bench PSU giới hạn dòng, USB power meter.
6. **Motor:** 1× TB6612FNG (dự phòng nâng cấp — mua luôn đỡ ship 2 lần; CHƯA lắp).

### Đợt 2 — cơ khí/vỏ (mua sau khi điện tử pass bước 11)
1. Mica 3mm / PVC foam 5mm + ke góc + keo.
2. Lưới loa, mút EVA chống rung, chân cao su.
3. Ốc/standoff bổ sung theo layout thật; khay + đai velcro pin.
4. Mount màn (hoặc đặt in 3D chi tiết nhỏ).

### Đợt 3 — V2 (KHÔNG mua bây giờ)
Camera, cảm biến vật cản, dock + IR beacon, touch/SOS, pack pin nâng cao, Gateway — theo Phụ lục A.

---

*Tài liệu này là nguồn sự thật phần cứng: BOM + thiết kế nguồn + wiring + lắp ráp + nghiệm thu. Firmware v2 (device token, đảo chiều WS, watchdog ~800ms, network audio) theo `docs/PLAN_BACKEND_V1.md` Phase 6 — không thuộc phạm vi file này.*
