import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { addWeeks, subWeeks, addDays, subDays, addMonths, subMonths, format } from 'date-fns';
import { Plus, ChevronLeft, ChevronRight, Calendar as CalendarIcon, CalendarDays, CalendarRange, Settings as SettingsIcon, BarChart } from 'lucide-react';
import { db, type Distraction } from './db/database';
import { WeekCalendar } from './components/Calendar/WeekCalendar';
import { DayCalendar } from './components/Calendar/DayCalendar';
import { MonthCalendar } from './components/Calendar/MonthCalendar';
import { DistractionDetailsModal } from './components/Calendar/DistractionDetailsModal';
import { LogDistractionForm } from './components/Form/LogDistractionForm';
import { SettingsModal } from './components/Form/SettingsModal';
import { DashboardView } from './components/Dashboard/DashboardView';
import clsx from 'clsx';

function App() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [mainView, setMainView] = useState<'calendar' | 'dashboard'>('calendar');
  const [calendarView, setCalendarView] = useState<'day' | 'week' | 'month'>('week');
  const [selectedDistraction, setSelectedDistraction] = useState<Distraction | null>(null);

  // Fetch distractions from IndexedDB
  const distractions = useLiveQuery(() => db.distractions.toArray(), []) || [];

  const handlePrev = () => {
    if (calendarView === 'day') setCurrentDate(subDays(currentDate, 1));
    else if (calendarView === 'week') setCurrentDate(subWeeks(currentDate, 1));
    else setCurrentDate(subMonths(currentDate, 1));
  };

  const handleNext = () => {
    if (calendarView === 'day') setCurrentDate(addDays(currentDate, 1));
    else if (calendarView === 'week') setCurrentDate(addWeeks(currentDate, 1));
    else setCurrentDate(addMonths(currentDate, 1));
  };

  const handleToday = () => setCurrentDate(new Date());

  return (
    <div className="min-h-screen bg-[var(--bg-base)] text-white flex flex-col p-6 overflow-hidden max-h-screen">
      {/* Header */}
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-4xl font-display font-bold uppercase tracking-tighter text-white">
            Distracted<span className="text-[var(--accent-pink)]">.</span>
          </h1>
          <p className="text-[#a0a0a0] font-mono text-sm mt-1">Track where your time goes.</p>
        </div>

        <div className="flex items-center space-x-4">
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="flex items-center justify-center bg-[#1e1e1e] text-[#a0a0a0] w-12 h-12 rounded-full border border-[#333] hover:text-white hover:border-[var(--accent-cyan)] transition-all"
            title="Settings"
          >
            <SettingsIcon size={20} />
          </button>
          
          <div className="flex bg-[#1e1e1e] p-1 rounded-full border border-[#333]">
            <button
              onClick={() => setMainView('calendar')}
              className={clsx("px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-colors flex items-center space-x-2", mainView === 'calendar' ? "bg-[#333] text-white" : "text-[#a0a0a0] hover:text-white")}
            >
              <CalendarIcon size={14} /> <span>Calendar</span>
            </button>
            <button
              onClick={() => setMainView('dashboard')}
              className={clsx("px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-colors flex items-center space-x-2", mainView === 'dashboard' ? "bg-[#333] text-white" : "text-[#a0a0a0] hover:text-white")}
            >
              <BarChart size={14} /> <span>Stats</span>
            </button>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-2 bg-white text-black px-6 py-3 rounded-full font-bold uppercase tracking-widest text-sm hover:bg-[var(--accent-lime)] hover:shadow-[0_0_20px_var(--accent-lime)] transition-all transform active:scale-95"
          >
            <Plus size={18} />
            <span>Log Distraction</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-h-0 bg-[#141414] border border-[#222] rounded-2xl overflow-hidden p-6 shadow-2xl relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[var(--accent-lime)] via-[var(--accent-cyan)] to-[var(--accent-purple)]"></div>
        
        {mainView === 'dashboard' ? (
          <DashboardView distractions={distractions} currentDate={currentDate} />
        ) : (
          <>
            {/* Calendar Controls */}
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center space-x-6">
                <h2 className="text-2xl font-display font-bold min-w-[14rem] whitespace-nowrap">
                  {calendarView === 'day' ? format(currentDate, 'MMMM d, yyyy') : format(currentDate, 'MMMM yyyy')}
                </h2>

                {/* View Toggle */}
                <div className="flex bg-[#1e1e1e] p-1 rounded-lg border border-[#333]">
                  <button 
                    onClick={() => setCalendarView('day')}
                    className={clsx("px-3 py-1.5 rounded text-xs font-bold font-mono transition-colors flex items-center space-x-2", calendarView === 'day' ? "bg-[#333] text-white" : "text-[#a0a0a0] hover:text-white")}
                  >
                    <CalendarIcon size={14} /> <span>Day</span>
                  </button>
                  <button 
                    onClick={() => setCalendarView('week')}
                    className={clsx("px-3 py-1.5 rounded text-xs font-bold font-mono transition-colors flex items-center space-x-2", calendarView === 'week' ? "bg-[#333] text-white" : "text-[#a0a0a0] hover:text-white")}
                  >
                    <CalendarDays size={14} /> <span>Week</span>
                  </button>
                  <button 
                    onClick={() => setCalendarView('month')}
                    className={clsx("px-3 py-1.5 rounded text-xs font-bold font-mono transition-colors flex items-center space-x-2", calendarView === 'month' ? "bg-[#333] text-white" : "text-[#a0a0a0] hover:text-white")}
                  >
                    <CalendarRange size={14} /> <span>Month</span>
                  </button>
                </div>
              </div>
              
              <div className="flex items-center space-x-2 bg-[#1e1e1e] p-1 rounded-lg border border-[#333]">
                <button 
                  onClick={handlePrev}
                  className="p-2 hover:bg-[#333] hover:text-white text-[#a0a0a0] rounded transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>
                <button 
                  onClick={handleToday}
                  className="px-4 py-1 text-sm font-bold font-mono text-white hover:text-[var(--accent-cyan)] transition-colors uppercase"
                >
                  Today
                </button>
                <button 
                  onClick={handleNext}
                  className="p-2 hover:bg-[#333] hover:text-white text-[#a0a0a0] rounded transition-colors"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>

            {/* Calendar View */}
            <div className="flex-1 min-h-0 flex flex-col border border-[#222] rounded-xl overflow-hidden">
              {calendarView === 'day' && (
                <DayCalendar 
                  currentDate={currentDate} 
                  distractions={distractions} 
                  onDistractionClick={setSelectedDistraction}
                />
              )}
              {calendarView === 'week' && (
                <WeekCalendar 
                  currentDate={currentDate} 
                  distractions={distractions} 
                  onDistractionClick={setSelectedDistraction}
                />
              )}
              {calendarView === 'month' && (
                <MonthCalendar 
                  currentDate={currentDate} 
                  distractions={distractions} 
                  onDistractionClick={setSelectedDistraction}
                />
              )}
            </div>
          </>
        )}
      </main>

      {/* Modals */}
      {isSettingsOpen && (
        <SettingsModal onClose={() => setIsSettingsOpen(false)} />
      )}
      
      {isModalOpen && (
        <LogDistractionForm onClose={() => setIsModalOpen(false)} />
      )}

      {selectedDistraction && (
        <DistractionDetailsModal 
          distraction={selectedDistraction}
          onClose={() => setSelectedDistraction(null)}
        />
      )}
    </div>
  );
}

export default App;
