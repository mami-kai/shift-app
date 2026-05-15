import { useState } from 'react';
import { useStore } from '../store/useStore';
import type { Subject } from '../types';

const SUBJECTS: Subject[] = ['算数', '英語', '国語', '社会', '理科'];

const SubjectQuotaSettings: React.FC = () => {
  const { subjectQuotas, updateSubjectQuotas } = useStore();
  const [localQuotas, setLocalQuotas] = useState(subjectQuotas);

  const handleSave = () => {
    updateSubjectQuotas(localQuotas);
    alert('月間の必要コマ数を保存しました');
  };

  const handleQuotaChange = (subj: Subject, value: string) => {
    const num = parseInt(value, 10);
    setLocalQuotas({
      ...localQuotas,
      [subj]: isNaN(num) ? 0 : num
    });
  };

  return (
    <div className="u-flex-col u-gap-6" style={{ maxWidth: '36rem' }}>
      <div className="u-flex u-justify-between u-items-center u-mb-6 md:u-flex-col md:u-items-start">
        <div>
          <h2>月間コマ数設定</h2>
          <p className="u-mt-2" style={{ color: 'var(--text-secondary)' }}>各教科で月に必要な時間数（コマ数）を設定します</p>
        </div>
      </div>

      <div className="c-glass-panel u-mb-8">
        <div className="u-flex-col u-gap-4">
          {SUBJECTS.map((subj) => (
            <div key={subj} className="u-flex u-items-center u-justify-between" style={{ padding: '0.75rem', border: '1px solid var(--border-light)', borderRadius: '0.375rem', backgroundColor: 'var(--bg-secondary)' }}>
              <span className="u-font-bold u-text-lg" style={{ width: '5rem' }}>{subj}</span>
              <div className="u-flex u-items-center u-gap-2">
                <input
                  type="number"
                  min="0"
                  value={localQuotas[subj]}
                  onChange={(e) => handleQuotaChange(subj, e.target.value)}
                  className="c-form-input"
                  style={{ width: '6rem', textAlign: 'right' }}
                />
                <span style={{ color: 'var(--text-secondary)' }}>コマ</span>
              </div>
            </div>
          ))}
        </div>

        <div className="u-mt-8 u-flex" style={{ justifyContent: 'flex-end' }}>
          <button className="c-btn c-btn--primary" onClick={handleSave}>
            設定を保存
          </button>
        </div>
      </div>
    </div>
  );
};

export default SubjectQuotaSettings;
