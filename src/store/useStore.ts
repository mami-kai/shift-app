import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppState } from '../types';
import { v4 as uuidv4 } from 'uuid';

export const useStore = create<AppState>()(
  persist(
    (set) => ({
  teachers: [
    { id: 't1', name: '佐藤 太郎', subjects: ['算数', '理科'], regularDaysOff: [0, 6], totalDaysOff: 8, preferredDaysOff: [] },
    { id: 't2', name: '鈴木 花子', subjects: ['英語', '国語'], regularDaysOff: [0, 1], totalDaysOff: 8, preferredDaysOff: [] },
    { id: 't3', name: '高橋 次郎', subjects: ['算数', '英語'], regularDaysOff: [0], totalDaysOff: 6, preferredDaysOff: [] },
    { id: 't4', name: '田中 三郎', subjects: ['社会', '国語'], regularDaysOff: [0, 2], totalDaysOff: 8, preferredDaysOff: [] },
    { id: 't5', name: '伊藤 四郎', subjects: ['理科', '算数'], regularDaysOff: [0], totalDaysOff: 8, preferredDaysOff: [] },
  ],
  slots: [
    { id: 's1', name: '1コマ (17:00-18:30)' },
    { id: 's2', name: '2コマ (18:40-20:10)' },
    { id: 's3', name: '3コマ (20:20-21:50)' },
  ],
  weeklySchedule: [
    // 月曜日の予定例
    { id: uuidv4(), dayOfWeek: 1, slotId: 's1', subject: '算数', mainTeacherId: 't1' },
    { id: uuidv4(), dayOfWeek: 1, slotId: 's2', subject: '英語', mainTeacherId: 't2' },
  ],
  shifts: [],
  subjectQuotas: {
    '算数': 10,
    '英語': 10,
    '国語': 10,
    '社会': 10,
    '理科': 10
  },

  addTeacher: (teacher) => set((state) => ({ teachers: [...state.teachers, teacher] })),
  updateTeacher: (id, updatedTeacher) => set((state) => ({
    teachers: state.teachers.map((t) => (t.id === id ? { ...t, ...updatedTeacher } : t)),
  })),
  deleteTeacher: (id) => set((state) => ({
    teachers: state.teachers.filter((t) => t.id !== id),
  })),

  updateWeeklySchedule: (entries) => set({ weeklySchedule: entries }),
  updateSubjectQuotas: (quotas) => set({ subjectQuotas: quotas }),
  setShifts: (shifts) => set({ shifts }),
  mergeShifts: (year, month, newShifts) => set((state) => {
    const filteredShifts = state.shifts.filter(s => {
      const d = new Date(s.date);
      return !(d.getFullYear() === year && d.getMonth() + 1 === month);
    });
    return { shifts: [...filteredShifts, ...newShifts] };
  }),
  updateShift: (id, updatedShift) => set((state) => ({
    shifts: state.shifts.map((s) => (s.id === id ? { ...s, ...updatedShift } : s)),
  })),
    }),
    {
      name: 'smartshift-storage',
    }
  )
);
