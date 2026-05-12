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
    <div className="flex-col gap-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2>先生設定</h2>
          <p className="text-secondary mt-1">講師の情報と休日の条件を設定します</p>
        </div>
      </div>

      <div className="glass-panel mb-8">
        <h3 className="mb-4">{editingId ? '先生の編集' : '新規登録'}</h3>
        <div className="flex gap-4 items-end flex-wrap">
          <div className="form-group mb-0 flex-1 min-w-[200px]">
            <label className="form-label">名前</label>
            <input 
              className="form-input" 
              value={name} 
              onChange={e => setName(e.target.value)} 
              placeholder="山田 太郎"
            />
          </div>
          <div className="form-group mb-0 flex-1 min-w-[150px]">
            <label className="form-label">月間休日数</label>
            <input 
              type="number" 
              className="form-input" 
              value={totalDaysOff} 
              onChange={e => setTotalDaysOff(Number(e.target.value))} 
              min={0} max={31}
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="form-label">担当科目</label>
          <div className="flex gap-2 flex-wrap">
            {SUBJECTS.map(subj => (
              <label key={subj} className="flex items-center gap-2 cursor-pointer p-2 border border-light rounded-md hover:bg-tertiary">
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

        <div className="mt-4">
          <label className="form-label">定休日</label>
          <div className="flex gap-2 flex-wrap">
            {DAYS.map((day, i) => (
              <label key={i} className="flex items-center gap-2 cursor-pointer p-2 border border-light rounded-md hover:bg-tertiary">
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

        <div className="mt-4">
          <label className="form-label">希望休</label>
          <div className="flex gap-2 mb-2">
            <input 
              type="date" 
              className="form-input !w-auto" 
              value={newPrefDate}
              onChange={e => setNewPrefDate(e.target.value)}
            />
            <button 
              className="btn btn-secondary"
              onClick={() => {
                if (newPrefDate && !preferredDaysOff.includes(newPrefDate)) {
                  setPreferredDaysOff([...preferredDaysOff, newPrefDate]);
                  setNewPrefDate('');
                }
              }}
            >追加</button>
          </div>
          <div className="flex gap-2 flex-wrap">
            {preferredDaysOff.map(date => (
              <span key={date} className="badge badge-purple flex items-center gap-1">
                {date}
                <button 
                  className="text-danger hover:text-red-700" 
                  onClick={() => setPreferredDaysOff(preferredDaysOff.filter(d => d !== date))}
                >
                  <Trash2 size={12} />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6 flex gap-2">
          <button className="btn btn-primary" onClick={handleSave}>
            {editingId ? '更新する' : '追加する'}
          </button>
          {editingId && (
            <button className="btn btn-secondary" onClick={resetForm}>
              キャンセル
            </button>
          )}
        </div>
      </div>

      <div className="table-container">
        <table className="premium-table">
          <thead>
            <tr>
              <th>名前</th>
              <th>担当科目</th>
              <th>定休日</th>
              <th>希望休</th>
              <th>月間休日数</th>
              <th className="text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {teachers.map(teacher => (
              <tr key={teacher.id}>
                <td className="font-medium">{teacher.name}</td>
                <td>
                  <div className="flex gap-1 flex-wrap">
                    {teacher.subjects.map(s => <span key={s} className="badge badge-blue">{s}</span>)}
                  </div>
                </td>
                <td>
                  <div className="flex gap-1 flex-wrap">
                    {teacher.regularDaysOff.map(d => <span key={d} className="badge badge-orange">{DAYS[d]}</span>)}
                  </div>
                </td>
                <td>
                  <div className="flex gap-1 flex-wrap">
                    {teacher.preferredDaysOff?.map(d => <span key={d} className="badge badge-purple">{d}</span>)}
                  </div>
                </td>
                <td>{teacher.totalDaysOff}日</td>
                <td className="text-right">
                  <button className="btn btn-secondary mr-2 !p-2" onClick={() => handleEdit(teacher)}>
                    <Edit2 size={16} />
                  </button>
                  <button className="btn btn-danger !p-2" onClick={() => deleteTeacher(teacher.id)}>
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
            {teachers.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-8 text-secondary">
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
