#!/usr/bin/env python3
"""check_docs.py — Kiểm tra tài liệu lỗi thời và file chưa đăng ký.

Đặt tại: scripts/check_docs.py
Chạy:    python scripts/check_docs.py
         python scripts/check_docs.py --strict   (exit 1 nếu có lỗi — dùng cho hook/CI)

Đọc docs/INDEX.md, đối chiếu với thư mục docs/ và lịch sử git.

Phát hiện 4 loại vấn đề:
  ORPHAN   — file .md trong docs/ nhưng KHÔNG có trong INDEX.md
             (chặn việc tạo tài liệu trùng lặp)
  MISSING  — file có trong INDEX.md nhưng không tồn tại trên đĩa
  STALE    — quá hạn chu kỳ xác minh
  DRIFT    — git sửa file SAU ngày xác minh gần nhất
             (nội dung đã đổi mà chưa ai xác nhận lại)

Không cần cài gì thêm — chỉ dùng thư viện chuẩn Python.
"""

import argparse
import re
import subprocess
import sys
from datetime import date, datetime, timedelta
from pathlib import Path

DOCS_DIR = Path("docs")
INDEX_FILE = DOCS_DIR / "INDEX.md"
ARCHIVE_DIR = DOCS_DIR / "_archive"

# Dòng bảng: | `file.md` | CẤP | mô tả | 30 | 2026-07-22 |
ROW = re.compile(
    r"^\|\s*`([^`]+\.md)`\s*\|"      # tên file
    r"\s*([^|]+?)\s*\|"              # cấp
    r"\s*[^|]*?\s*\|"                # chủ đề (bỏ qua)
    r"\s*(\d+)\s*\|"                 # chu kỳ (ngày)
    r"\s*(\d{4}-\d{2}-\d{2})\s*\|",  # ngày xác minh
    re.MULTILINE,
)


class Doc:
    def __init__(self, name, level, cycle, verified):
        self.name = name
        self.level = level
        self.cycle = int(cycle)
        self.verified = datetime.strptime(verified, "%Y-%m-%d").date()

    @property
    def due(self):
        return self.verified + timedelta(days=self.cycle)


def git_last_modified(path):
    """Ngày commit cuối chạm vào file. None nếu không lấy được."""
    try:
        out = subprocess.run(
            ["git", "log", "-1", "--format=%cs", "--", str(path)],
            capture_output=True, text=True, timeout=10,
        )
        s = out.stdout.strip()
        return datetime.strptime(s, "%Y-%m-%d").date() if s else None
    except Exception:
        return None


def resolve(name):
    """Tim file: uu tien docs/, sau do thu muc goc (PROJECT.md... phai o goc)."""
    for cand in (DOCS_DIR / name, Path(name)):
        if cand.exists():
            return cand
    return None


def parse_index():
    if not INDEX_FILE.exists():
        sys.exit(f"Khong tim thay {INDEX_FILE}. Chay tu thu muc goc cua repo.")
    text = INDEX_FILE.read_text(encoding="utf-8")
    return [Doc(*m.groups()) for m in ROW.finditer(text)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--strict", action="store_true",
                    help="exit 1 neu co van de (dung cho pre-commit hook / CI)")
    args = ap.parse_args()

    docs = parse_index()
    registered = {d.name for d in docs}
    today = date.today()

    orphan, missing, stale, drift = [], [], [], []

    # File trên đĩa nhưng chưa đăng ký (bỏ qua archive/ và chính INDEX.md)
    for f in sorted(DOCS_DIR.glob("*.md")):
        if f.name in ("INDEX.md",) or f.name in registered:
            continue
        if ARCHIVE_DIR in f.parents:
            continue
        orphan.append(f.name)

    for d in docs:
        path = resolve(d.name)
        if path is None:
            missing.append(d)
            continue
        if today > d.due:
            stale.append((d, (today - d.due).days))
        gm = git_last_modified(path)
        if gm and gm > d.verified:
            drift.append((d, gm))

    print(f"Kiem tra {len(docs)} tai lieu da dang ky — {today}\n")

    if orphan:
        print("ORPHAN — file chua dang ky trong INDEX.md:")
        for n in orphan:
            print(f"   docs/{n}")
        print("   -> Dang ky vao INDEX.md, gop vao file da co, hoac chuyen archive/\n")

    if missing:
        print("MISSING — co trong INDEX.md nhung khong ton tai:")
        for d in missing:
            print(f"   docs/{d.name}")
        print()

    if drift:
        print("DRIFT — file da bi sua sau lan xac minh cuoi:")
        for d, gm in sorted(drift, key=lambda x: x[1], reverse=True):
            print(f"   {d.name:<34} sua {gm}  |  xac minh {d.verified}")
        print("   -> Doc lai, xac nhan con dung, roi cap nhat cot Xac minh\n")

    if stale:
        print("STALE — qua han chu ky xac minh:")
        for d, over in sorted(stale, key=lambda x: x[1], reverse=True):
            print(f"   {d.name:<34} qua han {over:>4} ngay  (chu ky {d.cycle}n)")
        print("   -> Doc lai va cap nhat cot Xac minh. KHONG sua ngay ma khong doc.\n")

    total = len(orphan) + len(missing) + len(stale) + len(drift)
    if total == 0:
        print("OK — khong co van de.")
        return 0

    print(f"Tong: {total} van de "
          f"(orphan {len(orphan)}, missing {len(missing)}, "
          f"drift {len(drift)}, stale {len(stale)})")
    return 1 if args.strict else 0


if __name__ == "__main__":
    sys.exit(main())
