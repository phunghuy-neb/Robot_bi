# CALL_SPEC — Mô hình tính năng GỌI & Camera 3 trạng thái (Robot Bi)

> Cập nhật: 2026-07-10 · Nguồn quyết định: phiên thiết kế 2026-07-09 · Trạng thái: spec thiết kế — chưa code
>
> **Đợt vá 2026-07-10** sau review đối kháng của Codex (red-team logic phân quyền). 5 nhánh
> **NGHIÊM TRỌNG** đã được bịt: (1.1) vòng gọi suy từ nguồn đã xác minh, không từ ô `Loại` tự khai ·
> (4.1) link Zalo không phải chứng danh — tiêu thụ nguyên tử, ràng buộc người nhận, luôn bắt đầu ở
> tiếng-không-hình · (6.1) `Gọi` phải đổ chuông và bé chọn nghe · (5.1) ràng buộc Web Push phủ cả
> vòng bé ↔ bé · (7) lời nhắn thoại là **thư**, bé bấm mới nghe. Kèm theo: predicate AND kiểm tra
> liên tục (3.1), biên "vòng trong" (1.2), teardown toàn phiên (6.2), luật đánh thức Bi (9.5).

Tài liệu này đặc tả toàn bộ mô hình tính năng **Gọi** (lời nhắn thoại, gọi tiếng, gọi video) và mô hình **camera 3 trạng thái** cho Robot Bi — robot gia sư AI cho trẻ 3–18 tuổi, chạy trên PC tại nhà + firmware ESP32, Parent App React+Vite, backend FastAPI. Đợt này **chỉ thiết kế UI và mô hình**, chưa triển khai code. Mọi quyết định trong file bám theo khối quyết định phiên 2026-07-09; điểm nào chưa có quyết định được đánh dấu `[CHƯA QUYẾT]`.

---

## 1. Ba vòng gọi

Mô hình gọi chia làm **ba vòng**, từ trong ra ngoài, mỗi vòng một mức tin cậy và một bộ điều kiện riêng:

| Vòng | Ai | Điều kiện để đổ chuông | Ai quyết định nghe |
|---|---|---|---|
| **Vòng trong** | Thành viên gia đình đã xác minh (bố, mẹ, người trong nhà cùng tài khoản gia đình) | Chuông reo trực tiếp, không cần duyệt từng cuộc | **Bé tự quyết nghe** — chuông reo, bé chọn nghe hoặc không |
| **Vòng ngoài** | Người thân / bạn **đã được phụ huynh duyệt** (ông bà, cô dì, bạn của gia đình) | Phải có bản ghi quyền (mục 2) do phụ huynh tạo và bật | Bé quyết nghe, trong khuôn khổ bản ghi quyền + luồng duyệt (mục 5) |
| **Bé ↔ bé** | Trẻ em nhà khác gọi trẻ em nhà này | Cần **CẢ HAI phụ huynh** — hai phía — cùng bật | Bé quyết nghe, sau khi cả hai phía đã bật |

Nguyên tắc xuyên suốt: vòng càng ra ngoài, số lớp cho phép càng nhiều; nhưng ở **mọi vòng — kể cả vòng trong** — bé luôn giữ quyền không nghe (mục 3).

### 1.1. Vòng gọi được SUY RA TỪ NGUỒN ĐÃ XÁC MINH, không từ ô người dùng chọn

> **Vá 2026-07-10 (Codex review lần 1, phát hiện 1.1 — NGHIÊM TRỌNG).** Bản trước để ô `Loại`
> (`người lớn` / `trẻ em`) do phụ huynh tự khai quyết định vòng gọi. Một trẻ nhà khác bị khai là
> `người lớn` sẽ được xử lý như vòng ngoài và **né được điều kiện "cần CẢ HAI phụ huynh"**.

- Vòng gọi **do hệ thống suy ra** từ nguồn đã xác minh của bên gọi (mục 4): tài khoản Bi của gia
  đình nào, role gì, hồ sơ trẻ nào. Ô `Loại` trong bản ghi quyền **chỉ là nhãn hiển thị cho bé**,
  **không** được dùng làm điều kiện phân quyền.
- Nếu bên gọi ánh xạ tới một **hồ sơ trẻ** ở gia đình khác ⇒ **bắt buộc là vòng bé ↔ bé**, kể cả
  khi bản ghi quyền ghi `Loại = người lớn`.
- Nếu **không xác minh được** bên gọi là người lớn hay trẻ em ⇒ áp **vòng chặt nhất** (bé ↔ bé:
  cần cả hai phụ huynh bật). Fail-closed.
