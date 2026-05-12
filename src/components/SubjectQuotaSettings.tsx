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
    <div className="flex-col gap-6 max-w-xl">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2>月間コマ数設定</h2>
          <p className="text-secondary mt-1">各教科で月に必要な時間数（コマ数）を設定します</p>
        </div>
      </div>

      <div className="glass-panel mb-8">
        <div className="flex flex-col gap-4">
          {SUBJECTS.map((subj) => (
            <div key={subj} className="flex items-center justify-between p-3 border border-light rounded-md bg-white">
              <span className="font-bold text-lg w-20">{subj}</span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  value={localQuotas[subj]}
                  onChange={(e) => handleQuotaChange(subj, e.target.value)}
                  className="form-input !w-24 text-right"
                />
                <span className="text-secondary">コマ</span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex justify-end">
          <button className="btn btn-primary" onClick={handleSave}>
            設定を保存
          </button>
        </div>
      </div>
    </div>
  );
};

export default SubjectQuotaSettings;
