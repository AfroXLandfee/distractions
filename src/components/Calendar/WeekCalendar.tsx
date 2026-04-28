import { useMemo } from 'react';
import { startOfWeek, addDays, format, isSameDay } from 'date-fns';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Distraction } from '../../db/database';
import { CalendarBlock } from './CalendarBlock';
import { DayHeaderStats } from './DayHeaderStats';
import clsx from 'clsx';

interface WeekCalendarProps {
  currentDate: Date;
  distractions: Distraction[];
  onDistractionClick?: (distraction: Distraction) => void;
}

export function WeekCalendar({ currentDate, distractions, onDistractionClick }: WeekCalendarProps) {
  const settings = useLiveQuery(() => db.settings.get('global'));
  // Generate the 7 days of the current week (starting Monday)
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  
  const days = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => addDays(weekStart, i));
  }, [weekStart]);

  // We'll create a grid of 1440 rows (1 min = 1 row) for precise placement.
  // But for the background lines, we only need 24 hour lines.
  const hours = Array.from({ length: 24 }).map((_, i) => i);

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#0a0a0a] rounded-xl border border-[#222] overflow-hidden shadow-2xl">
      {/* Header: Days of the week */}
      <div className="flex border-b border-[#222] bg-[#141414]">
        {/* Time column header spacer */}
        <div className="w-16 shrink-0 border-r border-[#222]"></div>
        
        {/* Days */}
        <div className="flex-1 grid grid-cols-7">
          {days.map((day, i) => {
            const isToday = isSameDay(day, new Date());
            return (
              <div 
                key={i} 
                className={clsx(
                  "p-3 text-center border-r border-[#222] last:border-r-0 flex flex-col items-center justify-center relative group cursor-default transition-colors",
                  isToday ? "bg-[var(--accent-lime)] text-black" : "text-[#a0a0a0] hover:bg-[#1a1a1a]"
                )}
              >
                <span className="text-[10px] uppercase tracking-widest font-bold">
                  {format(day, 'EEE')}
                </span>
                <span className={clsx(
                  "text-xl font-display mt-1",
                  isToday ? "font-bold" : "font-normal text-white"
                )}>
                  {format(day, 'd')}
                </span>
                {settings && (
                  <DayHeaderStats day={day} distractions={distractions} settings={settings} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Scrollable Calendar Body */}
      <div className="flex-1 overflow-y-auto custom-scrollbar relative bg-[#0d0d0d] min-h-0">
        <div className="flex min-h-[1440px]">
          {/* Time scale column */}
          <div className="w-16 shrink-0 border-r border-[#222] relative bg-[#141414]">
            {hours.map(hour => (
              <div 
                key={hour}
                className="absolute w-full text-right pr-2 text-[10px] text-[#555] font-mono -translate-y-1/2"
                style={{ top: `${(hour * 60) / 1440 * 100}%` }}
              >
                {hour === 0 ? '' : `${hour.toString().padStart(2, '0')}:00`}
              </div>
            ))}
          </div>

          {/* Grid Area */}
          <div className="flex-1 relative">
            {/* Background Hour Lines */}
            <div className="absolute inset-0 pointer-events-none">
              {hours.map(hour => (
                <div 
                  key={hour}
                  className="absolute w-full border-t border-[#1a1a1a]"
                  style={{ top: `${(hour * 60) / 1440 * 100}%` }}
                />
              ))}
            </div>

            {/* Content Grid (7 columns, 1440 rows) */}
            <div 
              className="absolute inset-0 grid grid-cols-7"
              style={{ gridTemplateRows: 'repeat(1440, minmax(1px, 1fr))' }}
            >
              {days.map((day, dayIndex) => {
                // Filter distractions for this specific day
                const dayDistractions = distractions.filter(d => isSameDay(d.when, day));
                
                return (
                  <div 
                    key={dayIndex} 
                    className="col-span-1 border-r border-[#1a1a1a] last:border-r-0 relative grid"
                    style={{ gridTemplateRows: 'repeat(1440, minmax(1px, 1fr))' }}
                  >
                    {/* Faint Working Hours Overlay */}
                    {settings && settings.workingDays.includes(day.getDay()) && (
                      <div 
                        className="absolute w-full pointer-events-none z-0"
                        style={{ 
                          top: `${(settings.workingHoursStart * 60) / 1440 * 100}%`,
                          height: `${((settings.workingHoursEnd - settings.workingHoursStart) * 60) / 1440 * 100}%`,
                          backgroundColor: 'rgba(204, 255, 0, 0.05)',
                          borderTop: '1px solid rgba(204, 255, 0, 0.1)',
                          borderBottom: '1px solid rgba(204, 255, 0, 0.1)'
                        }}
                      />
                    )}

                    {dayDistractions.map(distraction => (
                      <CalendarBlock 
                        key={distraction.id}
                        distraction={distraction}
                        onClick={onDistractionClick}
                      />
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