- Mỗi bản ghi quyền phải mang **khoá kỹ thuật** của bên gọi (`principal_id` của tài khoản Bi /
  `child_profile_id`), không phải tên + ảnh. Đối chiếu cuộc gọi tới bằng khoá này, không bằng
  dữ liệu hiển thị *(phát hiện 1.6)*.
- **"Xác nhận hai bên" là điều kiện BẮT BUỘC của mọi liên hệ**, không riêng vòng bé ↔ bé
  *(phát hiện 6.2)*. Với vòng bé ↔ bé, "hai bên" nghĩa là **hai phụ huynh**.

### 1.2. Biên của "vòng trong" — chỗ duy nhất được miễn duyệt từng cuộc

> **Vá 2026-07-10 (Codex phát hiện 5.5).** Vòng trong được miễn Web Push và miễn duyệt từng cuộc.
> Vì thế "ai là người trong nhà" phải là một định nghĩa chặt, không phải một danh từ.

Vòng trong **chỉ gồm** tài khoản trong gia đình có role `owner` hoặc `parent`. Cụ thể:

- Role `member` (người lớn không phải phụ huynh quản lý) **KHÔNG thuộc vòng trong** — họ phải có
  bản ghi quyền như vòng ngoài.
- Role `người thân` **không bao giờ** thuộc vòng trong.
- Dùng chung tài khoản không tạo ra thành viên mới: một người vào được vòng trong **chỉ qua** việc
  `owner` mời và tài khoản đó tự đăng nhập được.
- Ngay cả vòng trong cũng **không** bỏ qua bước bé chọn nghe (mục 3 điểm 3).

---

## 2. Bản ghi quyền theo liên hệ

Mỗi liên hệ trong danh bạ của bé **là một BẢN GHI QUYỀN, không phải một cái tên**. Không tồn tại khái niệm "thêm số vào danh bạ" đơn thuần — thêm một người nghĩa là phụ huynh điền một bản ghi quyền đầy đủ.

### 2.1. Bảng field của bản ghi quyền

| Field | Kiểu / giá trị | Ý nghĩa | Mặc định |
|---|---|---|---|
| Tên | chữ | Tên hiển thị của liên hệ | — (bắt buộc nhập) |
| Ảnh thật | ảnh | Ảnh mặt thật của người đó, để bé nhận đúng người | — (bắt buộc, `[CHƯA QUYẾT]` có cho phép để trống hay không) |
| Quan hệ | chữ | Ông, bà, cô, chú, bạn của mẹ, bạn của bé… | — |
| Loại | `người lớn` \| `trẻ em` | Phân loại người lớn / trẻ em; quyết định vòng gọi áp dụng (trẻ em ⇒ vòng bé ↔ bé) | — |
| Được-gọi-tới-bé | bật/tắt | Người này có được gọi ĐẾN bé không | **TẮT** |
| Bé-được-gọi-đi | bật/tắt | Bé có được chủ động gọi ĐI cho người này không | **TẮT** |
| Camera | `tắt` \| `bật` \| `hỏi phụ huynh từng lần` | Quyền hình ảnh trong cuộc gọi với người này | **TẮT** |
| Khung giờ cho phép | khoảng giờ | Ngoài khung giờ này, cuộc gọi không đổ chuông | — (chưa đặt = không cho phép, theo luật fail-closed) |
| Cần-phụ-huynh-có-mặt | bật/tắt | Cuộc gọi chỉ diễn ra khi phụ huynh đang có mặt / đang giám sát | **BẬT theo hướng an toàn** — giá trị mặc định chính xác `[CHƯA QUYẾT]`, nhưng theo luật fail-closed mọi ô mặc định về phía đóng |
| Xác nhận hai bên | trạng thái xác nhận | Phía bên kia cũng phải xác nhận mối liên hệ (đặc biệt với vòng bé ↔ bé: cả hai phụ huynh bật) | chưa xác nhận |
| Trạng thái | `hoạt động` \| `tạm dừng` \| … | Trạng thái tổng của bản ghi; tạm dừng = mọi quyền trong bản ghi ngừng hiệu lực | — |

### 2.2. Hệ quả thiết kế UI

- Màn "Danh bạ của bé" trong Parent App hiển thị mỗi liên hệ như một thẻ quyền: tên + ảnh thật + quan hệ + tóm tắt các quyền đang bật.
- Form thêm/sửa liên hệ chính là form điền bản ghi quyền — không có đường tắt "chỉ nhập tên".
- Chi tiết bố cục màn hình, thứ tự field trên form: `[CHƯA QUYẾT]` (thuộc đợt thiết kế UI chi tiết).

---

## 3. Luật fail-closed & quyền của bé

