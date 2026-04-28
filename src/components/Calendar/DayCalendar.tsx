import { format, isSameDay } from 'date-fns';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Distraction } from '../../db/database';
import { CalendarBlock } from './CalendarBlock';
import { DayHeaderStats } from './DayHeaderStats';

interface DayCalendarProps {
  currentDate: Date;
  distractions: Distraction[];
  onDistractionClick?: (distraction: Distraction) => void;
}

export function DayCalendar({ currentDate, distractions, onDistractionClick }: DayCalendarProps) {
  const settings = useLiveQuery(() => db.settings.get('global'));
  const hours = Array.from({ length: 24 }).map((_, i) => i);
  const dayDistractions = distractions.filter(d => isSameDay(d.when, currentDate));

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#0a0a0a] rounded-xl border border-[#222] overflow-hidden shadow-2xl">
      {/* Header: Selected day */}
      <div className="flex border-b border-[#222] bg-[#141414]">
        <div className="w-16 shrink-0 border-r border-[#222]"></div>
        <div className="flex-1 p-3 text-center bg-[var(--accent-lime)] text-black flex flex-col items-center justify-center relative group">
          <span className="text-[10px] uppercase tracking-widest font-bold">
            {format(currentDate, 'EEEE')}
          </span>
          <span className="text-xl font-display font-bold mt-1">
            {format(currentDate, 'MMMM d, yyyy')}
          </span>
          {settings && (
            <DayHeaderStats day={currentDate} distractions={distractions} settings={settings} />
          )}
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

            {/* Content Grid (1 column, 1440 rows) */}
            <div 
              className="absolute inset-0 grid grid-cols-1"
              style={{ gridTemplateRows: 'repeat(1440, minmax(1px, 1fr))' }}
            >
              <div 
                className="col-span-1 relative grid"
                style={{ gridTemplateRows: 'repeat(1440, minmax(1px, 1fr))' }}
              >
                {/* Faint Working Hours Overlay */}
                {settings && settings.workingDays.includes(currentDate.getDay()) && (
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
