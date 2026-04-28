import { useState, useRef, useEffect } from 'react';
import { format, addDays, addMonths, subMonths, startOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth } from 'date-fns';
import { ChevronLeft, ChevronRight, ChevronDown, Calendar as CalendarIcon, Clock } from 'lucide-react';
import clsx from 'clsx';

interface DateTimePickerProps {
  value: string; // ISO string 'YYYY-MM-DDTHH:mm'
  onChange: (value: string) => void;
}

export function DateTimePicker({ value, onChange }: DateTimePickerProps) {
  const dateObj = new Date(value);
  const [isOpen, setIsOpen] = useState<'date' | 'time' | null>(null);
  
  // Date Picker State
  const [viewDate, setViewDate] = useState(dateObj);
  
  // Time Picker State
  const [hours, setHours] = useState(format(dateObj, 'HH'));
  const [minutes, setMinutes] = useState(format(dateObj, 'mm'));

  const containerRef = useRef<HTMLDivElement>(null);

  // Close popups on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleDateSelect = (day: Date) => {
    const newDate = new Date(day);
    newDate.setHours(parseInt(hours, 10));
    newDate.setMinutes(parseInt(minutes, 10));
    
    // adjust timezone offset to get correct local ISO string up to minutes
    const tzOffset = newDate.getTimezoneOffset() * 60000;
    const localISO = (new Date(newDate.getTime() - tzOffset)).toISOString().slice(0, 16);
    
    onChange(localISO);
    setIsOpen(null);
  };

  const handleTimeChange = (type: 'h' | 'm', val: string) => {
    let numVal = parseInt(val, 10);
    if (isNaN(numVal)) numVal = 0;
    
    let newH = parseInt(hours, 10);
    let newM = parseInt(minutes, 10);
    
    if (type === 'h') {
      newH = Math.min(23, Math.max(0, numVal));
      setHours(newH.toString().padStart(2, '0'));
    } else {
      newM = Math.min(59, Math.max(0, numVal));
      setMinutes(newM.toString().padStart(2, '0'));
    }
    
    const newDate = new Date(value);
    newDate.setHours(newH);
    newDate.setMinutes(newM);
    
    const tzOffset = newDate.getTimezoneOffset() * 60000;
    const localISO = (new Date(newDate.getTime() - tzOffset)).toISOString().slice(0, 16);
    onChange(localISO);
  };

  // Calendar Grid generation
  const monthStart = startOfMonth(viewDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = addDays(startOfWeek(monthEnd, { weekStartsOn: 1 }), 6);
  
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  return (
    <div className="relative flex space-x-4" ref={containerRef}>
      {/* Date Toggle */}
      <div className="flex-1 space-y-2">
        <label className="flex items-center space-x-2 text-sm font-bold text-[#a0a0a0] uppercase tracking-wide">
          <CalendarIcon size={16} className="text-[var(--accent-lime)]" />
          <span>Date</span>
        </label>
        <button
          type="button"
          onClick={() => setIsOpen(isOpen === 'date' ? null : 'date')}
          className="w-full flex items-center justify-between bg-[#1e1e1e] border border-[#333] hover:border-[var(--accent-lime)] outline-none rounded-lg p-3 text-white transition-all font-mono text-sm"
        >
          <span>{format(new Date(value), 'MMM dd, yyyy')}</span>
          <ChevronDown size={14} className={clsx("text-[#888] transition-transform", isOpen === 'date' && "rotate-180 text-[var(--accent-lime)]")} />
        </button>
      </div>

      {/* Time Toggle */}
      <div className="w-1/3 space-y-2">
        <label className="flex items-center space-x-2 text-sm font-bold text-[#a0a0a0] uppercase tracking-wide">
          <Clock size={16} className="text-[var(--accent-cyan)]" />
          <span>Time</span>
        </label>
        <button
          type="button"
          onClick={() => setIsOpen(isOpen === 'time' ? null : 'time')}
          className="w-full flex items-center justify-between bg-[#1e1e1e] border border-[#333] hover:border-[var(--accent-cyan)] outline-none rounded-lg p-3 text-white transition-all font-mono text-sm"
        >
          <span>{hours}:{minutes}</span>
          <ChevronDown size={14} className={clsx("text-[#888] transition-transform", isOpen === 'time' && "rotate-180 text-[var(--accent-cyan)]")} />
        </button>
      </div>

      {/* Date Picker Dropdown */}
      {isOpen === 'date' && (
        <div className="absolute top-[80px] left-0 w-[300px] bg-[#1a1a1a] border border-[#333] shadow-[0_10px_40px_rgba(0,0,0,0.8)] rounded-xl z-50 p-4">
          <div className="flex justify-between items-center mb-4">
            <button
              type="button"
              onClick={() => setViewDate(subMonths(viewDate, 1))}
              className="p-1 hover:bg-[#333] rounded text-[#a0a0a0] hover:text-white"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="font-bold font-display uppercase tracking-wider text-sm text-white">
              {format(viewDate, 'MMMM yyyy')}
            </div>
            <button
              type="button"
              onClick={() => setViewDate(addMonths(viewDate, 1))}
              className="p-1 hover:bg-[#333] rounded text-[#a0a0a0] hover:text-white"
            >
              <ChevronRight size={18} />
            </button>
          </div>
          
          <div className="grid grid-cols-7 gap-1 text-center mb-2">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
              <div key={i} className="text-[10px] text-[#888] font-bold tracking-widest">{d}</div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 gap-1">
            {days.map((day, i) => {
              const isSelected = isSameDay(day, new Date(value));
              const isCurrentMonth = isSameMonth(day, viewDate);
              const isToday = isSameDay(day, new Date());
              
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleDateSelect(day)}
                  className={clsx(
                    "p-2 text-xs rounded-lg transition-all font-mono flex items-center justify-center aspect-square",
                    isSelected ? "bg-[var(--accent-lime)] text-black font-bold scale-110 shadow-[0_0_10px_var(--accent-lime)]" :
                    isToday ? "border border-[var(--accent-lime)] text-white" :
                    isCurrentMonth ? "text-white hover:bg-[#333]" : "text-[#666] hover:text-[#aaa]"
                  )}
                >
                  {format(day, 'd')}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Time Picker Dropdown */}
      {isOpen === 'time' && (
        <div className="absolute top-[80px] right-0 w-[240px] bg-[#1a1a1a] border border-[var(--accent-cyan)] shadow-[0_10px_40px_rgba(0,229,255,0.1)] rounded-xl z-50 p-6 flex flex-col items-center">
          <div className="text-[10px] text-[#a0a0a0] uppercase tracking-widest mb-4 font-bold">24-Hour Format</div>
          <div className="flex items-center space-x-2 text-4xl font-display font-bold">
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={hours}
              onChange={(e) => handleTimeChange('h', e.target.value)}
              onBlur={() => setHours(h => h.padStart(2, '0'))}
              className="w-20 bg-[#141414] border-b-2 border-transparent focus:border-[var(--accent-cyan)] outline-none text-center rounded p-2 text-white tabular-nums"
            />
            <span className="text-[#888] pb-2">:</span>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={minutes}
              onChange={(e) => handleTimeChange('m', e.target.value)}
              onBlur={() => setMinutes(m => m.padStart(2, '0'))}
              className="w-20 bg-[#141414] border-b-2 border-transparent focus:border-[var(--accent-cyan)] outline-none text-center rounded p-2 text-white tabular-nums"
            />
          </div>
        </div>
      )}
    </div>
  );
}