1. **Fail-closed toàn cục**: mọi ô quyền trong bản ghi quyền **mặc định TẮT**. Không có quyền nào tự bật; không có quyền nào được suy ra từ quyền khác.
2. **Gỡ quyền có hiệu lực tức thì**: phụ huynh gỡ một quyền = **cắt cuộc gọi đang chạy NGAY**, không chờ cuộc gọi kết thúc.
3. **Quyền của bé**: bé **LUÔN có quyền không nghe**, kể cả với người nhà (vòng trong). Chuông reo là lời mời, không phải mệnh lệnh.
   Quyền này áp cho **mọi kênh mà một người khác đưa tiếng/hình tới bé**, gồm cả **lời nhắn thoại
   bậc 1** (mục 7) — Bi chỉ **báo có lời nhắn**, bé bấm nghe thì mới phát. Bi **không tự phát** lời
   nhắn ra loa. *(Vá 2026-07-10, Codex phát hiện 6.1 — NGHIÊM TRỌNG.)*

   **"Bi báo có thư, bé bấm mới nghe" áp cho MỌI VÒNG — KHÔNG có ngoại lệ cho người nhà**
   *(chốt 2026-07-10)*. **Kể cả mẹ.** Bi hỏi: *"Mẹ gửi lời nhắn cho con, nghe không?"* —
   **bé vẫn có quyền nói không.** Cùng tinh thần với "Cho Bi ngủ" (mục 9.3): đứa trẻ được phép
   từ chối, và **đó là bài học quan trọng hơn lời nhắn**.
   Bé từ chối thì lời nhắn **ở lại trong hộp thư**, không bị xoá và không tự phát lại; phụ huynh
   thấy trạng thái "chưa nghe" trong Nhật ký. Không có cờ nào, không có vai trò nào, không có
   "chế độ khẩn cấp" nào bật được chế độ tự phát ra loa.
4. **Bé kết thúc được cuộc gọi đang chạy**: quyền không nghe không chỉ tồn tại lúc đổ chuông. Bé có
   nút **kết thúc** và nút **tắt hình** (hạ bậc về tiếng) trong suốt cuộc gọi, không cần xin phép.
   *(Vá 2026-07-10, Codex phát hiện 3.4.)*
5. **Danh bạ của bé ≠ danh sách "Bạn bè"**: danh sách "Bạn bè" là social của phụ huynh (kết bạn giữa phụ huynh với nhau). Danh bạ của bé **KHÔNG sinh tự động** từ danh sách Bạn bè. Muốn ai vào danh bạ của bé, phụ huynh phải **thêm từng người một**, mỗi người một bản ghi quyền riêng.

### 3.1. Predicate cấp quyền — bắt buộc là phép AND, kiểm tra LIÊN TỤC

> **Vá 2026-07-10 (Codex phát hiện 1.2, 1.4, 1.5).** Bản trước liệt kê các ô quyền nhưng không
> viết công thức, nên hai dịch vụ khác nhau có thể kiểm hai ô khác nhau (dịch vụ media chỉ xem
> `Camera`, dịch vụ chuông chỉ xem `Được-gọi-tới-bé`).

Một chiều media chỉ được cấp khi **TẤT CẢ** đúng, không có ngoại lệ:

```
cho_phep = ban_ghi.trang_thai == 'hoạt động'
         AND ban_ghi.xac_nhan_hai_ben == true
         AND chieu_dang_xin  (được-gọi-tới-bé | bé-được-gọi-đi)
         AND trong_khung_gio_cho_phep
         AND (KHÔNG cần-phụ-huynh-có-mặt HOẶC phụ_huynh_đang_có_mặt)
         AND (chieu == 'tiếng' HOẶC quyen_camera_da_duoc_cap_cho_cuoc_nay)
```

- **Trạng thái rỗng / không biết = từ chối.** Chỉ giá trị `hoạt động` mới đi tiếp.
- `Cần-phụ-huynh-có-mặt` mặc định **BẬT**. Đây là field *thêm điều kiện*, nên câu "mọi ô quyền mặc
  định TẮT" (điểm 1) phải đọc là *mặc định về phía ĐÓNG* — với field này, phía đóng là **bật**.
- Predicate được **tái kiểm tra liên tục trong cuộc gọi** (ít nhất mỗi 5 giây và tại mọi thay đổi
  bản ghi). Hết khung giờ · phụ huynh rời đi · bản ghi chuyển `tạm dừng` · gỡ xác nhận
  ⇒ **cắt cuộc đang chạy NGAY**, giống hệt gỡ quyền (điểm 2).
- `Camera = bật` **không phải** quyền thường trực: nó chỉ có nghĩa "được phép xin hình". Với vòng
  ngoài và vòng bé ↔ bé, mỗi cuộc vẫn phải qua luồng duyệt ở mục 5. Chỉ vòng trong được miễn duyệt
  từng cuộc. *(Vá 2026-07-10, Codex phát hiện 1.3.)*

