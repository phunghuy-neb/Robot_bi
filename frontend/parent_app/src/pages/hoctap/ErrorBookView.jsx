import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import StateBox from '../../ui/StateBox.jsx';
import { activeChildId } from '../../app/activeChild.js';
import { getMistakes } from '../../services/api.js';
import { SubHeader, kidBtnCls, useSubject } from './shared.jsx';
import { QuestionRunner } from './PracticeView.jsx';

// Sổ lỗi (spec 007 US5): câu bé hay sai, nhóm theo chủ đề + luyện lại riêng.

export default function ErrorBookView() {
  const { key } = useParams();
  const navigate = useNavigate();
  const { subject } = useSubject(key);

  const [state, setState] = useState('loading');
  const [mistakes, setMistakes] = useState([]);
  const [practicing, setPracticing] = useState(false);

  const load = useCallback(async () => {
    setState('loading');
    const d = await getMistakes(key, activeChildId());
    if (!d) {
      setState('error');
      return;
    }
    setMistakes(d.mistakes || []);
    setState((d.mistakes || []).length ? 'data' : 'empty');
  }, [key]);

  useEffect(() => {
    load();
  }, [load]);

  if (practicing) {
    return (
      <QuestionRunner
        subject={key}
        title={`📕 Luyện lại câu sai · ${subject?.label || key}`}
        providedQuestions={mistakes}
        onExit={() => {
          setPracticing(false);
          load();
        }}
      />
    );
  }

  const groups = {};
  mistakes.forEach((m) => {
    const t = m.topic || 'Khác';
    (groups[t] = groups[t] || []).push(m);
  });

  return (
    <div>
      <SubHeader
        onBack={() => navigate(`/hoc-tap/mon/${key}`)}
        backLabel={subject?.label || 'Môn'}
        title="📕 Câu hay sai"
      />
      <div className="mx-auto flex max-w-xl flex-col gap-4">
        {state === 'loading' && <StateBox state="loading" loadingText="Đang tải sổ lỗi…" />}
        {state === 'error' && (
          <StateBox state="error" errorText="Không tải được sổ lỗi." onRetry={load} />
        )}
        {state === 'empty' && (
          <StateBox state="empty" emptyText="Chưa có câu sai nào — giỏi quá!" emptyIcon="🎉" />
        )}
        {state === 'data' && (
          <>
            <button type="button" onClick={() => setPracticing(true)} className={kidBtnCls}>
              🔁 Luyện lại {mistakes.length} câu
            </button>
            {Object.entries(groups).map(([topic, items]) => (
              <section key={topic} className="rounded-3xl bg-surface p-4 shadow-c-sm">
                <h3 className="mb-2 font-display text-base font-bold">
                  {topic} <span className="tabular font-normal text-muted">({items.length})</span>
                </h3>
                <ul className="flex flex-col">
                  {items.map((m) => (
                    <li
                      key={m.question_id}
                      className="border-b border-line py-2 text-sm last:border-0"
                    >
                      {m.emoji ? `${m.emoji} ` : ''}
                      {m.question}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
