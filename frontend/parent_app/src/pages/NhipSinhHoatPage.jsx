import { useState } from 'react';
import {
  Sun,
  BookOpen,
  Gamepad2,
  VolumeX,
  Moon,
  CalendarClock,
  Zap,
  Pencil,
  Plus,
  Info,
} from 'lucide-react';
import { showToast } from '../services/api.js';
import { useAuth } from '../app/auth.jsx';

// Trang NHỊP SINH HOẠT (/nhip-sinh-hoat) — mood Phụ huynh.
// Backend Routine CHƯA TỒN TẠI (PLAN_BACKEND_V1 mục 5.6–5.8, làm ở Phase 3).
// UI dựng sẵn đúng theo plan đã duyệt: 5 chế độ + ghi đè nhanh + lịch tuần;
// MỌI hành động là placeholder trung thực — Phase 3 chỉ nối API, không vẽ lại.

const PLACEHOLDER_MSG = 'Chưa hỗ trợ — Nhịp sinh hoạt cần backend Routine (giai đoạn tiếp theo).';

function notReady() {
  showToast(PLACEHOLDER_MSG);
}

// 5 mode V1 theo routine_profiles.mode_key + settings_json mặc định gợi ý trong plan.
const MODES = [
  {
    key: 'morning',
    icon: Sun,
    tint: 'bg-warn-soft text-warn',
    name: 'Buổi sáng',
    desc: 'Chào ngày mới, nhắc vệ sinh cá nhân, ăn sáng.',
    traits: ['Chủ động: vừa', 'Nhắc nhở: bật', 'Nội dung: nhạc + tri thức'],
  },
  {
    key: 'study',
    icon: BookOpen,
    tint: 'bg-info-soft text-info',
    name: 'Giờ học',
    desc: 'Tập trung học — chặn video/game, chỉ mở nội dung học tập.',
    traits: ['Chủ động: thấp', 'Video & game: chặn', 'Giọng nói: ngắn gọn'],
  },
  {
    key: 'play',
    icon: Gamepad2,
    tint: 'bg-ok-soft text-ok',
    name: 'Giờ chơi',
    desc: 'Thoải mái chơi game, nghe nhạc, xem video đã duyệt.',
    traits: ['Chủ động: cao', 'Mọi nội dung: mở', 'Âm lượng: bình thường'],
  },
  {
    key: 'quiet',
    icon: VolumeX,
    tint: 'bg-surface-2 text-ink-2',
    name: 'Yên tĩnh',
    desc: 'Nhà có khách / bố mẹ họp — robot im lặng, chỉ trả lời khi gọi.',
    traits: ['Chủ động: tắt', 'Âm lượng: nhỏ', 'Thông báo: gom lại'],
  },
  {
    key: 'bedtime',
    icon: Moon,
    tint: 'bg-brand/10 text-brand',
    name: 'Giờ ngủ',
    desc: 'Ru ngủ nhẹ nhàng rồi robot nghỉ — truyện ngắn, giọng dịu.',
    traits: ['Truyện giờ ngủ: bật', 'Giọng: dịu, chậm', 'Sau đó: robot ngủ'],
  },
];

const OVERRIDE_DURATIONS = ['30 phút', '1 giờ', '2 giờ', 'Đến khi tắt'];