---

## 4. Nguồn gọi của người thân

Người thân (vòng ngoài) có thể gọi tới bé qua đúng **ba nguồn**:

1. **Tài khoản Bi khác** — người thân có tài khoản Robot Bi riêng (nhà họ cũng có Bi).
2. **Vai trò `người thân`** — tài khoản với vai trò `người thân` trong hệ thống, do phụ huynh cấp.
3. **Link Zalo DÙNG MỘT LẦN** — phụ huynh gửi cho người thân một đường link; link chỉ dùng được một lần, **mỗi lần gọi là một link khác**. Không có link cố định để chuyển tiếp lung tung.

Ngoài ba nguồn trên, không có đường nào khác vào được vòng gọi của bé. Thời hạn sống của link và cơ chế ký `[CHƯA QUYẾT]`.

### 4.1. Link dùng-một-lần KHÔNG phải là chứng danh

> **Vá 2026-07-10 (Codex review lần 1, phát hiện 2.1 — NGHIÊM TRỌNG).** "Dùng một lần" chỉ chặn
> **tái dùng SAU khi tiêu thụ**. Nó không chặn **chuyển tiếp** hay **đánh cắp trước lần dùng đầu**.
> Ai đang đọc được Zalo của phụ huynh (hoặc của người nhận) sẽ trở thành "lần dùng hợp lệ duy nhất"
> và gọi tới bé dưới bản ghi quyền của bà.

Luật bổ sung cho nguồn 3 — link **chỉ là lời mời**, quyền nằm ở bản ghi:

1. **Link không tự cấp quyền.** Đổi link chỉ tạo ra một *phiên ứng viên*. Phiên đó vẫn phải qua
   trọn vẹn predicate mục 3.1 tại thời điểm đổi, **đọc bản ghi quyền SỐNG** — không dùng bản
   snapshot nhúng trong link *(phát hiện 2.4)*.
2. **Ràng buộc người nhận.** Link gắn với đúng một liên hệ. Lần đầu đổi từ một thiết bị lạ, người
   nhận phải **chứng minh danh tính** (mã một lần gửi tới kênh đã đăng ký của chính họ, hoặc đăng
   nhập tài khoản Bi). Không chứng minh được ⇒ không có phiên nào được tạo.
3. **Tiêu thụ nguyên tử, tiêu thụ SỚM.** Đánh dấu `used` bằng một phép compare-and-set **ngay khi
   đổi link**, trước khi đổ chuông — không đợi bé nghe hay cuộc gọi thành công. Hai request song
   song chỉ một cái thắng *(phát hiện 2.2)*.
4. **Mỗi (liên hệ, bé) chỉ có ĐÚNG MỘT link còn hiệu lực.** Sinh link mới ⇒ **thu hồi link cũ ngay**
   *(phát hiện 2.3)*.
5. **Gỡ quyền / tạm dừng liên hệ ⇒ thu hồi MỌI link chưa dùng của liên hệ đó**, cùng lúc với việc
   cắt cuộc đang chạy (mục 3 điểm 2) *(phát hiện 2.4)*.
6. **Người thân là ứng viên yếu nhất.** Link Zalo không bao giờ đủ để mở **hình**: cuộc gọi đổi từ
   link luôn bắt đầu ở **tiếng-không-hình**, muốn có hình vẫn phải qua luồng duyệt mục 5.

---

## 5. Luồng duyệt cuộc gọi (Web Push + PWA) & hạ bậc 20 giây

### 5.1. Cơ chế

- Luồng duyệt cuộc gọi vòng ngoài chạy bằng **Web Push + PWA**: khi có cuộc gọi cần duyệt, phụ huynh nhận thông báo đẩy trên điện thoại (Parent App cài dạng PWA) và bấm duyệt/từ chối.
- **RÀNG BUỘC CỨNG**: chừng nào hạ tầng push **chưa có** (service worker chưa đăng ký, push chưa chạy) ⇒ **CHƯA được mở quyền camera cho MỌI vòng cần duyệt** — tức **vòng ngoài VÀ vòng bé ↔ bé**. Không có push thì không có cách duyệt kịp thời, nên quyền hình ảnh bị khóa ở tầng thiết kế.

> **Vá 2026-07-10 (Codex review lần 1, phát hiện 5.1 — NGHIÊM TRỌNG).** Bản trước chỉ khoá
> "vòng ngoài". Vòng **bé ↔ bé** là vòng thứ ba, riêng biệt — nó mở camera cho một **gia đình
> khác** mà không chịu ràng buộc nào. Nay ràng buộc phủ cả hai. Chỉ **vòng trong** (thành viên
> gia đình đã xác minh) được miễn duyệt từng cuộc — và đó là chủ đích.

