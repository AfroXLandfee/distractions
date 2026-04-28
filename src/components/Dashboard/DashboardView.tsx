import { useMemo } from 'react';
import { startOfWeek, endOfWeek, eachDayOfInterval, format, isSameDay } from 'date-fns';
import { BarChart, Activity, Sun, Moon, Coffee } from 'lucide-react';
import clsx from 'clsx';
import type { Distraction } from '../../db/database';
import { db } from '../../db/database';
import { useLiveQuery } from 'dexie-react-hooks';

interface DashboardViewProps {
  distractions: Distraction[];
  currentDate: Date;
}

type TodayState =
  | { state: 'rest' }
  | { state: 'before'; startHour: number }
  | { state: 'active'; elapsed: number; total: number; signal: number; noise: number; signalPercent: number; isFinished: boolean };

export function DashboardView({ distractions, currentDate }: DashboardViewProps) {
  const settings = useLiveQuery(() => db.settings.get('global'));

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
  const daysInWeek = eachDayOfInterval({ start: weekStart, end: weekEnd });

  // Discrete count per day in the current week
  const distractionsPerDay = useMemo(() => {
    return daysInWeek.map(day => {
      const dayDistractions = distractions.filter(d => isSameDay(d.when, day));
      return {
        date: day,
        count: dayDistractions.length,
      };
    });
  }, [distractions, daysInWeek]);

  const maxCount = Math.max(...distractionsPerDay.map(d => d.count), 0);
  // Force a minimum so a single event doesn't fill the whole chart
  const yAxisMax = Math.max(maxCount, 4);
  const yTicks = useMemo(() => {
    const step = yAxisMax <= 4 ? 1 : yAxisMax <= 8 ? 2 : Math.ceil(yAxisMax / 4);
    const ticks: number[] = [];
    for (let v = 0; v <= yAxisMax; v += step) ticks.push(v);
    if (ticks[ticks.length - 1] !== yAxisMax) ticks.push(yAxisMax);
    return ticks;
  }, [yAxisMax]);

  // Today's signal / noise — based on elapsed working time only
  const today: TodayState | null = useMemo(() => {
    if (!settings) return null;
    const now = new Date();

    if (!settings.workingDays.includes(now.getDay())) {
      return { state: 'rest' };
    }

    const startMins = settings.workingHoursStart * 60;
    const endMins = settings.workingHoursEnd * 60;
    const totalWorkingMins = Math.max(0, endMins - startMins);
    const nowMins = now.getHours() * 60 + now.getMinutes();

    if (nowMins < startMins) {
      return { state: 'before', startHour: settings.workingHoursStart };
    }

    const elapsed = nowMins >= endMins ? totalWorkingMins : nowMins - startMins;
    const todayDistractions = distractions.filter(d => isSameDay(d.when, now));
    const noiseRaw = todayDistractions.reduce((sum, d) => sum + d.duration, 0);
    const noise = Math.min(noiseRaw, elapsed);
    const signal = Math.max(0, elapsed - noise);
    const signalPercent = elapsed > 0 ? Math.round((signal / elapsed) * 100) : 0;

    return {
      state: 'active',
      elapsed,
      total: totalWorkingMins,
      signal,
      noise,
      signalPercent,
      isFinished: nowMins >= endMins,
    };
  }, [distractions, settings]);

  const formatMinutes = (mins: number) => {
    if (mins <= 0) return '0m';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
  };

  // SVG donut math (r=42, circumference ≈ 263.89)
  const CIRC = 2 * Math.PI * 42;
  const signalDash = today?.state === 'active'
    ? (today.signalPercent / 100) * CIRC
    : 0;

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#0a0a0a] rounded-xl border border-[#222] overflow-hidden shadow-2xl p-8 space-y-12 overflow-y-auto custom-scrollbar">

      {/* Header */}
      <div>
        <h2 className="text-3xl font-display font-bold uppercase tracking-widest text-white flex items-center gap-3">
          <Activity className="text-[var(--accent-cyan)]" size={28} />
          Weekly Analytics
        </h2>
        <p className="text-[#a0a0a0] font-mono text-sm mt-2">
          Insights for {format(weekStart, 'MMM d')} — {format(weekEnd, 'MMM d, yyyy')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Today: Signal vs Noise (elapsed only) */}
        <div className="bg-[#141414] border border-[#222] rounded-xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[var(--accent-lime)] to-[#141414]"></div>
          <div className="flex items-baseline justify-between mb-6">
            <h3 className="text-xs font-bold text-[#a0a0a0] uppercase tracking-widest flex items-center gap-2">
              <Sun size={14} /> Today — Signal vs Noise
            </h3>
            <span className="text-[10px] font-mono text-[#888] tabular-nums">{format(new Date(), 'EEE, MMM d')}</span>
          </div>

          {today === null && (
            <div className="flex flex-col items-center justify-center h-56 text-[#888] font-mono text-xs">
              Loading…
            </div>
          )}

          {today?.state === 'rest' && (
            <div className="flex flex-col items-center justify-center h-56 gap-3 text-center">
              <Coffee size={32} className="text-[var(--accent-cyan)]" />
              <div className="text-lg font-display font-bold text-white uppercase tracking-widest">Rest day</div>
              <div className="text-xs font-mono text-[#888] max-w-[220px]">
                Today isn't a working day. Enjoy the silence.
              </div>
            </div>
          )}

          {today?.state === 'before' && (
            <div className="flex flex-col items-center justify-center h-56 gap-3 text-center">
              <Moon size={32} className="text-[#888]" />
              <div className="text-lg font-display font-bold text-white uppercase tracking-widest">Workday hasn't started</div>
              <div className="text-xs font-mono text-[#888]">
                Begins at {today.startHour.toString().padStart(2, '0')}:00.
              </div>
            </div>
          )}

          {today?.state === 'active' && (
            <div className="flex flex-col items-center justify-center space-y-6 mt-4">
              <div className="relative w-48 h-48 flex items-center justify-center">
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="#222" strokeWidth="14" />
                  <circle
                    cx="50" cy="50" r="42"
                    fill="none"
                    stroke="var(--accent-lime)"
                    strokeWidth="14"
                    strokeDasharray={`${signalDash} ${CIRC}`}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dasharray 600ms ease-out' }}
                  />
                </svg>
                <div className="text-center z-10">
                  <div className="text-5xl font-display font-bold text-white tabular-nums leading-none">{today.signalPercent}<span className="text-2xl text-[#888]">%</span></div>
                  <div className="text-[10px] font-mono text-[var(--accent-lime)] uppercase tracking-widest mt-2">Signal</div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 w-full">
                <div className="text-center">
                  <div className="text-lg font-bold text-[var(--accent-lime)] tabular-nums">{formatMinutes(today.signal)}</div>
                  <div className="text-[10px] font-mono text-[#888] uppercase tracking-widest mt-1">Signal</div>
                </div>
                <div className="text-center border-x border-[#222]">
                  <div className="text-lg font-bold text-[var(--accent-pink)] tabular-nums">{formatMinutes(today.noise)}</div>
                  <div className="text-[10px] font-mono text-[#888] uppercase tracking-widest mt-1">Noise</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-white tabular-nums">{formatMinutes(today.elapsed)}</div>
                  <div className="text-[10px] font-mono text-[#888] uppercase tracking-widest mt-1">
                    {today.isFinished ? 'Worked' : 'Elapsed'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Discrete Distractions Bar Chart */}
        <div className="bg-[#141414] border border-[#222] rounded-xl p-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[var(--accent-cyan)] to-[#141414]"></div>
          <div className="flex items-baseline justify-between mb-8">
            <h3 className="text-xs font-bold text-[#a0a0a0] uppercase tracking-widest flex items-center gap-2">
              <BarChart size={14} /> Distractions Per Day
            </h3>
            <span className="text-[10px] font-mono text-[#888] tabular-nums">
              {distractionsPerDay.reduce((s, d) => s + d.count, 0)} this week
            </span>
          </div>

          <div className="flex gap-3">
            {/* Y-axis */}
            <div className="relative w-7 h-56">
              {yTicks.map(tick => (
                <span
                  key={tick}
                  className="absolute right-0 -translate-y-1/2 text-[10px] font-mono text-[#888] tabular-nums"
                  style={{ bottom: `${(tick / yAxisMax) * 100}%` }}
                >
                  {tick}
                </span>
              ))}
            </div>

            {/* Chart area */}
            <div className="flex-1 flex flex-col">
              <div className="relative h-56 border-l border-b border-[#2a2a2a]">
                {/* Gridlines */}
                {yTicks.map(tick => (
                  <div
                    key={tick}
                    className={clsx(
                      "absolute left-0 right-0 border-t",
                      tick === 0 ? "border-[#2a2a2a]" : "border-dashed border-[#222]"
                    )}
                    style={{ bottom: `${(tick / yAxisMax) * 100}%` }}
                  />
                ))}

                {/* Bars */}
                <div className="absolute inset-x-0 inset-y-0 grid grid-cols-7 gap-1 px-1 items-end">
                  {distractionsPerDay.map((day, idx) => {
                    const heightPercent = (day.count / yAxisMax) * 100;
                    const isToday = isSameDay(day.date, new Date());
                    return (
                      <div key={idx} className="relative flex justify-center items-end h-full group">
                        {day.count > 0 && (
                          <div
                            className={clsx(
                              "absolute text-[10px] font-mono tabular-nums -translate-y-full -mt-1 z-10",
                              isToday ? "text-[var(--accent-cyan)]" : "text-white"
                            )}
                            style={{ bottom: `${heightPercent}%` }}
                          >
                            {day.count}
                          </div>
                        )}
                        <div
                          className={clsx(
                            "w-3/5 rounded-t-sm transition-all duration-500",
                            day.count === 0 && "opacity-40",
                            isToday
                              ? "bg-gradient-to-t from-[var(--accent-cyan)]/60 to-[var(--accent-cyan)] shadow-[0_0_16px_rgba(0,229,255,0.35)]"
                              : "bg-gradient-to-t from-[#3a3a3a] to-[#666] group-hover:from-[#4a4a4a] group-hover:to-[#888]"
                          )}
                          style={{
                            height: day.count === 0 ? '2px' : `${Math.max(heightPercent, 3)}%`,
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* X-axis labels */}
              <div className="grid grid-cols-7 gap-1 px-1 mt-3">
                {distractionsPerDay.map((day, idx) => {
                  const isToday = isSameDay(day.date, new Date());
                  return (
                    <div
                      key={idx}
                      className={clsx(
                        "text-center text-[10px] uppercase font-bold tracking-wider",
                        isToday ? "text-[var(--accent-cyan)]" : "text-[#a0a0a0]"
                      )}
                    >
                      {format(day.date, 'EEE')}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