export default function NhipSinhHoatPage() {
  const { user } = useAuth();
  const canManage = !!user && user.role !== 'child';
  const [overrideMode, setOverrideMode] = useState(MODES[1].key);

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-muted">
        Robot Bi tự đổi cách cư xử theo nhịp sinh hoạt của gia đình: giờ học nghiêm túc, giờ chơi
        vui vẻ, giờ ngủ nhẹ nhàng.
      </p>

      {/* Trạng thái backend — trung thực */}
      <p className="flex items-start gap-2 rounded-xl bg-warn-soft px-4 py-3 text-sm font-medium text-warn">
        <Info size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
        Tính năng này chưa hoạt động — backend Nhịp sinh hoạt sẽ được xây ở giai đoạn tiếp theo.
        Giao diện bên dưới là bản dựng sẵn theo kế hoạch đã duyệt để anh/chị xem trước và góp ý.
      </p>

      {/* Chế độ đang chạy */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface p-5 shadow-c-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-2 text-ink-2">
            <Zap size={20} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold">Chế độ đang chạy</h2>
            <p className="text-sm text-muted">Bình thường — chưa có lịch nào kích hoạt.</p>
          </div>
        </div>
        <span className="rounded-full bg-surface-2 px-3 py-1.5 text-xs font-semibold text-muted">
          Chưa kết nối backend
        </span>
      </section>

      {/* 5 thẻ chế độ */}
      <section>
        <h2 className="mb-2 text-lg font-bold">5 chế độ sinh hoạt</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {MODES.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.key} className="flex flex-col gap-2 rounded-2xl bg-surface p-4 shadow-c-sm">
                <div className="flex items-center gap-2.5">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${m.tint}`}>
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-base font-bold">{m.name}</h3>
                </div>
                <p className="text-sm text-muted">{m.desc}</p>
                <ul className="flex flex-wrap gap-1.5">
                  {m.traits.map((t) => (
                    <li key={t} className="rounded-full bg-surface-2 px-2.5 py-1 text-xs text-ink-2">
                      {t}
                    </li>
                  ))}
                </ul>
                {canManage && (
                  <button
                    type="button"
                    onClick={notReady}
                    className="mt-auto flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-surface-2 text-sm font-semibold text-ink-2 hover:bg-brand/10"
                    title={PLACEHOLDER_MSG}
                  >
                    <Pencil size={14} aria-hidden="true" /> Tùy chỉnh (sắp có)
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {canManage && (
        <div className="grid items-start gap-5 lg:grid-cols-2">
          {/* Ghi đè nhanh */}
          <section className="rounded-2xl bg-surface p-5 shadow-c-sm">
            <h2 className="mb-1 flex items-center gap-2 text-lg font-bold">
              <Zap size={18} aria-hidden="true" className="text-brand" /> Bật ngay một chế độ
            </h2>
            <p className="mb-3 text-sm text-muted">
              Ghi đè lịch tự động khi cần — ví dụ nhà có khách thì bật Yên tĩnh ngay.
            </p>
            <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Chọn chế độ ghi đè">
              {MODES.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  aria-pressed={overrideMode === m.key}
                  onClick={() => setOverrideMode(m.key)}
                  className={`min-h-11 rounded-full px-4 text-sm font-semibold ${
                    overrideMode === m.key
                      ? 'bg-brand text-on-brand'
                      : 'bg-surface-2 text-ink-2 hover:bg-brand/10'
                  }`}
                >
                  {m.name}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {OVERRIDE_DURATIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={notReady}
                  title={PLACEHOLDER_MSG}
                  className="min-h-11 flex-1 basis-28 rounded-xl bg-brand/10 px-3 text-sm font-semibold text-brand hover:bg-brand hover:text-on-brand"
                >
                  {d}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-faint">Nút bật thật sẽ hoạt động khi có backend.</p>
          </section>

          {/* Lịch tuần */}
          <section className="rounded-2xl bg-surface p-5 shadow-c-sm">
            <div className="mb-1 flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <CalendarClock size={18} aria-hidden="true" className="text-brand" /> Lịch tự động
              </h2>
              <button
                type="button"
                onClick={notReady}
                title={PLACEHOLDER_MSG}
                className="flex min-h-11 items-center gap-1.5 rounded-xl bg-surface-2 px-3 text-sm font-semibold text-ink-2 hover:bg-brand/10"
              >
                <Plus size={16} aria-hidden="true" /> Thêm lịch (sắp có)
              </button>
            </div>
            <p className="mb-3 text-sm text-muted">
              Đặt khung giờ cho từng chế độ theo ngày trong tuần — ví dụ Giờ học 19:00–20:30 các
              ngày đi học, Giờ ngủ từ 21:00.
            </p>
            <div className="flex flex-col items-center gap-1 rounded-xl bg-surface-2 py-6 text-center">
              <span className="text-3xl" aria-hidden="true">🗓️</span>
              <span className="text-sm text-muted">
                Chưa có lịch nào — tính năng đặt lịch sẽ mở cùng backend.
              </span>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
