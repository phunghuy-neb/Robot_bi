"""Language tutor helpers for basic lessons, translation and pronunciation."""

from __future__ import annotations

import logging

logger = logging.getLogger(__name__)


class LanguageTutor:
    """Gia su ngon ngu cuc bo, khong phu thuoc LLM."""

    SUPPORTED_LANGUAGES = {
        "en": {"name": "Tiếng Anh", "voice": "en-US-JennyNeural"},
        "ja": {"name": "Tiếng Nhật", "voice": "ja-JP-NanamiNeural"},
        "ko": {"name": "Tiếng Hàn", "voice": "ko-KR-SunHiNeural"},
        "zh": {"name": "Tiếng Trung", "voice": "zh-CN-XiaoxiaoNeural"},
        "fr": {"name": "Tiếng Pháp", "voice": "fr-FR-DeniseNeural"},
    }

    _VI_EN = {
        "xin chao": "hello",
        "tam biet": "goodbye",
        "cam on": "thank you",
        "con meo": "cat",
        "con cho": "dog",
        "mau do": "red",
        "so mot": "one",
    }

    _GUIDES = {
        "en": {
            "cat": {"phonetic": "/kæt/", "syllables": ["cat"], "tips": "Mở miệng ngắn, âm cuối /t/ gọn."},
            "dog": {"phonetic": "/dɔːɡ/", "syllables": ["dog"], "tips": "Kéo dài âm /ɔː/ nhẹ."},
            "hello": {"phonetic": "/həˈloʊ/", "syllables": ["he", "llo"], "tips": "Nhấn âm thứ hai."},
        }
    }

    def get_lesson(self, language: str, level: str) -> dict:
        """Tra ve bai hoc mau theo language va level."""
        try:
            info = self.SUPPORTED_LANGUAGES.get(language, self.SUPPORTED_LANGUAGES["en"])
            return {
                "language": language if language in self.SUPPORTED_LANGUAGES else "en",
                "language_name": info["name"],
                "level": level,
                "voice": info["voice"],
                "items": [
                    {"word": "hello", "meaning": "xin chào"},
                    {"word": "thank you", "meaning": "cảm ơn"},
                    {"word": "goodbye", "meaning": "tạm biệt"},
                ],
            }
        except Exception:
            logger.exception("[LanguageTutor] get_lesson failed")
            return {"language": "en", "level": level, "items": []}

    def check_grammar(self, text: str, language: str) -> dict:
        """Kiem tra grammar bang rule cuc nhe."""
        try:
            stripped = (text or "").strip()
            issues = []
            if language == "en" and stripped:
                if stripped[0].islower():
                    issues.append("Câu tiếng Anh nên viết hoa chữ cái đầu.")
                if stripped[-1] not in ".!?":
                    issues.append("Câu nên kết thúc bằng dấu câu.")
            return {"ok": len(issues) == 0, "issues": issues}
        except Exception:
            logger.exception("[LanguageTutor] check_grammar failed")
            return {"ok": False, "issues": ["Không thể kiểm tra grammar."]}

    def translate(self, text: str, from_lang: str, to_lang: str) -> str:
        """Dich mot so cum co ban bang tu dien cuc bo."""
        try:
            key = " ".join((text or "").strip().lower().split())
            if from_lang == "vi" and to_lang == "en":
                return self._VI_EN.get(key, text)
            if from_lang == "en" and to_lang == "vi":
                reverse = {value: key for key, value in self._VI_EN.items()}
                return reverse.get(key, text)
            return text
        except Exception:
            logger.exception("[LanguageTutor] translate failed")
            return text

    def get_pronunciation_guide(self, word: str, language: str) -> dict:
        """Tra ve huong dan phat am cho word."""
        try:
            normalized = (word or "").strip().lower()
            guide = self._GUIDES.get(language, {}).get(normalized)
            if guide is None:
                guide = {"phonetic": "", "syllables": [normalized] if normalized else [], "tips": "Nghe mẫu và lặp lại chậm."}
            return {"word": word, "language": language, **guide}
        except Exception:
            logger.exception("[LanguageTutor] get_pronunciation_guide failed")
            return {"word": word, "language": language, "phonetic": "", "syllables": [], "tips": ""}
