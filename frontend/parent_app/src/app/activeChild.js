// "Bé nào đang học?" (per-child Phase 3 cụm A) — lưu sessionStorage theo phiên.
// Tài khoản CON không cần chọn: server tự gắn từ users.child_profile_id (FE gửi gì cũng bị bỏ qua).

const KEY = 'rb_active_child';

export function getActiveChild() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || 'null');
  } catch {
    return null;
  }
}

export function setActiveChild(child) {
  try {
    if (child && child.id) {
      sessionStorage.setItem(
        KEY,
        JSON.stringify({ id: child.id, name: child.name, avatar: child.avatar || '🧒' }),
      );
    } else {
      sessionStorage.removeItem(KEY);
    }
  } catch {
    /* storage đầy — bỏ qua, mặc định cả nhà */
  }
}

// child_id gửi kèm API học tập; '' = chưa chọn/cả nhà.
export function activeChildId() {
  return getActiveChild()?.id || '';
}
