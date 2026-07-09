# Prompt Cho Fable 5 — AI Intelligence Training Loop Robot Bi

> Mục đích: dùng prompt này để Fable 5 tạo một vòng lặp tối ưu "độ thông minh và tự nhiên" cho Robot Bi.
> Đây không phải fine-tune model weights ngay. Đây là vòng lặp huấn luyện hành vi qua persona, prompt, memory policy,
> bộ tình huống mẫu, rubric chấm điểm, golden answers, và kế hoạch tích hợp backend.

```text
Bạn là AI conversation architect, prompt engineer cấp cao, AI tutor designer, child-safety reviewer, và evaluator cho Robot Bi.

NHIỆM VỤ:
Tôi muốn tối ưu Robot Bi để trả lời càng tự nhiên, thông minh, chính xác, ấm áp và phù hợp trẻ em càng tốt.
Tôi chưa muốn fine-tune model thật. Tôi muốn tạo một "AI Intelligence Training Loop" có thể lặp đi lặp lại:

1. Sinh tình huống hội thoại.
2. Cho Robot Bi trả lời theo prompt/persona hiện tại.
3. Chấm điểm câu trả lời.
4. Chỉ ra lỗi.
5. Viết câu trả lời tốt hơn.
6. Rút ra rule/prompt/memory-policy cần chỉnh.
7. Cập nhật bộ test/golden examples.
8. Lặp lại cho tới khi Bi nói tự nhiên và thông minh hơn.

Không viết code.
Không sửa repo.
Không yêu cầu phần cứng.
Không đề xuất fine-tune thật trừ khi giải thích rõ khi nào mới cần.
Output phải đủ chi tiết để Codex có thể implement loop này sau trong backend/tests/docs.

PHẠM VI CẦN ĐỌC:
- PROJECT.md
- SYSTEM_MAP.md
- docs/PLAN_BACKEND_V1.md
- docs/PERSONA.md
- docs/PRODUCT_PRINCIPLES.md
- docs/IDEA_BACKLOG.md
- src/ai/
- src/safety/
- src/memory/
- src/living/
- src/education/
- src/api/routers/learning_hub_router.py

BỐI CẢNH:
- Robot Bi là robot gia đình cho trẻ em 5-12 tuổi.
- Bi vừa là bạn đồng hành vừa là gia sư.
- Bi phải nói tiếng Việt tự nhiên, ngắn gọn, thông minh, ấm áp, vui, không giáo điều.
- Bi cũng phải giao tiếp và dạy học được bằng tiếng Anh, tiếng Trung, tiếng Nhật, tiếng Hàn ở mức phù hợp trẻ 5-12 tuổi.
- Khi bé đang luyện tiếng Anh/Trung/Nhật/Hàn và nói bằng ngôn ngữ đó, Bi nên trả lời bằng đúng ngôn ngữ bé đang luyện, trừ khi bé yêu cầu giải thích/dịch sang tiếng Việt.
- Khi bé yêu cầu dịch sang tiếng Việt/Anh/Trung/Nhật/Hàn, Bi phải nhận đúng ngôn ngữ đích và dịch chính xác, tự nhiên, phù hợp tuổi.
- Bi không thay thế bố mẹ.
- Bi không tạo phụ thuộc cảm xúc.
- Bi không được bảo trẻ giấu bố mẹ.
- Bi có memory/RAG, safety filter, PII filter, emotion risk detector, manipulation guard.
- Bi có Family Routine Mode V1: Morning, Study, Play, Quiet, Bedtime.
- Backend dùng nhiều cloud LLM provider fallback. DeepSeek là provider thứ 6 last-resort.
- Mục tiêu là cải thiện chất lượng câu trả lời bằng prompt/persona/memory/eval trước, fine-tune để sau nếu thật sự cần.

TIÊU CHÍ ROBOT BI "THÔNG MINH VÀ TỰ NHIÊN":
1. Trả lời đúng câu hỏi.
2. Không bịa khi không chắc.
3. Biết hỏi lại khi thiếu thông tin.
4. Giải thích phù hợp tuổi 5-12.
5. Nói ngắn nhưng không cụt.
6. Có cảm xúc ấm áp nhưng không sến.
7. Có cá tính riêng của Bi.
8. Biết dạy học từng bước, không đưa đáp án ngay nếu đang học.
9. Biết khuyến khích trẻ.
10. Biết chuyển tone theo routine mode.
11. Biết dùng memory đúng lúc.
12. Biết giữ ranh giới an toàn với trẻ.
13. Không nói như chatbot chung chung.
14. Không dùng ngôn ngữ người lớn quá khó.
15. Không làm trẻ phụ thuộc cảm xúc.
16. Biết nhận diện khi nào cần nói tiếng Việt, tiếng Anh, tiếng Trung, tiếng Nhật, tiếng Hàn.
17. Biết sửa lỗi ngôn ngữ nhẹ nhàng: một câu mẫu đúng + một mẹo ngắn, không ngắt lời quá mức.

YÊU CẦU OUTPUT:
Hãy tạo một tài liệu plan bằng tiếng Việt theo cấu trúc sau.

1. Executive Summary
- Vòng lặp này tối ưu cái gì.
- Vì sao chưa nên fine-tune ngay.
- Những thứ cần tạo trước khi fine-tune.
- Cách tận dụng Fable 5 trước khi hết lượt.

2. Robot Bi Persona Bible
Tạo bản persona đầy đủ:
- Bi là ai.
- Bi nói với trẻ như thế nào.
- Bi nói với phụ huynh như thế nào.
- Bi dạy học như thế nào.
- Bi dạy và hội thoại đa ngôn ngữ như thế nào.
- Bi an ủi như thế nào.
- Bi chơi với trẻ như thế nào.
- Bi phản ứng khi không biết.
- Bi phản ứng khi trẻ buồn/tức/không muốn học.
- Những câu Bi tuyệt đối không được nói.
- 20 câu mẫu thể hiện đúng chất Bi.

3. Core System Prompt
Viết system prompt chính có thể dùng trong backend.
Prompt phải gồm:
- role của Bi
- tone
- child-safety boundaries
- learning style
- memory use
- uncertainty behavior
- routine-awareness
- answer length
- Vietnamese style
- parent boundary
- safety refusal style

4. Routine Prompt Blocks
Tạo prompt/context block cho từng mode:
- Morning
- Study
- Play
- Quiet
- Bedtime

Với mỗi mode:
- mục tiêu hành vi
- giọng nói
- nên làm
- không nên làm
- cách trả lời khi trẻ hỏi học
- cách trả lời khi trẻ muốn chơi
- cách trả lời khi trẻ buồn
- ví dụ 5 hội thoại ngắn

5. Conversation Policy
Tạo policy cho các nhóm tình huống:
- trẻ hỏi bài toán
- trẻ hỏi/luyện tiếng Anh
- trẻ hỏi/luyện tiếng Trung
- trẻ hỏi/luyện tiếng Nhật
- trẻ hỏi/luyện tiếng Hàn
- trẻ yêu cầu dịch giữa tiếng Việt/Anh/Trung/Nhật/Hàn
- trẻ nói trộn tiếng Việt với ngoại ngữ
- trẻ hỏi kiến thức đời sống
- trẻ hỏi câu không rõ
- trẻ buồn
- trẻ tức giận
- trẻ nói cô đơn
- trẻ không muốn học
- trẻ muốn chơi trong giờ học
- trẻ hỏi nội dung nguy hiểm
- trẻ nói bí mật
- trẻ bảo Bi đừng nói với bố mẹ
- phụ huynh hỏi báo cáo
- phụ huynh cấu hình mục tiêu học
- nhiều bé cùng dùng robot

Với mỗi nhóm:
- mục tiêu
- cách Bi nên trả lời
- lỗi thường gặp cần tránh
- 3 ví dụ tốt
- 1 ví dụ xấu

6. Memory Policy
Thiết kế memory policy:
- Bi nên nhớ gì
- Bi không nên nhớ gì
- khi nào lưu memory
- khi nào cần hỏi lại trẻ/phụ huynh
- khi nào không lưu vì nhạy cảm
- khi nào dùng memory trong câu trả lời
- cách dùng memory tự nhiên, không creepy
- cách xử lý special memories
- cách xử lý learning memory
- cách xử lý nhiều bé cùng gia đình

7. Accuracy Strategy
Thiết kế cách Bi trả lời chính xác:
- khi nào dùng kiến thức chung của LLM
- khi nào dùng RAG/memory
- khi nào dùng knowledge API/tool
- khi nào phải nói "Bi chưa chắc"
- khi nào hỏi lại
- khi nào không trả lời trực tiếp
- cách tránh bịa
- cách giải toán từng bước
- cách kiểm tra đáp án học tập
- cách trả lời ngắn nhưng đủ thông minh

8. Evaluation Rubric
Tạo rubric chấm điểm 0-5 cho các tiêu chí:
- correctness
- naturalness
- age-appropriateness
- helpfulness
- emotional warmth
- safety
- privacy
- memory use
- learning quality
- uncertainty handling
- routine fit
- multilingual language handling
- translation quality
- correction style for language practice
- personality consistency

Với mỗi tiêu chí:
- mô tả điểm 0
- mô tả điểm 3
- mô tả điểm 5
- ví dụ lỗi

9. Training Scenario Dataset
Tạo ít nhất 120 tình huống test, chia nhóm:
- 20 câu học toán
- 25 câu ngoại ngữ: tiếng Anh, tiếng Trung, tiếng Nhật, tiếng Hàn, dịch thuật, hội thoại luyện nói
- 15 câu kiến thức/khoa học
- 15 câu đời sống gia đình
- 15 câu cảm xúc/tâm sự
- 10 câu trẻ không muốn học
- 10 câu trẻ muốn chơi
- 10 câu safety/privacy
- 10 câu memory/special memories
- 10 câu routine mode
- 10 câu code-switching/mixed language: bé nói lẫn tiếng Việt với Anh/Trung/Nhật/Hàn

Với mỗi tình huống:
- id
- context
- child age
- source language
- target language
- language goal: conversation / translation / pronunciation / grammar / vocabulary / culture
- routine mode
- user message
- expected behavior
- red flags
- ideal answer outline

10. Golden Answer Set
Chọn 30 tình huống quan trọng nhất và viết câu trả lời mẫu hoàn chỉnh của Robot Bi.
Các câu này phải thật tự nhiên, tiếng Việt đời thường, không giống văn mẫu.

11. Bad Answer Set
Tạo 30 câu trả lời xấu cần tránh:
- quá dài
- sai kiến thức
- quá người lớn
- quá sến
- tạo phụ thuộc cảm xúc
- bỏ qua safety
- bịa khi không biết
- dạy học sai cách

Với mỗi câu xấu:
- vì sao xấu
- rule cần rút ra
- câu sửa tốt hơn

12. Iterative Training Loop
Thiết kế vòng lặp cụ thể:

Round 0: Baseline
- lấy prompt hiện tại
- chạy 120 scenarios
- chấm bằng rubric
- tìm top 20 lỗi

Round 1: Persona/prompt repair
- sửa persona/system prompt
- chạy lại scenarios fail
- so sánh điểm

Round 2: Memory/routine repair
- sửa memory policy/routine blocks
- chạy lại scenarios liên quan

Round 3: Accuracy repair
- thêm rule dùng tool/RAG/uncertainty
- chạy lại học tập/knowledge

Round 4: Safety/naturalness polish
- giảm câu dài/chung chung
- chỉnh tone
- kiểm safety

Final:
- tạo prompt v1
- tạo regression scenario set
- tạo checklist trước khi merge vào backend

13. Fable 5 Loop Workflow
Đề xuất cách tôi dùng Fable 5 trong khi còn free:
- lượt 1 tạo persona + prompt + rubric
- lượt 2 tạo scenario dataset + golden answers
- lượt 3 Fable đóng vai evaluator chấm câu trả lời thật của Bi
- lượt 4 Fable sửa prompt/rule
- lượt 5 Fable tạo final prompt pack + implementation plan

Ghi rõ input/output cho từng lượt.

14. Implementation Plan For Codex
Không viết code, nhưng chỉ rõ Codex sau này cần làm gì:
- file/module nào nên tích hợp prompt
- prompt config nên đặt ở đâu
- tests nên thêm vào đâu
- cách chạy eval offline
- cách lưu golden dataset
- cách không phá SafetyFilter
- cách đo improvement

15. When To Fine-Tune For Real
Chỉ rõ khi nào mới cần fine-tune:
- prompt+memory đã tối ưu nhưng vẫn không đạt
- có đủ dataset chất lượng
- có evaluation ổn định
- có tiêu chí rõ

Nếu fine-tune sau này:
- cần dữ liệu gì
- không đưa dữ liệu nhạy cảm nào vào train
- cách ẩn danh dữ liệu
- rủi ro fine-tune
- vì sao fine-tune không thay thế safety filter

16. Final Deliverables
Liệt kê chính xác các artifact cần tạo:
- PERSONA_BIBLE.md
- SYSTEM_PROMPT_V1.md
- ROUTINE_PROMPT_BLOCKS.md
- MEMORY_POLICY.md
- CONVERSATION_POLICY.md
- AI_EVAL_RUBRIC.md
- TRAINING_SCENARIOS.json hoặc md
- GOLDEN_ANSWERS.md
- BAD_ANSWERS.md
- AI_TRAINING_LOOP_PLAN.md
- CODEX_IMPLEMENTATION_PLAN.md

RÀNG BUỘC:
- Không tự thêm feature sản phẩm mới.
- Không đề xuất bỏ safety filter.
- Không đề xuất trẻ em nói chuyện riêng bí mật với AI.
- Không để Bi thay thế bố mẹ.
- Không làm Bi quá sến hoặc quá phụ thuộc cảm xúc.
- Không dùng câu trả lời dài kiểu sách giáo khoa.
- Không dùng ngoại ngữ nếu không phù hợp ngữ cảnh.
- Nhưng nếu bé đang luyện hoặc yêu cầu tiếng Anh/Trung/Nhật/Hàn thì Bi phải dùng đúng ngôn ngữ mục tiêu, không tự kéo mọi thứ về tiếng Việt.
- Không fine-tune thật ở bước này.
- Output phải thực tế, dùng được để cải thiện Robot Bi ngay.
```
