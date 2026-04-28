import { useMemo } from 'react';
import { isSameDay, isBefore, isAfter, startOfDay } from 'date-fns';
import { PieChart } from 'lucide-react';
import type { Distraction, Settings } from '../../db/database';

interface DayHeaderStatsProps {
  day: Date;
  distractions: Distraction[];
  settings?: Settings;
}

export function DayHeaderStats({ day, distractions, settings }: DayHeaderStatsProps) {
  const stats = useMemo(() => {
    if (!settings) return null;
    
    const dayOfWeek = day.getDay();
    if (!settings.workingDays.includes(dayOfWeek)) {
      return null; // Not a working day
    }

    const dayDistractions = distractions.filter(d => isSameDay(d.when, day));
    const totalDistractionMinutes = dayDistractions.reduce((sum, d) => sum + d.duration, 0);

    const startHour = settings.workingHoursStart;
    const endHour = settings.workingHoursEnd;
    const totalWorkingMinutesInDay = (endHour - startHour) * 60;
    
    let elapsedWorkingMinutes = 0;
    
    const now = new Date();
    
    if (isBefore(day, startOfDay(now))) {
      // Past day, all hours elapsed
      elapsedWorkingMinutes = totalWorkingMinutesInDay;
    } else if (isAfter(day, startOfDay(now)) && !isSameDay(day, now)) {
      // Future day
      elapsedWorkingMinutes = 0;
    } else {
      // Current day
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      const totalElapsedDayMinutes = currentHour * 60 + currentMinute;
      const startMinutes = startHour * 60;
      const endMinutes = endHour * 60;

      if (totalElapsedDayMinutes < startMinutes) {
        elapsedWorkingMinutes = 0;
      } else if (totalElapsedDayMinutes > endMinutes) {
        elapsedWorkingMinutes = totalWorkingMinutesInDay;
      } else {
        elapsedWorkingMinutes = totalElapsedDayMinutes - startMinutes;
      }
    }

    if (elapsedWorkingMinutes <= 0) return { freePercent: 0, distractionPercent: 0, hasStarted: false };

    // Don't let distraction minutes exceed elapsed working minutes logically for percentage
    const effectiveDistraction = Math.min(totalDistractionMinutes, elapsedWorkingMinutes);
    const freeMinutes = elapsedWorkingMinutes - effectiveDistraction;

    const freePercent = Math.round((freeMinutes / elapsedWorkingMinutes) * 100);
    const distractionPercent = Math.round((effectiveDistraction / elapsedWorkingMinutes) * 100);

    return {
      freePercent,
      distractionPercent,
      hasStarted: true,
      freeMinutes,
      distractionMinutes: effectiveDistraction
    };
  }, [day, distractions, settings]);

  if (!stats) return null;

  return (
    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-48 bg-[#1a1a1a] border border-[#333] rounded-lg p-3 shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 pointer-events-none">
      <div className="flex items-center gap-2 mb-2 pb-2 border-b border-[#333]">
        <PieChart size={14} className="text-[#a0a0a0]" />
        <span className="text-[10px] uppercase font-bold tracking-widest text-[#a0a0a0]">Daily Focus</span>
      </div>
      
      {!stats.hasStarted ? (
        <div className="text-xs font-mono text-[#888] text-center py-2">
          Workday hasn't started yet
        </div>
      ) : (
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs mb-1 font-mono">
              <span className="text-white uppercase tracking-wider">Signal</span>
              <span className="text-[var(--accent-lime)] tabular-nums">{stats.freePercent}%</span>
            </div>
            <div className="w-full h-1.5 bg-[#222] rounded-full overflow-hidden">
              <div
                className="h-full bg-[var(--accent-lime)]"
                style={{ width: `${stats.freePercent}%` }}
              ></div>
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1 font-mono">
              <span className="text-white uppercase tracking-wider">Noise</span>
              <span className="text-[var(--accent-pink)] tabular-nums">{stats.distractionPercent}%</span>
            </div>
            <div className="w-full h-1.5 bg-[#222] rounded-full overflow-hidden">
              <div
                className="h-full bg-[var(--accent-pink)]"
                style={{ width: `${stats.distractionPercent}%` }}
              ></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
