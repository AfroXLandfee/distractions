import { useMemo } from 'react';
import { startOfWeek, endOfWeek, eachDayOfInterval, format, isSameDay, startOfMonth, endOfMonth } from 'date-fns';
import { BarChart, Activity, Info } from 'lucide-react';
import type { Distraction } from '../../db/database';
import { db } from '../../db/database';
import { useLiveQuery } from 'dexie-react-hooks';

interface DashboardViewProps {
  distractions: Distraction[];
  currentDate: Date;
}

export function DashboardView({ distractions, currentDate }: DashboardViewProps) {
  const settings = useLiveQuery(() => db.settings.get('global'));

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
  const daysInWeek = eachDayOfInterval({ start: weekStart, end: weekEnd });

  // Calculate discrete distractions per day in the current week
  const distractionsPerDay = useMemo(() => {
    return daysInWeek.map(day => {
      const dayDistractions = distractions.filter(d => isSameDay(d.when, day));
      return {
        date: day,
        count: dayDistractions.length,
      };
    });
  }, [distractions, daysInWeek]);

  const maxDistractions = Math.max(...distractionsPerDay.map(d => d.count), 1);

  // Calculate overall Signal to Noise ratio for the current week
  // Assumes a default 8-hour workday (480 minutes) to calculate potential working time if Settings are not passed,
  // but let's just do a simple ratio of Distracted Time vs Free Time out of standard 8 hours * 5 days.
  const signalToNoise = useMemo(() => {
    let totalDistractionMinutes = 0;
    
    const workingDaysConfig = settings?.workingDays || [1, 2, 3, 4, 5];
    const workingDays = daysInWeek.filter(d => workingDaysConfig.includes(d.getDay()));
    
    workingDays.forEach(day => {
      const dayDistractions = distractions.filter(d => isSameDay(d.when, day));
      const dailyMinutes = dayDistractions.reduce((sum, d) => sum + d.duration, 0);
      totalDistractionMinutes += dailyMinutes;
    });

    const startHour = settings?.workingHoursStart ?? 9;
    const endHour = settings?.workingHoursEnd ?? 17;
    const hoursPerDay = Math.max(0, endHour - startHour);

    const totalWorkingMinutes = workingDays.length * hoursPerDay * 60;
    const totalFreeMinutes = Math.max(0, totalWorkingMinutes - totalDistractionMinutes);

    return {
      noise: totalDistractionMinutes,
      signal: totalFreeMinutes,
      total: totalWorkingMinutes > 0 ? totalWorkingMinutes : 1, // avoid division by zero
    };
  }, [distractions, daysInWeek, settings]);

  const signalPercent = Math.round((signalToNoise.signal / signalToNoise.total) * 100) || 0;
  const noisePercent = Math.round((signalToNoise.noise / signalToNoise.total) * 100) || 0;

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#0a0a0a] rounded-xl border border-[#222] overflow-hidden shadow-2xl p-8 space-y-12 overflow-y-auto custom-scrollbar">
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-display font-bold uppercase tracking-widest text-white flex items-center gap-3">
          <Activity className="text-[var(--accent-cyan)]" size={28} />
          Weekly Analytics
        </h2>
        <p className="text-[#a0a0a0] font-mono text-sm mt-2">
          Insights for {format(weekStart, 'MMM d')} - {format(weekEnd, 'MMM d, yyyy')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Signal to Noise Ratio */}
        <div className="bg-[#141414] border border-[#222] rounded-xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[var(--accent-lime)] to-[#141414]"></div>
          <h3 className="text-xs font-bold text-[#a0a0a0] uppercase tracking-widest mb-6 flex items-center gap-2">
            <Info size={14} /> Signal vs Noise Ratio
          </h3>
          
          <div className="flex flex-col items-center justify-center space-y-6 mt-4">
            {/* Custom Donut Chart visually represented with flex/svg */}
            <div className="relative w-48 h-48 flex items-center justify-center">
              <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                {/* Background Track */}
                <circle 
                  cx="50" cy="50" r="42" 
                  fill="none" 
                  stroke="#222" 
                  strokeWidth="16" 
                />
                {/* Foreground Progress */}
                <circle 
                  cx="50" cy="50" r="42" 
                  fill="none" 
                  stroke="var(--accent-lime)" 
                  strokeWidth="16" 
                  strokeDasharray={`${signalPercent * 2.6389378} 263.89378`} 
                  strokeLinecap="round"
                />
              </svg>
              <div className="text-center z-10">
                <div className="text-4xl font-display font-bold text-white">{signalPercent}%</div>
                <div className="text-[10px] font-mono text-[var(--accent-lime)] uppercase tracking-widest">Signal</div>
              </div>
            </div>

            <div className="flex gap-8 w-full justify-center">
              <div className="text-center">
                <div className="text-xl font-bold text-white">{Math.round(signalToNoise.signal / 60)}h</div>
                <div className="text-xs font-mono text-[#a0a0a0]">Signal</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-[var(--accent-pink)]">{Math.round(signalToNoise.noise / 60)}h</div>
                <div className="text-xs font-mono text-[#a0a0a0]">Noise</div>
              </div>
            </div>
          </div>
        </div>

        {/* Discrete Distractions Bar Chart */}
        <div className="bg-[#141414] border border-[#222] rounded-xl p-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[var(--accent-cyan)] to-[#141414]"></div>
          <h3 className="text-xs font-bold text-[#a0a0a0] uppercase tracking-widest mb-8 flex items-center gap-2">
            <BarChart size={14} /> Distractions Per Day
          </h3>

          <div className="flex items-end justify-between h-48 mt-4 gap-2">
            {distractionsPerDay.map((day, idx) => {
              const heightPercent = maxDistractions > 0 ? (day.count / maxDistractions) * 100 : 0;
              const isToday = isSameDay(day.date, new Date());
              return (
                <div key={idx} className="flex flex-col items-center flex-1 group h-full">
                  <div className="text-xs font-mono text-white opacity-0 group-hover:opacity-100 transition-opacity mb-2">
                    {day.count}
                  </div>
                  <div className="w-full bg-[#222] rounded-t-sm relative h-full flex items-end">
                    <div 
                      className={`w-full rounded-t-sm transition-all duration-500 ${isToday ? 'bg-[var(--accent-cyan)]' : 'bg-[#444] group-hover:bg-[#666]'}`}
                      style={{ height: `${heightPercent}%` }}
                    ></div>
                  </div>
                  <div className={`text-[10px] uppercase font-bold tracking-wider mt-3 ${isToday ? 'text-[var(--accent-cyan)]' : 'text-[#a0a0a0]'}`}>
                    {format(day.date, 'EEE')}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

    </div>
  );
}
