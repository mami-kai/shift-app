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
    <div className="flex-col gap-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2>基本時間割設定</h2>
          <p className="text-secondary mt-1">1週間の基本的な時間割と担当の先生を固定で設定します</p>
        </div>
        <button className="btn btn-primary" onClick={handleSave}>
          設定を保存
        </button>
      </div>

      <div className="table-container">
        <table className="premium-table">
          <thead>
            <tr>
              <th className="w-24">曜日</th>
              {slots.map(slot => (
                <th key={slot.id} className="min-w-[200px]">{slot.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DAYS.map((dayName, dayIndex) => {
              const day = dayIndex as DayOfWeek;
              return (
                <tr key={day}>
                  <td className="font-bold text-center bg-tertiary border-r border-light">{dayName}</td>
                  {slots.map(slot => {
                    const entries = localSchedule.filter(e => e.dayOfWeek === day && e.slotId === slot.id);
                    return (
                      <td key={slot.id} className="align-top border-r border-light">
                        <div className="flex flex-col gap-2">
                          {entries.map(entry => (
                            <div key={entry.id} className="p-3 border border-light rounded-md bg-white shadow-sm flex flex-col gap-2 relative group">
                              <select 
                                className="form-select !py-1 !px-2 !text-sm"
                                value={entry.subject}
                                onChange={e => updateEntry(entry.id, { subject: e.target.value as Subject })}
                              >
                                {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                              </select>
                              <select 
                                className="form-select !py-1 !px-2 !text-sm"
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
                                className="absolute -top-2 -right-2 bg-danger text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                                onClick={() => removeEntry(entry.id)}
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          ))}
                          <button 
                            className="btn btn-secondary !py-1 !px-2 !text-xs w-full border-dashed flex justify-center text-secondary hover:text-primary"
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
