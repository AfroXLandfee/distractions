import { format, startOfMonth, endOfMonth, startOfWeek, addDays, eachDayOfInterval, isSameMonth, isSameDay } from 'date-fns';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Distraction } from '../../db/database';
import { DayHeaderStats } from './DayHeaderStats';
import clsx from 'clsx';

interface MonthCalendarProps {
  currentDate: Date;
  distractions: Distraction[];
  onDistractionClick?: (distraction: Distraction) => void;
}

export function MonthCalendar({ currentDate, distractions, onDistractionClick }: MonthCalendarProps) {
  const settings = useLiveQuery(() => db.settings.get('global'));
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = addDays(startOfWeek(monthEnd, { weekStartsOn: 1 }), 6);

  const days = eachDayOfInterval({ start: startDate, end: endDate });

  return (
    <div className="flex flex-col h-full bg-[#0a0a0a] rounded-xl border border-[#222] overflow-hidden shadow-2xl">
      {/* Header: Days of the week */}
      <div className="grid grid-cols-7 border-b border-[#222] bg-[#141414]">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
          <div key={d} className="p-3 text-center text-[10px] text-[#a0a0a0] uppercase tracking-widest font-bold border-r border-[#222] last:border-r-0">
            {d}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="flex-1 grid grid-cols-7 grid-rows-[repeat(auto-fit,minmax(0,1fr))] min-h-0 bg-[#0d0d0d] custom-scrollbar overflow-y-auto">
        {days.map((day, i) => {
          const isCurrentMonth = isSameMonth(day, monthStart);
          const isToday = isSameDay(day, new Date());
          const dayDistractions = distractions.filter(d => isSameDay(d.when, day));

          return (
            <div 
              key={i} 
              className={clsx(
                "border-b border-r border-[#1a1a1a] p-2 flex flex-col transition-colors min-h-[100px] relative group hover:bg-[#111]",
                !isCurrentMonth && "bg-[#050505] opacity-50"
              )}
              style={{
                backgroundColor: settings && settings.workingDays.includes(day.getDay()) && isCurrentMonth
                  ? 'rgba(204, 255, 0, 0.02)'
                  : undefined
              }}
            >
              <div className="flex justify-between items-start mb-2">
                <span className={clsx(
                  "text-sm font-display font-bold w-6 h-6 flex items-center justify-center rounded-full",
                  isToday ? "bg-[var(--accent-lime)] text-black" : "text-white"
                )}>
                  {format(day, 'd')}
                </span>
                {dayDistractions.length > 0 && (
                  <span className="text-[10px] font-mono text-[#888]">{dayDistractions.length}</span>
                )}
                {settings && (
                  <DayHeaderStats day={day} distractions={distractions} settings={settings} />
                )}
              </div>
              
              <div className="flex-1 space-y-1 overflow-y-auto custom-scrollbar pr-1">
                {dayDistractions.map(distraction => (
                  <div
                    key={distraction.id}
                    onClick={() => onDistractionClick && onDistractionClick(distraction)}
                    className="text-[10px] font-mono truncate px-1 py-0.5 rounded cursor-pointer hover:scale-[1.02] transition-transform"
                    style={{ 
                      backgroundColor: `color-mix(in srgb, ${distraction.color} 20%, transparent)`,
                      borderLeft: `2px solid ${distraction.color}`,
                      color: '#ddd'
                    }}
                    title={`${distraction.who}: ${distraction.why}`}
                  >
                    {format(distraction.when, 'HH:mm')} {distraction.who}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
