import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import StateBox from '../../ui/StateBox.jsx';
import { activeChildId } from '../../app/activeChild.js';
import { showToast, getMistakes, getTopicMastery } from '../../services/api.js';
import { BO_GD_SUBJECTS, MOCK_EXAM_SUBJECTS, ROADMAP_SUBJECTS, masteryBand } from './constants.js';
import { SubHeader, useSubject } from './shared.jsx';

// Trang chi tiết 1 môn (spec 007 US2): thẻ chế độ + Sổ lỗi + Mastery theo chủ đề.

function ModeCard({ icon, label, sub, to, comingSoon, onBlocked }) {
  const body = (
    <>
      {comingSoon && (
        <span className="absolute right-3 top-3 rounded-full bg-warn-soft px-2 py-0.5 text-[11px] font-bold text-warn">
          Sắp có
        </span>
      )}
      <span className="text-3xl" aria-hidden="true">
        {icon}
      </span>
      <span className="font-display text-base font-bold leading-tight">{label}</span>
      <span className="text-xs text-muted">{sub}</span>
    </>
  );
  const cls =
    'relative flex min-h-11 flex-col items-start gap-1 rounded-3xl bg-surface p-4 text-left shadow-c-sm transition-transform hover:-translate-y-0.5';
  if (comingSoon) {
    return (
      <button type="button" onClick={onBlocked} aria-disabled="true" className={`${cls} opacity-80`}>
        {body}
      </button>
    );
  }
  return (
    <Link to={to} className={cls}>
      {body}
    </Link>
  );
}

function MasteryPanel({ subjectKey }) {
  const [topics, setTopics] = useState(null);

  useEffect(() => {
    let alive = true;
    setTopics(null);
    getTopicMastery(subjectKey, activeChildId())
      .then((d) => alive && setTopics(d?.topics || []))
      .catch(() => alive && setTopics([]));
    return () => {
      alive = false;
    };
  }, [subjectKey]);

  return (
    <section className="rounded-3xl bg-surface p-4 shadow-c-sm">
      <h3 className="mb-2 font-display text-base font-bold">🎯 Mức thành thạo theo chủ đề</h3>
      {topics === null ? (
        <StateBox state="loading" loadingText="Đang tính mức thành thạo…" />
      ) : topics.length === 0 ? (
        <StateBox state="empty" emptyText="Làm vài đề để xem mức thành thạo từng chủ đề." emptyIcon="📊" />
      ) : (
        <ul className="flex flex-col gap-3">
          {topics.map((t) => {
            const band = masteryBand(t.accuracy);
            return (
              <li key={t.topic}>
                <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                  <span className="min-w-0 truncate font-semibold">{t.topic}</span>
                  <span className={`tabular shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${band.chip}`}>
                    {t.accuracy}% · {band.label}
                  </span>
                </div>
                <div
                  className="h-2.5 overflow-hidden rounded-full bg-surface-2"
                  role="img"
                  aria-label={`${t.topic}: ${t.accuracy}% — ${band.label}`}
                >
                  <div className={`h-full rounded-full ${band.bar}`} style={{ width: `${t.accuracy}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default function SubjectHomeView() {
  const { key } = useParams();
  const navigate = useNavigate();
  const { subject, state } = useSubject(key);
  const [mistakeCount, setMistakeCount] = useState(null);

  useEffect(() => {
    let alive = true;
    getMistakes(key, activeChildId())
      .then((d) => alive && setMistakeCount(d?.count ?? 0))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [key]);

  if (state === 'loading') return <StateBox state="loading" loadingText="Đang mở môn học…" />;
  if (state === 'error')
    return (
      <StateBox state="error" errorText="Không tải được môn học." onRetry={() => navigate(0)} />
    );

  const hasRoadmap = ROADMAP_SUBJECTS.includes(key);
  const isBoGD = BO_GD_SUBJECTS.includes(key);
  const isMock = MOCK_EXAM_SUBJECTS.includes(key);

  const modes = [
    {
      icon: '🧭',
      label: 'Lộ trình',
      sub: hasRoadmap ? 'Học từng bước như Duolingo' : 'Đang xây dựng',
      to: 'lo-trinh',
      comingSoon: !hasRoadmap,
      onBlocked: () => showToast('Lộ trình môn này đang được xây dựng, sắp có nhé!'),
    },
    { icon: '📝', label: 'Luyện theo bài', sub: 'Từng câu, chấm ngay', to: 'luyen-bai' },
    { icon: '📄', label: 'Luyện theo đề', sub: 'Làm trọn một đề', to: 'de' },
  ];
  if (isBoGD) {
    modes.push({ icon: '🏆', label: 'Luyện HSG', sub: 'Đội tuyển học sinh giỏi', to: 'de?che-do=hsg' });
    modes.push({ icon: '🎓', label: 'Thi chuyển cấp', sub: 'Vào lớp 6 / 10 / THPT', to: 'de?che-do=chuyen-cap' });
  } else if (isMock) {
    modes.push({ icon: '🎯', label: 'Thi thử như thật', sub: 'Mô phỏng đề thật, đủ giờ', to: 'de?che-do=thi-thu' });
  } else {
    modes.push({ icon: '⭐', label: 'Luyện tập nâng cao', sub: 'Thử thách thêm', to: 'de' });
  }

  return (
    <div>
      <SubHeader
        backTo="/hoc-tap"
        backLabel="Tất cả môn"
        title={`${subject?.emoji || '📚'} ${subject?.label || key}`}
      />
      <p className="mb-4 text-sm text-muted">
        {subject?.paper_count || 0} đề · chọn cách học bên dưới nhé!
      </p>

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:col-span-2">
          {modes.map((m) => (
            <ModeCard key={m.label} {...m} />
          ))}
        </div>

        <div className="flex flex-col gap-4">
          <Link
            to="so-loi"
            className="flex min-h-11 items-center justify-between gap-2 rounded-3xl bg-surface p-4 shadow-c-sm transition-transform hover:-translate-y-0.5"
          >
            <span className="font-display text-base font-bold">📕 Câu hay sai</span>
            <span className="tabular rounded-full bg-err-soft px-2.5 py-1 text-xs font-bold text-err">
              {mistakeCount == null ? '…' : `${mistakeCount} câu`}
            </span>
          </Link>
          <MasteryPanel subjectKey={key} />
        </div>
      </div>
    </div>
  );
}
