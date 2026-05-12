import type { Teacher, WeeklyScheduleEntry, ShiftEntry, DayOfWeek, Subject, Slot } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { getDaysInMonth, format, getDay } from 'date-fns';

export function generateShifts(
  year: number,
  month: number,
  teachers: Teacher[],
  weeklySchedule: WeeklyScheduleEntry[],
  subjectQuotas: Record<Subject, number>,
  slots: Slot[]
): ShiftEntry[] {
  const shifts: ShiftEntry[] = [];
  const daysInMonth = getDaysInMonth(new Date(year, month - 1));
  // Determine actual days off for each teacher in this month
  const teacherDaysOffMap = new Map<string, Set<string>>(); // teacherId -> Set of YYYY-MM-DD

  teachers.forEach(teacher => {
    const daysOff = new Set<string>();

    // 1. Regular days off
    for (let i = 1; i <= daysInMonth; i++) {
      const currentDate = new Date(year, month - 1, i);
      const dateStr = format(currentDate, 'yyyy-MM-dd');
      const dayOfWeek = getDay(currentDate) as DayOfWeek;

      if (teacher.regularDaysOff.includes(dayOfWeek)) {
        daysOff.add(dateStr);
      }
    }

    // 2. Preferred days off (if any fall in this month)
    teacher.preferredDaysOff.forEach(prefDateStr => {
      const prefDate = new Date(prefDateStr);
      if (prefDate.getFullYear() === year && prefDate.getMonth() + 1 === month) {
        daysOff.add(prefDateStr);
      }
    });

    // 3. Random remaining days off to reach totalDaysOff
    const remainingDaysOff = teacher.totalDaysOff - daysOff.size;
    if (remainingDaysOff > 0) {
      const availableDates: string[] = [];
      for (let i = 1; i <= daysInMonth; i++) {
        const dateStr = format(new Date(year, month - 1, i), 'yyyy-MM-dd');
        if (!daysOff.has(dateStr)) {
          availableDates.push(dateStr);
        }
      }

      // Shuffle and pick remainingDaysOff
      for (let i = availableDates.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [availableDates[i], availableDates[j]] = [availableDates[j], availableDates[i]];
      }

      const randomDaysOff = availableDates.slice(0, remainingDaysOff);
      randomDaysOff.forEach(d => daysOff.add(d));
    }

    teacherDaysOffMap.set(teacher.id, daysOff);
  });

  // Expand schedule day by day
  for (let i = 1; i <= daysInMonth; i++) {
    const currentDate = new Date(year, month - 1, i);
    const dateStr = format(currentDate, 'yyyy-MM-dd');
    const dayOfWeek = getDay(currentDate) as DayOfWeek;

    // Find schedule for this day
    const todaysSchedule = weeklySchedule.filter(s => s.dayOfWeek === dayOfWeek);

    todaysSchedule.forEach(slotReq => {
      let assignedTeacherId: string | null = null;
      let isSubstitute = false;

      // Check main teacher
      if (slotReq.mainTeacherId) {
        const mainTeacherDaysOff = teacherDaysOffMap.get(slotReq.mainTeacherId);
        if (!mainTeacherDaysOff?.has(dateStr)) {
          assignedTeacherId = slotReq.mainTeacherId;
        }
      }

      // If main teacher is off or not set, find substitute
      if (!assignedTeacherId) {
        const availableSubstitutes = teachers.filter(t => 
          t.id !== slotReq.mainTeacherId &&
          t.subjects.includes(slotReq.subject) &&
          !teacherDaysOffMap.get(t.id)?.has(dateStr)
        );

        if (availableSubstitutes.length > 0) {
          // Pick a random available substitute (or could be based on least assigned shifts)
          const randomIndex = Math.floor(Math.random() * availableSubstitutes.length);
          assignedTeacherId = availableSubstitutes[randomIndex].id;
          isSubstitute = true;
        }
      }

      shifts.push({
        id: uuidv4(),
        date: dateStr,
        slotId: slotReq.slotId,
        subject: slotReq.subject,
        teacherId: assignedTeacherId,
        isSubstitute: isSubstitute
      });
    });
  }

  // --- Quota enforcement ---
  // Count current shifts per subject
  const subjectCounts: Partial<Record<Subject, number>> = {};
  shifts.forEach(s => {
    subjectCounts[s.subject] = (subjectCounts[s.subject] || 0) + 1;
  });

  // Add extra shifts for subjects below quota
  for (const [subjStr, quota] of Object.entries(subjectQuotas)) {
    const subject = subjStr as Subject;
    const currentCount = subjectCounts[subject] || 0;
    
    if (currentCount < quota) {
      const extraNeeded = quota - currentCount;
      
      for (let k = 0; k < extraNeeded; k++) {
        // Find empty slots
        const emptySlots: { date: string, slotId: string }[] = [];
        for (let i = 1; i <= daysInMonth; i++) {
          const dateStr = format(new Date(year, month - 1, i), 'yyyy-MM-dd');
          slots.forEach(slot => {
            const hasShift = shifts.some(s => s.date === dateStr && s.slotId === slot.id);
            if (!hasShift) {
              emptySlots.push({ date: dateStr, slotId: slot.id });
            }
          });
        }

        if (emptySlots.length > 0) {
          // Pick a random empty slot
          const randomEmptySlot = emptySlots[Math.floor(Math.random() * emptySlots.length)];
          
          // Find an available teacher
          const availableTeachers = teachers.filter(t => 
            t.subjects.includes(subject) &&
            !teacherDaysOffMap.get(t.id)?.has(randomEmptySlot.date)
          );

          let assignedTeacherId: string | null = null;
          if (availableTeachers.length > 0) {
            assignedTeacherId = availableTeachers[Math.floor(Math.random() * availableTeachers.length)].id;
          }

          shifts.push({
            id: uuidv4(),
            date: randomEmptySlot.date,
            slotId: randomEmptySlot.slotId,
            subject: subject,
            teacherId: assignedTeacherId,
            isSubstitute: true // Since it's an extra slot, treat as substitute (no main teacher)
          });
        }
      }
    }
  }

  return shifts;
}