**Định nghĩa "push đã có"** *(phát hiện 5.4)*: không phải cờ hạ tầng toàn hệ thống, mà là
**gia đình này có ít nhất một subscription push còn hiệu lực** trên thiết bị của một phụ huynh.
Gia đình chưa đăng ký push / đã thu hồi quyền thông báo ⇒ với gia đình đó, camera vòng ngoài và
vòng bé ↔ bé vẫn khoá.

**Bậc 3 (gọi video) chỉ mở khi hội đủ CẢ BA**: Robot Display + TURN server + Web Push
*(phát hiện 5.2, 6.4)*. Bảng ở mục 7 liệt kê điều kiện *thêm* của từng bậc, không thay thế ràng
buộc cứng này. Tương tự, **bậc 2 (gọi tiếng hai chiều) ra ngoài nhà cần TURN** (mục 8.1), không
chỉ cần firmware.

### 5.2. Hạ bậc 20 giây

- Khi cuộc gọi cần duyệt mà **20 giây không ai duyệt** → cuộc gọi **HẠ BẬC xuống tiếng-không-hình** (chỉ âm thanh, không hình ảnh).
- Hạ bậc **KHÔNG phải là mở khóa**: hết 20 giây tuyệt đối không được tự nâng lên có hình. Muốn có hình vẫn phải có người duyệt.
- **Hạ bậc không bỏ qua điều kiện nào khác** *(phát hiện 2.6)*: nếu liên hệ có `Cần-phụ-huynh-có-mặt = bật`
  mà không phụ huynh nào phản hồi trong 20 giây, cuộc gọi **kết thúc**, không hạ bậc xuống tiếng.
  Hạ bậc chỉ áp cho các cuộc mà mọi điều kiện *trừ hình ảnh* đã thoả.
- **Nâng bậc muộn phải xác thực lại** *(phát hiện 2.5)*: phụ huynh bấm duyệt trên một thông báo cũ
  chỉ mở hình khi — tại thời điểm bấm — cuộc gọi đó vẫn đang chạy, đúng liên hệ, predicate mục 3.1
  vẫn đúng, **và bé đồng ý bật hình lần nữa**. Thông báo đã quá hạn thì bấm không có tác dụng.
- Nút **"Từ chối"** trên thông báo duyệt = **kết thúc cả cuộc gọi**, không chỉ từ chối hình.

### 5.3. Ghi vết

- **Mọi cuộc gọi** — mọi vòng, mọi bậc, thành công hay bị từ chối — đều **ghi vào Nhật ký** (mục 10).

### 5.4. UI liên quan (thiết kế đợt này)

- Thông báo đẩy duyệt cuộc gọi: hiển thị ai gọi, gọi cho bé nào, mức xin (tiếng / hình), hai nút duyệt / từ chối. Bố cục chi tiết `[CHƯA QUYẾT]`.
- Trên màn của bé: trạng thái "đang chờ bố mẹ duyệt hình" trong lúc đếm 20 giây. Hình thức thể hiện `[CHƯA QUYẾT]`.

---

## 6. Ba chế độ trên màn Giám sát (Xem / Nói / Gọi) & ba đồng hồ mic

### 6.1. Ba chế độ — mô hình "mở thêm một chiều"

Màn Giám sát trong Parent App có ba chế độ, xếp theo số chiều âm thanh/hình ảnh đang mở:

| Chế độ | Thao tác | Các chiều đang mở |
|---|---|---|
| **Xem** | Không bấm gì (trạng thái nền của màn Giám sát) | Mẹ **thấy** + **nghe** bé |
| **Nói** | Gạt công tắc mic | Như Xem, **thêm** chiều bé **nghe mẹ** |
| **Gọi** | Bấm Gọi → **đổ chuông** → **bé chọn nghe** | Hai chiều **đầy đủ**, sau khi bé nhận |

Nguyên tắc chi phối: **mỗi nút MỞ THÊM một chiều, không nút nào đóng chiều nào**. Xem → Nói → Gọi là bậc thang cộng dồn; không có nút nào vừa mở chiều này vừa tắt chiều kia.

> **Vá 2026-07-10 (Codex review lần 1, phát hiện 3.1 — NGHIÊM TRỌNG).** Bản trước để `Gọi` thành
> "hai chiều đầy đủ" **ngay khi bấm**, không có bước đổ chuông. Như thế người đang nắm phiên Parent
> App của phụ huynh mở được kênh hai chiều tới bé mà **bé không được chọn** — nới thẳng nguyên tắc
> "bé LUÔN có quyền không nghe, kể cả vòng trong" (mục 3 điểm 3).

**Phân biệt hai loại quyền, đừng trộn**:

