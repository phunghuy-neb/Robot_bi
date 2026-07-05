import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { EXAM_RESUME_KEY } from './constants.js';
import ChildGate from './ChildGate.jsx';
import SubjectGridView from './SubjectGridView.jsx';
import SubjectHomeView from './SubjectHomeView.jsx';
import RoadmapView from './RoadmapView.jsx';
import PracticeView from './PracticeView.jsx';
import ErrorBookView from './ErrorBookView.jsx';
import ExamListView from './ExamListView.jsx';

// Tab HỌC TẬP (route /hoc-tap/*, mood Trẻ em) — subject-first theo spec 007:
// lưới môn → trang môn → Lộ trình / Luyện theo bài / Luyện theo đề (+HSG/Chuyển cấp/Thi thử) / Sổ lỗi.

export default function HocTapPage() {
  const navigate = useNavigate();
  const location = useLocation();

  // Đề đang làm dở (snapshot của ExamRunner) → đưa thẳng về màn đề của môn đó để tiếp tục.
  useEffect(() => {
    let snap = null;
    try {
      snap = JSON.parse(sessionStorage.getItem(EXAM_RESUME_KEY) || 'null');
    } catch {
      snap = null;
    }
    if (!snap?.examData?.paper || !snap.subjectKey) return;
    const target = `/hoc-tap/mon/${snap.subjectKey}/de${snap.listQuery || ''}`;
    if (!location.pathname.startsWith(`/hoc-tap/mon/${snap.subjectKey}/de`)) {
      navigate(target, { replace: true });
    }
    // Chỉ chạy khi mở tab Học tập.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ChildGate>
      <Routes>
        <Route index element={<SubjectGridView />} />
        <Route path="mon/:key" element={<SubjectHomeView />} />
        <Route path="mon/:key/lo-trinh" element={<RoadmapView />} />
        <Route path="mon/:key/luyen-bai" element={<PracticeView />} />
        <Route path="mon/:key/so-loi" element={<ErrorBookView />} />
        <Route path="mon/:key/de" element={<ExamListView />} />
        <Route path="*" element={<Navigate to="/hoc-tap" replace />} />
      </Routes>
    </ChildGate>
  );
}
