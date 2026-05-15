export type Subject = '算数' | '英語' | '国語' | '社会' | '理科';

export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0: Sun, 1: Mon, ..., 6: Sat

export interface Teacher {
  id: string;
  name: string;
  subjects: Subject[];      // 担当可能科目
  regularDaysOff: DayOfWeek[]; // 定休日
  totalDaysOff: number;     // 月の休日総日数
  preferredDaysOff: string[]; // 希望休（特定の日付, YYYY-MM-DD形式）
}

export interface Slot {
  id: string;
  name: string; // 例: "1コマ目 (17:00-18:30)"
}

export interface WeeklyScheduleEntry {
  id: string;
  dayOfWeek: DayOfWeek;
  slotId: string;
  subject: Subject;
  mainTeacherId: string; // 基本担当
}

export interface ShiftEntry {
  id: string;
  date: string; // YYYY-MM-DD
  slotId: string;
  subject: Subject;
  teacherId: string | null; // null の場合は未定（担当不在）
  isSubstitute: boolean; // 基本担当から変更されたかどうか
}

export interface AppState {
  teachers: Teacher[];
  slots: Slot[];
  weeklySchedule: WeeklyScheduleEntry[];
  shifts: ShiftEntry[];
  subjectQuotas: Record<Subject, number>; // 科目ごとの月間必要コマ数
  
  // Actions
  addTeacher: (teacher: Teacher) => void;
  updateTeacher: (id: string, teacher: Partial<Teacher>) => void;
  deleteTeacher: (id: string) => void;
  
  updateWeeklySchedule: (entries: WeeklyScheduleEntry[]) => void;
  updateSubjectQuotas: (quotas: Record<Subject, number>) => void;
  setShifts: (shifts: ShiftEntry[]) => void;
  mergeShifts: (year: number, month: number, shifts: ShiftEntry[]) => void;
  updateShift: (id: string, shift: Partial<ShiftEntry>) => void;
}