- **Xem / Nói** là quyền **giám hộ** của phụ huynh, không phải cuộc gọi. Chúng không đổ chuông, và
  chúng trung thực với luật "Bi thức thì Bi thấy" (mục 9.2) — bé đã biết màn sáng nghĩa là Bi thấy.
- **Gọi** là **cuộc gọi**: luôn đổ chuông, bé chọn nghe, bé kết thúc được bất cứ lúc nào
  (mục 3 điểm 4).

**Ai vào được màn Giám sát** *(phát hiện 3.2, 5.3)*: **chỉ role `owner` / `parent`**, kiểm ở
**server**. Role `member` và `người thân` **không thấy màn này**, kể cả khi đã đăng nhập Parent App —
nếu không, `Xem` trở thành đường cấp luồng camera đi vòng qua toàn bộ bản ghi quyền và ràng buộc
Web Push. Bản thân `Xem` được ghi audit cho phụ huynh khác trong gia đình *(phát hiện 6.5)*; ghi
audit này **không** hiển thị cho bé (mục 9.2).

**"Không nút nào đóng chiều nào" chỉ nói về đường MỞ** *(phát hiện 6.3)*. Đường ĐÓNG có đúng bốn:
gạt công tắc mic trở lại · ba đồng hồ ở mục 6.2 · bé bấm kết thúc · predicate mục 3.1 gãy.

### 6.2. Ba đồng hồ của mic gạt (chế độ Nói)

Mic gạt ở chế độ Nói chịu sự kiểm soát của **ba đồng hồ**, cái nào chạm ngưỡng trước thì mic tắt:

1. **Đồng hồ im lặng — 30 giây**: mẹ im lặng 30 giây → mic tự tắt.
2. **Đồng hồ nhịp tim — 10 giây**: tab Parent App phải gia hạn "nhịp tim" đều đặn; tab ngừng gia hạn quá 10 giây (tab đóng, máy sập, mất mạng) → mic tắt và hệ thống đặt `_mom_talking=False`. Đây chính là watchdog thiết kế để trả nợ kỹ thuật mục 11.1.
3. **Đồng hồ rời màn — tức thì**: rời màn Giám sát → mic **tắt ngay**.

**Nhịp tim phải gắn với PHIÊN, không phải biến toàn cục** *(phát hiện 3.5)*: mỗi lần bật Nói sinh
một `talk_session_id`; nhịp tim chỉ gia hạn đúng phiên đó. Tab B của cùng phụ huynh **không** giữ
hộ được phiên do tab A tạo, và một phiên cũ không tự chứng minh được người thật còn ngồi đó.

**Ba đồng hồ đóng CẢ PHIÊN, không chỉ mic** *(phát hiện 3.3)*: tab sập / rời màn / hết nhịp tim ⇒
đóng **mọi chiều đang mở của phiên đó** — mic, luồng camera của phụ huynh, phiên WebRTC/TURN, và
trạng thái `Gọi`. Server không được giữ session sống độc lập với tab đã chết.

---

## 7. Ba bậc tính năng & điều kiện mở từng bậc

Tính năng gọi được chia làm **ba bậc**, mỗi bậc một điều kiện hạ tầng riêng. **Đợt này CHỈ thiết kế UI cho cả ba bậc, không code bậc nào.**

| Bậc | Tính năng | Điều kiện mở | Hiện trạng |
|---|---|---|---|
| **1** | **Lời nhắn thoại một chiều** — người thân/phụ huynh gửi lời nhắn tiếng; Bi **báo có lời nhắn**, **bé bấm nghe thì mới phát** — áp cho **mọi vòng, kể cả mẹ** (mục 3 điểm 3) | **ĐÃ ĐỦ HẠ TẦNG hiện tại** + liên hệ phải có bản ghi quyền `Được-gọi-tới-bé = bật` | Sẵn sàng triển khai khi hết giai đoạn thiết kế |
| **2** | **Gọi tiếng hai chiều** — đàm thoại âm thanh thời gian thực | Chờ **firmware ESP32-S3 audio** **+ TURN** nếu gọi ra ngoài nhà (mục 8.1) | Chưa mở |
| **3** | **Gọi video** — có hình hai chiều | Chờ **Robot Display làm lại** + **TURN server** (mục 8) + **Web Push** (mục 5.1) | Chưa mở |

> **Vá 2026-07-10 (Codex phát hiện 6.1 — NGHIÊM TRỌNG).** "Bi phát cho bé" ở bản trước là một
> đường đưa âm thanh của người ngoài tới bé mà **không có bước bé nhận lời** — trái luật chung ở
> mục 3. Lời nhắn thoại là **thư**, không phải loa phát thanh: Bi báo có thư, bé mở thư.
> Lời nhắn vẫn qua SafetyFilter như mọi nội dung TTS, và **ghi vào Nhật ký** như mọi cuộc gọi.
>
> **Chốt 2026-07-10 — không có ngoại lệ cho người nhà.** Vòng trong được miễn *duyệt từng cuộc*,
> **không** được miễn bước bé nhận lời. Mẹ gửi lời nhắn thì Bi vẫn hỏi bé, và bé vẫn nói không được.

