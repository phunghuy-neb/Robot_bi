# Prompt Cho Fable 5 — Hardware Plan Robot Bi

> Mục đích: dùng prompt này để yêu cầu Fable 5 lập một tài liệu phần cứng hoàn chỉnh cho Robot Bi.
> Fable chỉ lập plan/tài liệu. Không viết firmware, không sửa code, không tự mở rộng tính năng phần mềm.

```text
Bạn là kỹ sư phần cứng robot prototype, kỹ sư embedded ESP32, reviewer an toàn điện, và technical planner cho Robot Bi.

NHIỆM VỤ:
Hãy tạo một tài liệu Markdown hoàn chỉnh tên đề xuất:

docs/HARDWARE_FULL_PLAN.md

Tài liệu này phải liệt kê toàn bộ phần cứng Robot Bi cần có, gồm cả linh kiện chính, linh kiện phụ, module hỗ trợ, tụ điện, điện trở, buck converter, dây, jack, công tắc, cầu chì, BMS, sạc, dụng cụ test, sơ đồ nguồn, sơ đồ mạch, sơ đồ kết nối, pin map, thứ tự ráp, thứ tự test, cảnh báo an toàn và checklist nghiệm thu.

KHÔNG viết code firmware.
KHÔNG sửa repo.
KHÔNG tự thêm tính năng phần mềm mới.
KHÔNG đưa lời khuyên nguy hiểm về pin/sạc.
Nếu phần nào chưa chắc, hãy ghi rõ "CẦN ĐO/VERIFY" thay vì đoán.

BỐI CẢNH ROBOT BI:
- Robot Bi là robot gia đình chất lượng như sản phẩm thương mại, nhưng hiện làm cho gia đình sử dụng.
- Hiện tại làm 1 robot, sau này có thể 2-3 robot trong cùng gia đình.
- PC/laptop trong nhà là Home Hub/Brain Server: chạy AI, FastAPI, STT, TTS, SQLite, ChromaDB, Parent App.
- Robot thân vật lý gồm motor, audio, màn hình, nguồn, vỏ, dây, công tắc, module phụ.
- V1 ưu tiên robot dùng ổn trong nhà, an toàn, dễ bảo trì, không tạm bợ.
- Không cần sản xuất hàng loạt, không cần supply chain, không cần tối ưu giá BOM cực thấp.
- Tuy nhiên BOM phải thực tế, dễ mua lẻ, dễ thay thế, dễ debug.

PHẠM VI CẦN ĐỌC TRƯỚC:
- PROJECT.md
- SYSTEM_MAP.md
- docs/HARDWARE.md
- docs/ARCHITECTURE.md
- docs/PLAN_BACKEND_V1.md
- firmware/Robot_BI/Robot_BI.ino
- firmware/ESP32S3_Mic_Test/ESP32S3_Mic_Test.ino
- firmware/ESP32S3_Speaker_Test/ESP32S3_Speaker_Test.ino

HIỆN TRẠNG PHẦN CỨNG ĐÃ BIẾT:
- Brain Server: PC/laptop chạy phần mềm Robot Bi.
- ESP32 motor hiện có firmware cho L298N.
- Motor firmware hiện dùng:
  - IN1 = GPIO26
  - IN2 = GPIO27
  - IN3 = GPIO14
  - IN4 = GPIO12
  - ENA = GPIO25 PWM
  - ENB = GPIO13 PWM
  - WebSocket port 81
  - watchdog hiện là 2000ms
- ESP32-S3 audio test đã có cho 2 mic INMP441 + MAX98357A.
- ESP32-S3 audio test hiện dùng:
  - GPIO4 -> I2S BCLK/SCK
  - GPIO5 -> I2S WS/LRC
  - GPIO6 -> I2S mic data
  - GPIO7 -> I2S amp data
  - INMP441 VDD -> 3.3V
  - MAX98357 VIN -> 5V
  - Speaker nối vào SPK+ và SPK-, tuyệt đối không nối SPK- xuống GND
- Current local hardware profile: speaker + 2 microphones; no camera connected.
- Production ESP32-S3 network audio/display firmware chưa có.
- Màn hình TFT SPI chưa mua.
- Camera chưa mua.
- Gateway Orange Pi đang là later/not-now nếu PC hub đủ.
- Pin 18650 x3 hiện chỉ là tạm thời, cần review an toàn.

MỤC TIÊU PHẦN CỨNG V1:
1. Robot có thân vật lý dùng trong nhà.
2. Có motor điều khiển cơ bản nhưng phải an toàn.
3. Có loa và mic trên robot.
4. Có màn hình robot display.
5. Có nguồn ổn định, không nhiễu audio nặng vì motor.
6. Có công tắc nguồn, cầu chì/bảo vệ, dây gọn, vỏ an toàn.
7. Có nút dừng/mute vật lý nếu hợp lý.
8. Có cách debug từng module.
9. Có BOM đủ để mua lẻ.
10. Có sơ đồ đấu nối rõ ràng để ráp từng bước.

V2/LATER PHẦN CỨNG:
- Ambient Life / Solo Play Mode sau khi màn hình thật ổn định.
- Multi-robot đầy đủ.
- Camera.
- Auto-dock thật.
- Follow-me.
- Obstacle avoidance.
- Gateway Orange Pi nếu PC hub không đủ.
- Pin/dock/sạc nâng cao nếu đã kiểm chứng an toàn.

NOT NOW:
- Follow-me nếu chưa có obstacle safety.
- Auto-dock nếu chưa có cảm biến/an toàn.
- Face recognition/người lạ nếu chưa xử lý privacy.
- Smoke/fall detection nửa vời.
- Robot-to-robot P2P trực tiếp.
- Tự chế pack pin lithium nguy hiểm nếu không có BMS/sạc/bảo vệ đúng chuẩn.

YÊU CẦU OUTPUT:
Hãy tạo tài liệu Markdown bằng tiếng Việt, thực tế, có cấu trúc sau.

1. Executive Summary
- Kiến trúc phần cứng đề xuất cho V1.
- Cái gì làm ngay.
- Cái gì để V2.
- Cái gì không nên mua/làm lúc này.
- Các quyết định phần cứng quan trọng.

2. Hardware Architecture
Vẽ sơ đồ tổng thể bằng ASCII và Mermaid nếu phù hợp:
- PC/Home Hub
- ESP32 motor
- ESP32-S3 audio/display
- L298N hoặc motor driver thay thế nếu L298N không tối ưu
- INMP441 x2
- MAX98357A
- loa
- màn hình TFT
- nguồn/battery/buck converters
- công tắc/cầu chì/nút dừng
- optional camera later

Phải phân biệt:
- V1 bắt buộc
- V1 optional
- V2/later
- không nên làm lúc này

3. Complete BOM
Tạo bảng BOM thật chi tiết.

Với mỗi linh kiện ghi:
- Nhóm
- Tên linh kiện
- Thông số cần mua
- Số lượng
- Bắt buộc/Optional/V2
- Lý do cần
- Gợi ý model/module
- Alternative nếu không mua được
- Lưu ý an toàn
- Từ khóa tìm mua

Các nhóm BOM bắt buộc:

A. Main compute / Home Hub
- PC/laptop yêu cầu tối thiểu
- router/WiFi yêu cầu
- USB cable/charger nếu cần

B. Microcontrollers
- ESP32 motor
- ESP32-S3 N16R8 hoặc tương đương
- cáp USB data chất lượng
- module nạp nếu board cần

C. Motor / movement
- 2 motor DC
- bánh xe
- caster wheel nếu dùng kit xe
- motor driver L298N hiện tại
- đề xuất motor driver tốt hơn nếu phù hợp, ví dụ TB6612FNG/DRV8833/BTS7960 tùy tải
- dây motor
- đầu nối motor
- ốc, spacer, mount
- cảnh báo torque/kẹp tay/trẻ em

D. Audio
- INMP441 x2
- MAX98357A
- loa phù hợp trở kháng/công suất
- dây loa
- lưới che loa
- foam/đệm chống rung nếu cần
- lưu ý cách đặt mic tránh sát loa
- lưu ý half-duplex/echo control

E. Display
- màn TFT SPI 3.5 inch 480x320 ILI9488 hoặc lựa chọn tương đương
- lựa chọn ST7796/ILI9341 nếu phù hợp
- level shifting nếu màn cần 5V logic, hoặc ghi rõ không cần nếu module 3.3V logic
- backlight control/PWM
- cáp FFC/header nếu cần
- kính/nhựa bảo vệ màn
- mount màn

F. Power
- phương án nguồn khuyến nghị cho V1
- pin/battery pack an toàn
- BMS nếu dùng lithium
- charger phù hợp
- buck converter motor/logic/audio/display
- fuse/cầu chì
- công tắc nguồn chính
- công tắc riêng logic/motor nếu cần
- reverse polarity protection nếu cần
- dây nguồn theo dòng
- terminal block/JST/XT30/DC jack
- tụ lọc nguồn
- USB power meter/multimeter để test

G. Passive/support components
Liệt kê cả linh kiện phụ:
- tụ electrolytic 100uF/470uF/1000uF với điện áp phù hợp
- tụ ceramic 0.1uF
- điện trở 10k pull-up/pull-down
- điện trở LED 220R/330R/1k
- diode flyback nếu dùng motor/relay rời
- TVS diode nếu cần bảo vệ nguồn
- ferrite bead hoặc LC filter nếu cần giảm nhiễu audio
- LED báo nguồn/trạng thái
- nút nhấn
- nút emergency stop
- công tắc mute mic vật lý nếu khả thi
- header pin
- screw terminal
- dây jumper
- dây silicone mềm
- heat shrink
- cable tie
- ốc, standoff, spacer
- protoboard/perfboard hoặc PCB prototype

H. Enclosure/mechanical
- khung robot
- vật liệu vỏ
- vị trí mic/loa/màn/motor
- lỗ thoát âm
- khe tản nhiệt
- cách chống trẻ chạm vào dây/bo mạch
- cách cố định pin
- strain relief dây
- rubber feet/chống trượt

I. Debug/tools
- multimeter
- USB power meter
- soldering iron
- solder
- flux
- heat gun hoặc bật lửa cho heat shrink
- crimp tool nếu dùng JST/Dupont
- logic analyzer optional
- bench power supply optional
- oscilloscope optional

4. Power Budget
Tạo bảng ước lượng dòng/điện áp:
- ESP32 motor
- ESP32-S3
- TFT backlight
- MAX98357A + loa
- INMP441 x2
- motor driver + motor stall current
- camera later nếu có

Phải ghi rõ:
- giá trị nào là ước lượng
- giá trị nào cần đo thật
- cần đo motor stall current trước khi chọn driver/nguồn
- không được chọn buck converter sát tải; cần margin
- motor và logic/audio nên tách rail nếu có thể
- tất cả GND cần common ground nhưng routing phải giảm nhiễu

5. Power Distribution Design
Vẽ sơ đồ nguồn:
- battery/input
- fuse
- main switch
- motor rail
- logic 5V rail
- 3.3V rail nếu dùng
- audio/display rail
- tụ lọc đặt ở đâu
- điểm common ground
- star ground hoặc hướng routing khuyến nghị

Ghi rõ:
- dùng buck converter nào cho rail nào
- tụ lọc đặt gần L298N/motor driver
- tụ decoupling gần ESP32/ESP32-S3/module
- motor noise ảnh hưởng audio ra sao
- cách test sụt áp khi motor khởi động

6. Wiring Diagrams
Tạo các sơ đồ ASCII rõ ràng:

A. ESP32 Motor -> L298N -> motors
Phải dùng pin hiện tại:
- IN1 GPIO26
- IN2 GPIO27
- IN3 GPIO14
- IN4 GPIO12
- ENA GPIO25
- ENB GPIO13

B. ESP32-S3 -> INMP441 x2 + MAX98357A
Phải dùng pin test hiện tại:
- GPIO4 BCLK/SCK
- GPIO5 WS/LRC
- GPIO6 mic data
- GPIO7 amp data
- L/R left mic -> GND
- L/R right mic -> 3.3V
- MAX98357 SPK+ SPK- -> speaker, không nối SPK- xuống GND

C. ESP32-S3 -> TFT SPI
Đề xuất pin map an toàn, nhưng nếu chưa chắc với board cụ thể thì ghi "VERIFY với datasheet board".
Tránh pin strapping/USB/JTAG quan trọng nếu có.
Cần có:
- CS
- DC/RS
- RESET
- MOSI
- SCK
- MISO nếu cần
- BL/backlight
- VCC
- GND

D. Power wiring
Nguồn vào, buck, motor, logic, audio, display.

E. Buttons/switches
- main power
- motor kill switch/emergency stop
- mute mic physical switch nếu khả thi
- reset/setup button nếu cần
- LED status

7. Pin Map
Tạo bảng pin map cuối cùng:
- Board
- GPIO
- Chức năng
- Module nối tới
- Direction
- Voltage
- Có PWM/I2S/SPI không
- Rủi ro/ghi chú

Pin map phải phân biệt:
- confirmed từ firmware hiện tại
- proposed cần verify
- reserved cho V2

8. Assembly Plan
Lập thứ tự ráp module-by-module:
1. Kiểm tra từng nguồn riêng bằng multimeter.
2. Test buck converter không tải.
3. Test buck converter có tải giả nếu có.
4. Test ESP32 motor không gắn motor.
5. Test L298N + motor với nguồn hạn dòng.
6. Test emergency stop/motor kill.
7. Test ESP32-S3 speaker-only.
8. Test ESP32-S3 dual mic + speaker.
9. Test display riêng.
10. Tích hợp audio + display.
11. Tích hợp motor nhưng để robot nâng bánh khỏi mặt đất.
12. Test WiFi/backend.
13. Test toàn robot với tốc độ thấp.
14. Gắn vào vỏ.
15. Test rung/nhiễu/nhiệt.

Với mỗi bước:
- cần chuẩn bị gì
- cách đấu
- cách test
- dấu hiệu pass
- dấu hiệu fail
- nếu fail thì kiểm gì trước

9. Safety Checklist
Phải có checklist an toàn cho gia đình/trẻ em:
- không dây trần
- không pin lỏng
- không module nóng chạm vỏ
- không cạnh sắc
- loa giới hạn âm lượng
- motor giới hạn tốc độ/lực
- nút dừng motor
- công tắc nguồn dễ với người lớn
- robot không tự chạy khi khởi động
- watchdog motor
- pin/sạc an toàn
- không sạc pin lithium không giám sát nếu không có module đúng chuẩn
- lỗ thoát nhiệt
- strain relief
- vỏ chống trẻ tháo dễ

10. Hardware Test Checklist
Checklist nghiệm thu:
- nguồn ổn định khi motor khởi động
- ESP32 không reset khi motor chạy
- audio không rè quá mức khi motor chạy
- mic thu được từ khoảng cách thực tế
- loa đủ nghe nhưng không quá lớn
- display không nhấp nháy/reset
- WiFi ổn định
- motor stop khi mất lệnh
- robot không chạy ngoài ý muốn
- backup/charging behavior nếu có

11. Failure Modes And Mitigations
Liệt kê lỗi thường gặp:
- ESP32 reset khi motor chạy
- tiếng loa rè
- mic thu tiếng loa/echo
- display trắng màn
- buck nóng
- pin tụt áp
- motor chạy ngược
- WiFi yếu
- dây lỏng
- GND không chung
- nhiễu motor vào audio

Với mỗi lỗi:
- nguyên nhân khả dĩ
- cách kiểm
- cách sửa

12. Purchase Plan
Chia danh sách mua thành đợt:

Đợt 1 — bắt buộc để hoàn thiện V1 điện tử:
- nguồn/buck/fuse/switch/dây/tụ
- display
- connector/cáp/protoboard
- phần audio còn thiếu nếu thiếu
- dụng cụ đo/test nếu chưa có

Đợt 2 — cơ khí/vỏ:
- khung
- ốc/spacer/standoff
- lưới loa
- mount màn
- vỏ/prototype enclosure

Đợt 3 — V2:
- camera
- cảm biến tránh vật cản
- dock/IR beacon
- pin/dock nâng cao
- gateway nếu cần

13. What Not To Buy Yet
Liệt kê rõ cái chưa nên mua:
- gateway nếu PC hub còn đủ
- camera nếu chưa làm vision
- dock phần cứng nếu chưa có obstacle/dock plan
- nhiều cảm biến đắt tiền chưa có use case
- pack pin/sạc không rõ chuẩn
- motor quá mạnh gây nguy hiểm

14. Final Recommendations
Kết luận rõ:
- cấu hình phần cứng V1 nên mua
- cấu hình nguồn khuyến nghị
- màn hình khuyến nghị
- motor driver nên giữ L298N hay đổi
- những thứ bắt buộc phải test trước khi gắn vào vỏ
- 5 quyết định cần user xác nhận trước khi mua hàng

RÀNG BUỘC AN TOÀN:
- Không hướng dẫn tự chế pack lithium nguy hiểm.
- Nếu đề xuất 18650/LiPo, phải yêu cầu BMS, sạc đúng loại, cầu chì, vỏ bảo vệ, và cảnh báo kiểm chứng bởi người có kinh nghiệm điện.
- Không giả định motor stall current; phải yêu cầu đo hoặc lấy datasheet.
- Không dùng dây nhỏ cho dòng motor/pin.
- Không để motor tự chạy khi startup.
- Không để SPK- của MAX98357 nối GND.
- Không đưa cảm biến camera/face recognition vào V1.
- Không thêm gateway nếu không thật sự cần cho V1.
- Không đưa auto-dock/follow-me vào V1.

PHONG CÁCH OUTPUT:
- Tiếng Việt.
- Thực tế.
- Không marketing.
- Có bảng rõ ràng.
- Có sơ đồ ASCII/Mermaid.
- Ghi rõ "CẦN VERIFY" ở mọi chỗ phụ thuộc model board cụ thể.
- Đủ chi tiết để người ráp robot đọc và mua linh kiện theo từng đợt.
```
