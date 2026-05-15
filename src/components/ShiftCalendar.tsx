import { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { format, getDaysInMonth, startOfMonth, getDay } from 'date-fns';
import { Download, Check, X } from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const DAYS = ['日', '月', '火', '水', '木', '金', '土'];

const ShiftCalendar: React.FC = () => {
  const { shifts, teachers, slots, updateShift } = useStore();
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);

  const [editingShiftId, setEditingShiftId] = useState<string | null>(null);
  const [editTeacherId, setEditTeacherId] = useState<string>('');

  const daysInMonth = getDaysInMonth(new Date(currentYear, currentMonth - 1));
  const startDay = getDay(startOfMonth(new Date(currentYear, currentMonth - 1)));

  // 当月のシフトのみフィルタリング
  const currentMonthShifts = useMemo(() => {
    return shifts.filter(s => {
      const d = new Date(s.date);
      return d.getFullYear() === currentYear && d.getMonth() + 1 === currentMonth;
    });
  }, [shifts, currentYear, currentMonth]);

  const handleEditClick = (shiftId: string, currentTeacherId: string | null) => {
    setEditingShiftId(shiftId);
    setEditTeacherId(currentTeacherId || '');
  };

  const handleSaveEdit = (shiftId: string) => {
    updateShift(shiftId, { teacherId: editTeacherId || null, isSubstitute: true });
    setEditingShiftId(null);
  };

  // Excel出力
  const exportToExcel = () => {
    if (currentMonthShifts.length === 0) {
      alert('出力するシフトデータがありません。');
      return;
    }
    
    const data = [];
    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = format(new Date(currentYear, currentMonth - 1, i), 'yyyy-MM-dd');
      const dayShifts = currentMonthShifts.filter(s => s.date === dateStr);
      
      const row: any = { '日付': `${i}日 (${DAYS[getDay(new Date(currentYear, currentMonth - 1, i))]})` };
      
      slots.forEach(slot => {
        const shift = dayShifts.find(s => s.slotId === slot.id);
        if (shift) {
          const teacher = teachers.find(t => t.id === shift.teacherId);
          row[slot.name] = teacher ? `${teacher.name} (${shift.subject})` : `未定 (${shift.subject})`;
        } else {
          row[slot.name] = '-';
        }
      });
      data.push(row);
    }

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Shifts");
    XLSX.writeFile(wb, `シフト表_${currentYear}年${currentMonth}月.xlsx`);
  };

  // PDF出力
  const exportToPDF = () => {
    if (currentMonthShifts.length === 0) {
      alert('出力するシフトデータがありません。');
      return;
    }

    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(16);
    // Note: jsPDF default doesn't support Japanese fonts out of the box without adding a custom font.
    // We will assume a basic setup here. In a real app, a font file like NotoSansJP needs to be loaded.
    doc.text(`Shift Table: ${currentYear}/${currentMonth}`, 14, 15);

    const head = [['Date', ...slots.map(s => s.name)]];
    const body = [];

    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = format(new Date(currentYear, currentMonth - 1, i), 'yyyy-MM-dd');
      const dayShifts = currentMonthShifts.filter(s => s.date === dateStr);
      
      const row = [`${i} (${DAYS[getDay(new Date(currentYear, currentMonth - 1, i))]})`];
      
      slots.forEach(slot => {
        const shift = dayShifts.find(s => s.slotId === slot.id);
        if (shift) {
          const teacher = teachers.find(t => t.id === shift.teacherId);
          row.push(teacher ? `${teacher.name} (${shift.subject})` : `TBD (${shift.subject})`);
        } else {
          row.push('-');
        }
      });
      body.push(row);
    }

    autoTable(doc, {
      head: head,
      body: body,
      startY: 25,
      styles: { fontSize: 8 }
    });

    doc.save(`Shift_${currentYear}_${currentMonth}.pdf`);
  };

  return (
    <div className="u-flex-col u-gap-6">
      <div className="u-flex u-justify-between u-items-center u-mb-6 md:u-flex-col md:u-items-start">
        <div>
          <h2>シフトカレンダー</h2>
          <div className="u-flex u-items-center u-gap-4 u-mt-4">
            <button className="c-btn c-btn--secondary !py-1" onClick={() => {
              if (currentMonth === 1) { setCurrentMonth(12); setCurrentYear(y => y - 1); }
              else setCurrentMonth(m => m - 1);
            }}>
              &lt; 前月
            </button>
            <span className="u-text-lg u-font-bold">{currentYear}年 {currentMonth}月</span>
            <button className="c-btn c-btn--secondary !py-1" onClick={() => {
              if (currentMonth === 12) { setCurrentMonth(1); setCurrentYear(y => y + 1); }
              else setCurrentMonth(m => m + 1);
            }}>
              次月 &gt;
            </button>
          </div>
        </div>
        
        <div className="u-flex u-gap-2 u-mt-4">
          <button className="c-btn c-btn--secondary" onClick={exportToExcel}>
            <Download size={16} /> Excel出力
          </button>
          <button className="c-btn c-btn--primary" onClick={exportToPDF}>
            <Download size={16} /> PDF出力
          </button>
        </div>
      </div>

      <div className="p-calendar__scroll">
        <div className="p-calendar__grid">
        {DAYS.map(d => (
          <div key={d} className="p-calendar__header">{d}</div>
        ))}
        
        {Array.from({ length: startDay }).map((_, i) => (
          <div key={`empty-${i}`} className="p-calendar__cell u-bg-gray-50 opacity-50"></div>
        ))}

        {Array.from({ length: daysInMonth }).map((_, i) => {
          const date = i + 1;
          const dateStr = format(new Date(currentYear, currentMonth - 1, date), 'yyyy-MM-dd');
          const dayShifts = currentMonthShifts
            .filter(s => s.date === dateStr)
            .sort((a, b) => {
              const indexA = slots.findIndex(slot => slot.id === a.slotId);
              const indexB = slots.findIndex(slot => slot.id === b.slotId);
              return indexA - indexB;
            });
          
          // この日が希望休の先生を探す
          const teachersOff = teachers.filter(t => t.preferredDaysOff && t.preferredDaysOff.includes(dateStr));

          return (
            <div key={date} className="p-calendar__cell u-flex-col relative group">
              <div className="u-flex u-justify-between items-start u-mb-2">
                <div className="p-calendar__date">{date}</div>
                {teachersOff.length > 0 && (
                  <div className="text-[10px] text-purple-600 bg-purple-50 px-1 rounded truncate max-w-[80px]" title={`希望休: ${teachersOff.map(t => t.name).join(', ')}`}>
                    休: {teachersOff.map(t => t.name.split(' ')[0]).join(', ')}
                  </div>
                )}
              </div>
              
              <div className="flex flex-col gap-1 flex-1">
                {dayShifts.map(shift => {
                  const teacher = teachers.find(t => t.id === shift.teacherId);
                  const isEditing = editingShiftId === shift.id;
                  
                  let shiftClass = "p-calendar__shift ";
                  if (!teacher) shiftClass += "p-calendar__shift--unassigned";
                  else if (shift.isSubstitute) shiftClass += "p-calendar__shift--substitute";

                  return (
                    <div key={shift.id} className={shiftClass} onClick={() => !isEditing && handleEditClick(shift.id, shift.teacherId)}>
                      {isEditing ? (
                        <div className="u-flex items-center u-gap-2 u-w-full" onClick={e => e.stopPropagation()}>
                          <select 
                            className="c-form-select !py-0 !px-1 !text-xs u-w-full"
                            value={editTeacherId}
                            onChange={e => setEditTeacherId(e.target.value)}
                            autoFocus
                          >
                            <option value="">未定</option>
                            {teachers.filter(t => t.subjects.includes(shift.subject)).map(t => (
                              <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                          </select>
                          <button onClick={() => handleSaveEdit(shift.id)} className="text-success"><Check size={14}/></button>
                          <button onClick={() => setEditingShiftId(null)} className="text-danger"><X size={14}/></button>
                        </div>
                      ) : (
                        <>
                          <div className="font-medium truncate">
                            {slots.find(s => s.id === shift.slotId)?.name.split(' ')[0]}: {teacher ? teacher.name : '未定'}
                          </div>
                          <div className="text-[10px] text-gray-500">{shift.subject}</div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
        </div>
      </div>
      
      <div className="u-mt-4 u-flex u-gap-4 u-text-sm text-secondary">
        <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-blue-500 inline-block"></span> 基本担当</div>
        <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-yellow-500 inline-block"></span> 代替担当</div>
        <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-red-500 inline-block"></span> 担当未定</div>
      </div>
    </div>
  );
};

export default ShiftCalendar;