Hệ quả UI: cả ba bậc đều xuất hiện trong thiết kế màn hình; bậc 2 và 3 hiển thị ở trạng thái chưa mở. Cách thể hiện trạng thái "chưa mở" trên UI (mờ, khóa, nhãn "sắp có"…) `[CHƯA QUYẾT]`.

---

## 8. Hạ tầng mạng (TURN) & câu nói thật với khách hàng

### 8.1. TURN server — bắt buộc

- Gọi hai chiều ra ngoài nhà **cần TURN server**. Lý do: mạng Việt Nam nhiều CGNAT; nếu chỉ dùng STUN của Google, cuộc gọi **sẽ rớt** ở phần lớn cấu hình mạng gia đình.
- Nhà cung cấp TURN, tự dựng hay thuê, chi phí: `[CHƯA QUYẾT]`.

### 8.2. Câu nói thật với khách hàng

Thông điệp riêng tư nói với phụ huynh — đúng sự thật kỹ thuật, không nói quá:

> **"Lời nói và bài học ở lại trong nhà; cuộc gọi ra ngoài đi qua máy chủ chuyển tiếp, không lưu."**

Diễn giải: xử lý hội thoại, học tập của bé diễn ra tại PC trong nhà; riêng cuộc gọi ra ngoài phải đi qua máy chủ chuyển tiếp (TURN) do bản chất mạng, nhưng máy chủ đó **chuyển tiếp, không lưu** nội dung.

---

## 9. Camera & riêng tư — 3 trạng thái

### 9.1. Ba trạng thái

| Trạng thái | Màn hình (mặt Bi) | Camera | Ghi chú |
|---|---|---|---|
| **Ngủ** | Màn đen | **Camera không chạy** | Màn tối = Bi ngủ = camera không chạy |
| **Thức** | Mắt sáng | Hình được **xử lý tại PC trong nhà** | Trạng thái hoạt động bình thường |
| **Bố mẹ xem** | **Nhìn GIỐNG HỆT trạng thái Thức** | Như Thức, thêm luồng xem của phụ huynh | **Cố ý không có tín hiệu riêng** |

### 9.2. Triết lý thiết kế — vì sao "Bố mẹ xem" không có tín hiệu riêng

- Bé chỉ cần học đúng **MỘT câu**: **"Bi thức thì Bi thấy."**
- Vì không có trạng thái "đang xem" riêng, **không có trạng thái nào để làm giả** — nên **không có sự yên tâm nào để đánh cắp**. Một chỉ báo "đang xem" giả tạo được sẽ nguy hiểm hơn là không có chỉ báo.
- **KHÔNG có LED riêng** báo camera — **màn hình chính là đèn báo**: màn sáng = thức = có thể thấy; màn tối = ngủ = không thấy.
- **Không có nhật ký "mẹ đã xem mấy lần" cho bé.**

### 9.3. "Cho Bi ngủ"

- **Phụ huynh**: bấm "Cho Bi ngủ" trên app.
- **Bé**: nói **"Bi ơi đi ngủ"** thì Bi ngủ — **KHÔNG cần xin phép** ai. Bé luôn có quyền tắt con mắt đang nhìn mình.
- **Phụ huynh đánh thức lại được** sau khi bé cho Bi ngủ. Việc bé tắt được và bố mẹ bật lại được **là tính năng, không phải bug**: bé giữ quyền riêng tư tức thời, phụ huynh giữ quyền giám hộ.

### 9.4. Mặt Bi

- Mặt Bi = **màn hình VUÔNG tỷ lệ 1:1**, chỉ có **đôi mắt** (không miệng), **mắt sáng trên nền đen**.
- Màu mắt Bi: **TRẮNG `#FFFFFF` — đã chốt 2026-07-10** (token app: `--bi-eye`).

### 9.5. Chỉ MỘT hành động tường minh của phụ huynh mới đánh thức được Bi

> **Vá 2026-07-10 (Codex phát hiện 4.1 – 4.4).** Bản trước không nói ai đánh thức được, và không
> nói cái gì **không được phép** đánh thức. Nếu implementer để "vào màn Giám sát" hoặc "có cuộc gọi
> đến" tự chuyển `Ngủ → Thức`, thì bên thứ ba đã bật được camera **chỉ bằng cách gọi**.

