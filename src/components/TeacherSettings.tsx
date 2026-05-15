import { useState } from 'react';
import { useStore } from '../store/useStore';
import type { Teacher, Subject, DayOfWeek } from '../types';
import { Trash2, Edit2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const SUBJECTS: Subject[] = ['算数', '英語', '国語', '社会', '理科'];
const DAYS = ['日', '月', '火', '水', '木', '金', '土'];

const TeacherSettings: React.FC = () => {
  const { teachers, addTeacher, updateTeacher, deleteTeacher } = useStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // フォームステート
  const [name, setName] = useState('');
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [regularDaysOff, setRegularDaysOff] = useState<DayOfWeek[]>([]);
  const [totalDaysOff, setTotalDaysOff] = useState(8);
  const [preferredDaysOff, setPreferredDaysOff] = useState<string[]>([]);
  const [newPrefDate, setNewPrefDate] = useState('');

  const resetForm = () => {
    setName('');
    setSubjects([]);
    setRegularDaysOff([]);
    setTotalDaysOff(8);
    setPreferredDaysOff([]);
    setEditingId(null);
  };

  const handleEdit = (teacher: Teacher) => {
    setEditingId(teacher.id);
    setName(teacher.name);
    setSubjects(teacher.subjects);
    setRegularDaysOff(teacher.regularDaysOff);
    setTotalDaysOff(teacher.totalDaysOff);
    setPreferredDaysOff(teacher.preferredDaysOff || []);
  };

  const handleSave = () => {
    if (!name.trim() || subjects.length === 0) return;
    
    if (editingId) {
      updateTeacher(editingId, { name, subjects, regularDaysOff, totalDaysOff, preferredDaysOff });
    } else {
      addTeacher({
        id: uuidv4(),
        name,
        subjects,
        regularDaysOff,
        totalDaysOff,
        preferredDaysOff
      });
    }
    resetForm();
  };

  return (
    <div className="u-flex-col u-gap-6">
      <div className="u-flex u-justify-between u-items-center u-mb-6">
        <div>
          <h2>先生設定</h2>
          <p className="u-mt-2" style={{ color: 'var(--text-secondary)' }}>講師の情報と休日の条件を設定します</p>
        </div>
      </div>

      <div className="c-glass-panel u-mb-8">
        <h3 className="u-mb-4">{editingId ? '先生の編集' : '新規登録'}</h3>
        <div className="u-flex u-gap-4 u-items-center" style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="c-form-group u-mb-0" style={{ flex: 1, minWidth: '200px' }}>
            <label className="c-form-label">名前</label>
            <input 
              className="c-form-input" 
              value={name} 
              onChange={e => setName(e.target.value)} 
              placeholder="山田 太郎"
            />
          </div>
          <div className="c-form-group u-mb-0" style={{ flex: 1, minWidth: '150px' }}>
            <label className="c-form-label">月間休日数</label>
            <input 
              type="number" 
              className="c-form-input" 
              value={totalDaysOff} 
              onChange={e => setTotalDaysOff(Number(e.target.value))} 
              min={0} max={31}
            />
          </div>
        </div>

        <div className="u-mt-4">
          <label className="c-form-label">担当科目</label>
          <div className="u-flex u-gap-2" style={{ flexWrap: 'wrap' }}>
            {SUBJECTS.map(subj => (
              <label key={subj} className="u-flex u-items-center u-gap-2" style={{ cursor: 'pointer', padding: '0.5rem', border: '1px solid var(--border-light)', borderRadius: '0.375rem' }}>
                <input 
                  type="checkbox" 
                  checked={subjects.includes(subj)}
                  onChange={(e) => {
                    if (e.target.checked) setSubjects([...subjects, subj]);
                    else setSubjects(subjects.filter(s => s !== subj));
                  }}
                />
                {subj}
              </label>
            ))}
          </div>
        </div>

        <div className="u-mt-4">
          <label className="c-form-label">定休日</label>
          <div className="u-flex u-gap-2" style={{ flexWrap: 'wrap' }}>
            {DAYS.map((day, i) => (
              <label key={i} className="u-flex u-items-center u-gap-2" style={{ cursor: 'pointer', padding: '0.5rem', border: '1px solid var(--border-light)', borderRadius: '0.375rem' }}>
                <input 
                  type="checkbox" 
                  checked={regularDaysOff.includes(i as DayOfWeek)}
                  onChange={(e) => {
                    if (e.target.checked) setRegularDaysOff([...regularDaysOff, i as DayOfWeek]);
                    else setRegularDaysOff(regularDaysOff.filter(d => d !== i));
                  }}
                />
                {day}
              </label>
            ))}
          </div>
        </div>

        <div className="u-mt-4">
          <label className="c-form-label">希望休</label>
          <div className="u-flex u-gap-2 u-mb-2">
            <input 
              type="date" 
              className="c-form-input" 
              style={{ width: 'auto' }}
              value={newPrefDate}
              onChange={e => setNewPrefDate(e.target.value)}
            />
            <button 
              className="c-btn c-btn--secondary"
              onClick={() => {
                if (newPrefDate && !preferredDaysOff.includes(newPrefDate)) {
                  setPreferredDaysOff([...preferredDaysOff, newPrefDate]);
                  setNewPrefDate('');
                }
              }}
            >追加</button>
          </div>
          <div className="u-flex u-gap-2" style={{ flexWrap: 'wrap' }}>
            {preferredDaysOff.map(date => (
              <span key={date} className="c-badge c-badge--purple u-flex u-items-center u-gap-2">
                {date}
                <button 
                  className="u-text-center" 
                  style={{ color: 'var(--danger)', cursor: 'pointer', border: 'none', background: 'none' }}
                  onClick={() => setPreferredDaysOff(preferredDaysOff.filter(d => d !== date))}
                >
                  <Trash2 size={12} />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="u-mt-6 u-flex u-gap-2">
          <button className="c-btn c-btn--primary" onClick={handleSave}>
            {editingId ? '更新する' : '追加する'}
          </button>
          {editingId && (
            <button className="c-btn c-btn--secondary" onClick={resetForm}>
              キャンセル
            </button>
          )}
        </div>
      </div>

      <div className="c-table-container">
        <table className="c-table">
          <thead>
            <tr>
              <th>名前</th>
              <th>担当科目</th>
              <th>定休日</th>
              <th>希望休</th>
              <th>月間休日数</th>
              <th className="u-text-center">操作</th>
            </tr>
          </thead>
          <tbody>
            {teachers.map(teacher => (
              <tr key={teacher.id}>
                <td className="u-font-bold">{teacher.name}</td>
                <td>
                  <div className="u-flex u-gap-2" style={{ flexWrap: 'wrap' }}>
                    {teacher.subjects.map(s => <span key={s} className="c-badge c-badge--blue">{s}</span>)}
                  </div>
                </td>
                <td>
                  <div className="u-flex u-gap-2" style={{ flexWrap: 'wrap' }}>
                    {teacher.regularDaysOff.map(d => <span key={d} className="c-badge c-badge--orange">{DAYS[d]}</span>)}
                  </div>
                </td>
                <td>
                  <div className="u-flex u-gap-2" style={{ flexWrap: 'wrap' }}>
                    {teacher.preferredDaysOff?.map(d => <span key={d} className="c-badge c-badge--purple">{d}</span>)}
                  </div>
                </td>
                <td>{teacher.totalDaysOff}日</td>
                <td className="u-text-center">
                  <button className="c-btn c-btn--secondary u-mb-2" style={{ padding: '0.5rem', marginRight: '0.5rem' }} onClick={() => handleEdit(teacher)}>
                    <Edit2 size={16} />
                  </button>
                  <button className="c-btn c-btn--danger u-mb-2" style={{ padding: '0.5rem' }} onClick={() => deleteTeacher(teacher.id)}>
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
            {teachers.length === 0 && (
              <tr>
                <td colSpan={6} className="u-text-center" style={{ padding: '2rem', color: 'var(--text-secondary)' }}>
                  登録されている先生がいません
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TeacherSettings;
