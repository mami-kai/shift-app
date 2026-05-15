import { useState } from 'react';
import { useStore } from '../store/useStore';
import type { Subject, DayOfWeek, WeeklyScheduleEntry } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { Trash2, Plus } from 'lucide-react';

const DAYS = ['日', '月', '火', '水', '木', '金', '土'];
const SUBJECTS: Subject[] = ['算数', '英語', '国語', '社会', '理科'];

const WeeklyScheduleSettings: React.FC = () => {
  const { slots, weeklySchedule, teachers, updateWeeklySchedule } = useStore();
  
  // Local state for easy editing before saving
  const [localSchedule, setLocalSchedule] = useState<WeeklyScheduleEntry[]>(weeklySchedule);

  const addEntry = (dayOfWeek: DayOfWeek, slotId: string) => {
    const newEntry: WeeklyScheduleEntry = {
      id: uuidv4(),
      dayOfWeek,
      slotId,
      subject: '算数',
      mainTeacherId: teachers.length > 0 ? teachers[0].id : ''
    };
    setLocalSchedule([...localSchedule, newEntry]);
  };

  const updateEntry = (id: string, updates: Partial<WeeklyScheduleEntry>) => {
    setLocalSchedule(localSchedule.map(entry => entry.id === id ? { ...entry, ...updates } : entry));
  };

  const removeEntry = (id: string) => {
    setLocalSchedule(localSchedule.filter(entry => entry.id !== id));
  };

  const handleSave = () => {
    updateWeeklySchedule(localSchedule);
    alert('週間時間割を保存しました');
  };

  return (
    <div className="u-flex-col u-gap-6">
      <div className="u-flex u-justify-between u-items-center u-mb-6 md:u-flex-col md:u-items-start md:u-gap-4">
        <div>
          <h2>基本時間割設定</h2>
          <p className="u-mt-2" style={{ color: 'var(--text-secondary)' }}>1週間の基本的な時間割と担当の先生を固定で設定します</p>
        </div>
        <button className="c-btn c-btn--primary" onClick={handleSave}>
          設定を保存
        </button>
      </div>

      <div className="c-table-container">
        <table className="c-table">
          <thead>
            <tr>
              <th style={{ width: '6rem' }}>曜日</th>
              {slots.map(slot => (
                <th key={slot.id} style={{ minWidth: '200px' }}>{slot.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DAYS.map((dayName, dayIndex) => {
              const day = dayIndex as DayOfWeek;
              return (
                <tr key={day}>
                  <td className="u-font-bold u-text-center" style={{ backgroundColor: 'var(--bg-tertiary)', borderRight: '1px solid var(--border-light)' }}>{dayName}</td>
                  {slots.map(slot => {
                    const entries = localSchedule.filter(e => e.dayOfWeek === day && e.slotId === slot.id);
                    return (
                      <td key={slot.id} style={{ verticalAlign: 'top', borderRight: '1px solid var(--border-light)' }}>
                        <div className="u-flex-col u-gap-2">
                          {entries.map(entry => (
                            <div key={entry.id} className="u-flex-col u-gap-2" style={{ padding: '0.75rem', border: '1px solid var(--border-light)', borderRadius: '0.375rem', backgroundColor: 'var(--bg-secondary)', position: 'relative' }}>
                              <select 
                                className="c-form-select" style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}
                                value={entry.subject}
                                onChange={e => updateEntry(entry.id, { subject: e.target.value as Subject })}
                              >
                                {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                              </select>
                              <select 
                                className="c-form-select" style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}
                                value={entry.mainTeacherId}
                                onChange={e => updateEntry(entry.id, { mainTeacherId: e.target.value })}
                              >
                                <option value="">担当未定</option>
                                {teachers
                                  .filter(t => t.subjects.includes(entry.subject))
                                  .map(t => (
                                    <option key={t.id} value={t.id}>{t.name}</option>
                                  ))}
                              </select>
                              <button 
                                className="c-btn c-btn--danger"
                                style={{ position: 'absolute', top: '-0.5rem', right: '-0.5rem', padding: '0.25rem', borderRadius: '9999px' }}
                                onClick={() => removeEntry(entry.id)}
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          ))}
                          <button 
                            className="c-btn c-btn--secondary u-w-full u-justify-center"
                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', borderStyle: 'dashed' }}
                            onClick={() => addEntry(day, slot.id)}
                          >
                            <Plus size={14} /> 追加
                          </button>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default WeeklyScheduleSettings;
