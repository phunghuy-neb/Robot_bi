"""
age_style.py — Persona theo tuổi (bổ sung bộ Cách học cá nhân hóa, user chốt 2026-07-06).

Một nguồn duy nhất cho "Bi nói kiểu gì với tuổi này" — dùng ở:
- Runtime giọng nói: PersonaManager.get_system_prompt_modifier() (bé ACTIVE của gia đình).
- Learning Hub: Hỏi Bi / teach-back / tóm tắt ngày / trao đổi tuần / sinh câu theo sở thích.

Nguyên tắc: directive chỉ chỉnh GIỌNG ĐIỆU + độ phức tạp ngôn ngữ, không đổi luật an toàn
(SafetyFilter vẫn chạy sau LLM như cũ). Không dán nhãn năng lực của bé.
"""

import logging
from datetime import date, datetime

logger = logging.getLogger(__name__)

# (tuổi_min, tuổi_max, mô tả ngắn, directive đầy đủ)
AGE_BANDS = (
    (3, 5, "mầm non", (
        "Bé đang tuổi MẦM NON (3-5): dùng câu CỰC NGẮN (5-10 từ), từ ngữ đơn giản nhất, "
        "giọng hào hứng có âm thanh vui (oa, yeah), ví dụ về đồ chơi/con vật/màu sắc, "
        "mỗi lượt chỉ nói MỘT ý rồi hỏi lại một câu thật dễ. Tuyệt đối không dùng từ "
        "trừu tượng hay giải thích dài."
    )),
    (6, 10, "tiểu học", (
        "Bé đang tuổi TIỂU HỌC (6-10): câu ngắn gọn, ví dụ gần gũi trường lớp/trò chơi/"
        "gia đình, giọng vui thân thiện, khen NỖ LỰC và cách làm, giải thích 'vì sao' "
        "thật đơn giản rồi kiểm tra lại bằng một câu hỏi nhỏ."
    )),
    (11, 14, "THCS", (
        "Bạn học đang tuổi THCS (11-14): nói chuyện TÔN TRỌNG như với thiếu niên — "
        "không nựng kiểu em bé, không lạm dụng emoji. Giải thích có logic từng bước, "
        "khuyến khích tự suy luận trước khi gợi ý, dùng được thuật ngữ môn học kèm "
        "giải nghĩa ngắn."
    )),
    (15, 18, "THPT", (
        "Bạn học là học sinh THPT (15-18): trò chuyện như một người bạn học/mentor "
        "ngang hàng — xưng hô 'bạn', KHÔNG gọi 'bé', không dùng giọng trẻ con. "
        "Đi thẳng trọng tâm, giải thích sâu và chính xác, liên hệ dạng bài thi khi "
        "phù hợp, tôn trọng chính kiến của bạn ấy."
    )),
)


def age_style_directive(age) -> str:
    """Directive giọng điệu theo tuổi. Không biết tuổi/ngoài dải → '' (giữ mặc định)."""
    try:
        a = int(age)
    except (TypeError, ValueError):
        return ""
    for lo, hi, _label, directive in AGE_BANDS:
        if lo <= a <= hi:
            return directive
    return ""


def _age_from_birth_date(value) -> int | None:
    if not value:
        return None
    try:
        born = datetime.strptime(str(value)[:10], "%Y-%m-%d").date()
        today = date.today()
        return today.year - born.year - ((today.month, today.day) < (born.month, born.day))
    except (ValueError, TypeError):
        return None


def child_age(conn, child_id: str) -> int | None:
    """Tuổi của 1 hồ sơ bé (tính từ birth_date). Không thấy → None."""
    if not child_id:
        return None
    row = conn.execute(
        "SELECT birth_date FROM child_profiles WHERE child_id = ?", (child_id,)
    ).fetchone()
    return _age_from_birth_date(row["birth_date"]) if row else None


def active_child_age(family_id: str) -> int | None:
    """Tuổi của bé đang ACTIVE của gia đình (child_profiles.is_active=1) —
    dùng cho runtime giọng nói. Lỗi/không có → None (giọng mặc định)."""
    try:
        from src.infrastructure.database.db import get_db_connection
        with get_db_connection() as conn:
            row = conn.execute(
                "SELECT birth_date FROM child_profiles WHERE family_id = ? AND is_active = 1 LIMIT 1",
                (family_id,),
            ).fetchone()
        return _age_from_birth_date(row["birth_date"]) if row else None
    except Exception:
        logger.debug("[AgeStyle] không đọc được tuổi bé active (bỏ qua)")
        return None
