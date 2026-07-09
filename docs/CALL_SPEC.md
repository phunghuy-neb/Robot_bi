# CALL_SPEC — Mô hình tính năng GỌI & Camera 3 trạng thái (Robot Bi)

> Cập nhật: 2026-07-10 · Nguồn quyết định: phiên thiết kế 2026-07-09 · Trạng thái: spec thiết kế — chưa code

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
4. **Danh bạ của bé ≠ danh sách "Bạn bè"**: danh sách "Bạn bè" là social của phụ huynh (kết bạn giữa phụ huynh với nhau). Danh bạ của bé **KHÔNG sinh tự động** từ danh sách Bạn bè. Muốn ai vào danh bạ của bé, phụ huynh phải **thêm từng người một**, mỗi người một bản ghi quyền riêng.

---

## 4. Nguồn gọi của người thân

Người thân (vòng ngoài) có thể gọi tới bé qua đúng **ba nguồn**:

1. **Tài khoản Bi khác** — người thân có tài khoản Robot Bi riêng (nhà họ cũng có Bi).
2. **Vai trò `người thân`** — tài khoản với vai trò `người thân` trong hệ thống, do phụ huynh cấp.
3. **Link Zalo DÙNG MỘT LẦN** — phụ huynh gửi cho người thân một đường link; link chỉ dùng được một lần, **mỗi lần gọi là một link khác**. Không có link cố định để chuyển tiếp lung tung.

Ngoài ba nguồn trên, không có đường nào khác vào được vòng gọi của bé. Chi tiết kỹ thuật sinh link (thời hạn sống của link, cơ chế ký) `[CHƯA QUYẾT]`.

---

## 5. Luồng duyệt cuộc gọi (Web Push + PWA) & hạ bậc 20 giây

### 5.1. Cơ chế

- Luồng duyệt cuộc gọi vòng ngoài chạy bằng **Web Push + PWA**: khi có cuộc gọi cần duyệt, phụ huynh nhận thông báo đẩy trên điện thoại (Parent App cài dạng PWA) và bấm duyệt/từ chối.
- **RÀNG BUỘC CỨNG**: chừng nào hạ tầng push **chưa có** (service worker chưa đăng ký, push chưa chạy) ⇒ **CHƯA được mở quyền camera cho vòng ngoài**. Không có push thì không có cách duyệt kịp thời, nên quyền hình ảnh vòng ngoài bị khóa ở tầng thiết kế.

### 5.2. Hạ bậc 20 giây

- Khi cuộc gọi cần duyệt mà **20 giây không ai duyệt** → cuộc gọi **HẠ BẬC xuống tiếng-không-hình** (chỉ âm thanh, không hình ảnh).
- Hạ bậc **KHÔNG phải là mở khóa**: hết 20 giây tuyệt đối không được tự nâng lên có hình. Muốn có hình vẫn phải có người duyệt.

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
| **Gọi** | Bấm Gọi | Hai chiều **đầy đủ** |

Nguyên tắc chi phối: **mỗi nút MỞ THÊM một chiều, không nút nào đóng chiều nào**. Xem → Nói → Gọi là bậc thang cộng dồn; không có nút nào vừa mở chiều này vừa tắt chiều kia.

### 6.2. Ba đồng hồ của mic gạt (chế độ Nói)

Mic gạt ở chế độ Nói chịu sự kiểm soát của **ba đồng hồ**, cái nào chạm ngưỡng trước thì mic tắt:

1. **Đồng hồ im lặng — 30 giây**: mẹ im lặng 30 giây → mic tự tắt.
2. **Đồng hồ nhịp tim — 10 giây**: tab Parent App phải gia hạn "nhịp tim" đều đặn; tab ngừng gia hạn quá 10 giây (tab đóng, máy sập, mất mạng) → mic tắt và hệ thống đặt `_mom_talking=False`. Đây chính là watchdog thiết kế để trả nợ kỹ thuật mục 11.1.
3. **Đồng hồ rời màn — tức thì**: rời màn Giám sát → mic **tắt ngay**.

---

## 7. Ba bậc tính năng & điều kiện mở từng bậc

Tính năng gọi được chia làm **ba bậc**, mỗi bậc một điều kiện hạ tầng riêng. **Đợt này CHỈ thiết kế UI cho cả ba bậc, không code bậc nào.**

| Bậc | Tính năng | Điều kiện mở | Hiện trạng |
|---|---|---|---|
| **1** | **Lời nhắn thoại một chiều** — người thân/phụ huynh gửi lời nhắn tiếng, Bi phát cho bé | **ĐÃ ĐỦ HẠ TẦNG hiện tại** | Sẵn sàng triển khai khi hết giai đoạn thiết kế |
| **2** | **Gọi tiếng hai chiều** — đàm thoại âm thanh thời gian thực | Chờ **firmware ESP32-S3 audio** (transport âm thanh qua mạng chưa có — xem Known Current Gaps) | Chưa mở |
| **3** | **Gọi video** — có hình hai chiều | Chờ **Robot Display làm lại** + **TURN server** (mục 8) | Chưa mở |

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
- Màu mắt Bi: `[CHƯA QUYẾT]`.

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

- Màu mắt Bi: `[CHƯA QUYẾT]`.
- Ảnh thật của liên hệ có bắt buộc tuyệt đối hay được để trống: `[CHƯA QUYẾT]`.
- Giá trị mặc định chính xác của ô "cần-phụ-huynh-có-mặt" (fail-closed nghiêng về phía đóng nhưng chưa chốt chữ): `[CHƯA QUYẾT]`.
- Bố cục chi tiết các màn hình: danh bạ của bé, form bản ghi quyền, thông báo duyệt cuộc gọi, trạng thái "đang chờ duyệt hình" trên màn của bé: `[CHƯA QUYẾT]`.
- Cách thể hiện bậc tính năng "chưa mở" trên UI: `[CHƯA QUYẾT]`.
- Thời hạn sống và cơ chế ký của link Zalo dùng một lần: `[CHƯA QUYẾT]`.
- Nhà cung cấp / phương án dựng TURN server và chi phí: `[CHƯA QUYẾT]`.
- Danh sách trường cụ thể của một dòng Nhật ký cuộc gọi: `[CHƯA QUYẾT]`.