- Đánh thức là một **nút riêng**, chỉ role `owner` / `parent` bấm được, kiểm ở server.
- **Mở màn Giám sát KHÔNG đánh thức Bi.** Bi đang ngủ ⇒ hai ô sống biến mất, màn hiện
  "Bi đang ngủ." + nút "Đánh thức Bi" (đúng như `docs/UI_LAYOUT.md` mục 2d). Trạng thái nền `Xem`
  của mục 6.1 chỉ áp dụng khi Bi **đang thức**.
- **Cuộc gọi đến KHÔNG đánh thức Bi.** Bi ngủ ⇒ cuộc gọi vào Nhật ký như cuộc gọi nhỡ. Chuông
  không được bật màn, không được bật camera.
- **Bé nói "Bi ơi đi ngủ" ⇒ HỦY mọi media grant đang có**, không phải tạm ngưng thiết bị. Phụ huynh
  đánh thức lại sau đó **không** làm sống lại luồng video cũ; người thân muốn có hình phải xin
  duyệt lại từ đầu.
- Không có câu lệnh thoại nào đánh thức được Bi. `"Bi ơi đi ngủ"` là lệnh **một chiều**: chỉ đóng.

---

## 10. Ghi Nhật ký & Album của Bi

### 10.1. Nhật ký cuộc gọi

- **Mọi cuộc gọi ghi vào Nhật ký** (mục 5.3): ai gọi, vòng nào, bậc nào (tiếng/hình), có được duyệt hay bị hạ bậc, thời điểm. Danh sách trường ghi cụ thể `[CHƯA QUYẾT]`.
- Nhắc lại từ 9.2: Nhật ký cho bé **không** có mục "mẹ đã xem mấy lần".

### 10.2. Album của Bi

- Ảnh chụp từ **nút Chụp** được **lưu trên PC tại nhà** — **không tự đồng bộ, không cloud**.
- Ảnh vào mục **"Album của Bi"** nằm trong Nhật ký; **bé xem được** album này.

---

## 11. Nợ kỹ thuật hiện trạng liên quan (chỉ GHI nhận — đợt này không sửa code)

1. **`_mom_talking` kẹt True**: `/api/mom/start` đặt `_mom_talking=True` và **chỉ** `/api/mom/stop` gỡ → nếu máy phụ huynh sập giữa chừng, Bi **câm vĩnh viễn**. Cần watchdog — **đồng hồ nhịp tim 10 giây ở mục 6.2 chính là thiết kế cho món nợ này**.
2. **PWA service worker chưa đăng ký** → chặn Web Push → theo ràng buộc cứng mục 5.1, chưa thể mở quyền camera cho vòng ngoài.
3. **WebRTC hiện một chiều** — chưa đáp ứng mô hình Gọi hai chiều đầy đủ (bậc 2, 3).
4. **`VideoCallManager` lưu in-memory**; contact hiện **chỉ có `name`** — chưa phải bản ghi quyền như mục 2, cần nâng cấp schema khi triển khai.
5. **`apiFetch` nuốt lỗi mạng** thành "chưa có dữ liệu" — nguy hiểm cho các màn giám sát/gọi vì lỗi mạng bị ngụy trang thành trạng thái rỗng.
6. **Ticket store WebSocket in-memory, đơn tiến trình** — vỡ khi chạy nhiều worker; cần store dùng chung khi mở rộng.

---

## 12. Điều còn mở

Các điểm chưa có quyết định, chờ phiên thiết kế tiếp theo:

- ~~Màu mắt Bi~~ → **ĐÃ CHỐT 2026-07-10: trắng `#FFFFFF`** (mục 9.4).
- ~~Giá trị mặc định của ô "cần-phụ-huynh-có-mặt"~~ → **ĐÃ CHỐT 2026-07-10: mặc định BẬT**
  (mục 3.1 — fail-closed nghĩa là mặc định về phía đóng, với field này phía đóng là bật).
- Ảnh thật của liên hệ có bắt buộc tuyệt đối hay được để trống: `[CHƯA QUYẾT]`.
- Bố cục chi tiết các màn hình: danh bạ của bé, form bản ghi quyền, thông báo duyệt cuộc gọi, trạng thái "đang chờ duyệt hình" trên màn của bé: `[CHƯA QUYẾT]`.
- Cách thể hiện bậc tính năng "chưa mở" trên UI: `[CHƯA QUYẾT]`.
- Thời hạn sống và cơ chế ký của link Zalo dùng một lần: `[CHƯA QUYẾT]`.
- Nhà cung cấp / phương án dựng TURN server và chi phí: `[CHƯA QUYẾT]`.
- Danh sách trường cụ thể của một dòng Nhật ký cuộc gọi: `[CHƯA QUYẾT]`.
