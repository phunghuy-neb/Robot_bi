import { useState, useEffect } from 'react';
import { getMistakes } from '../../services/api.js';
import SectionState from '../SectionState.jsx';
import QuestionRunner from './QuestionRunner.jsx';

// Sổ lỗi (spec 007 US5): câu trẻ hay sai → ôn lại riêng, nhóm theo chủ đề.
export default function ErrorBook({ subject, subjectLabel, onExit }) {
  const [state, setState] = useState('loading');
  const [mistakes, setMistakes] = useState([]);
  const [practicing, setPracticing] = useState(false);

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  async function load() {
    setState('loading');
    const d = await getMistakes(subject);
    if (!d) { setState('error'); return; }
    setMistakes(d.mistakes || []);
    setState((d.mistakes || []).length ? 'data' : 'empty');
  }

  if (practicing) {
    return (
      <QuestionRunner
        subject={subject}
        subjectLabel={subjectLabel}
        providedQuestions={mistakes}
        onExit={() => { setPracticing(false); load(); }}
      />
    );
  }

  const groups = {};
  mistakes.forEach(m => { (groups[m.topic || 'Khác'] = groups[m.topic || 'Khác'] || []).push(m); });

  return (
    <div>
      <div className="page-header">
        <button className="btn-back" onClick={onExit}>← {subjectLabel || 'Môn'}</button>
        <div className="page-title">📕 Câu hay sai</div>
      </div>
      <div className="page-body learn-browse">
        {state === 'loading' && <SectionState state="loading" loadingText="Đang tải sổ lỗi..." />}
        {state === 'error' && <SectionState state="error" errorText="Không tải được sổ lỗi." onRetry={load} />}
        {state === 'empty' && <SectionState state="empty" emptyText="Chưa có câu sai nào — giỏi quá! 🎉 Luyện một bài để Bi ghi lại nhé." emptyIcon="🌟" />}
        {state === 'data' && (
          <div className="learn-detail-layout" style={{ display: 'block', maxWidth: 800 }}>
            <button className="btn-action primary" style={{ margin: '0 auto 20px', minWidth: 200, justifyContent: 'center' }} onClick={() => setPracticing(true)}>
              🔁 Luyện lại {mistakes.length} câu
            </button>
            <div style={{ display: 'grid', gap: 16 }}>
              {Object.entries(groups).map(([topic, items]) => (
                <div key={topic} className="card" style={{ padding: 20, borderRadius: 'var(--radius-md)', border: '2px solid var(--border)', boxShadow: 'var(--clay-shadow)' }}>
                  <div className="card-header" style={{ marginBottom: 12 }}><span className="card-title" style={{ fontSize: 16, fontWeight: 800 }}>{topic} <span className="muted" style={{ fontWeight: 600, fontSize: 14 }}>({items.length} câu)</span></span></div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {items.map(m => (
                      <div key={m.question_id} style={{ padding: '12px 14px', borderRadius: 12, background: 'var(--bg)', border: '1px solid var(--border)', fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>
                        {m.emoji ? `${m.emoji} ` : ''}{m.question}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
