import { format } from 'date-fns';
import type { Distraction } from '../../db/database';
import clsx from 'clsx';

interface CalendarBlockProps {
  distraction: Distraction;
  onClick?: (distraction: Distraction) => void;
}

export function CalendarBlock({ distraction, onClick }: CalendarBlockProps) {
  const startHour = distraction.when.getHours();
  const startMinute = distraction.when.getMinutes();
  
  // Calculate grid row start and span
  // Our grid has 48 rows (2 rows per hour: 30 min chunks)
  // Let's assume startHourOfDay = 0, so row 1 = 00:00
  // Each hour = 60 minutes. Grid row starts at 1.
  
  // Actually, if we use 1 min per row, grid row spans will be much more precise.
  // Let's use 24 hours * 60 = 1440 rows.
  // rowStart = (hour * 60) + minute + 1
  // rowSpan = duration
  
  const rowStart = (startHour * 60) + startMinute + 1;
  const rowSpan = Math.max(distraction.duration, 10); // Minimum 10 min height for visibility

  return (
    <div 
      onClick={() => onClick && onClick(distraction)}
      className={clsx(
        "relative mx-1 overflow-hidden rounded border backdrop-blur-md transition-transform hover:scale-[1.02] hover:z-10 cursor-pointer group"
      )}
      style={{
        gridRowStart: rowStart,
        gridRowEnd: `span ${rowSpan}`,
        borderColor: distraction.color,
        backgroundColor: `color-mix(in srgb, ${distraction.color} 15%, transparent)`,
      }}
    >
      <div 
        className="absolute top-0 left-0 w-1 h-full"
        style={{ backgroundColor: distraction.color }}
      />
      <div className="p-1 pl-2 text-xs h-full flex flex-col">
        <div className="font-bold font-mono truncate" style={{ color: distraction.color }}>
          {format(distraction.when, 'HH:mm')} ({distraction.duration}m)
        </div>
        <div className="font-bold text-white truncate text-[10px] uppercase mt-0.5">
          {distraction.who}
        </div>
        {rowSpan > 30 && (
          <div className="text-[#a0a0a0] text-[10px] leading-tight mt-1 line-clamp-2">
            {distraction.why}
          </div>
        )}
      </div>
      
      {/* Tooltip on hover */}
      <div className="absolute hidden group-hover:block bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-[#1a1a1a] border border-[#333] p-3 rounded-lg shadow-2xl z-50">
        <div className="text-[var(--accent-lime)] font-mono text-xs mb-1">
          {format(distraction.when, 'MMM d, HH:mm')}
        </div>
        <div className="font-bold text-white mb-1">{distraction.who}</div>
        <div className="text-[#a0a0a0] text-xs">{distraction.why}</div>
      </div>
    </div>
  );
}
