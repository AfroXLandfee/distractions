import { useState, useEffect } from 'react';
import { X, Save, Settings as SettingsIcon, ChevronDown } from 'lucide-react';
import { db } from '../../db/database';
import { useLiveQuery } from 'dexie-react-hooks';

interface SettingsModalProps {
  onClose: () => void;
}

const DAYS_OF_WEEK = [
  { id: 1, label: 'Mon' },
  { id: 2, label: 'Tue' },
  { id: 3, label: 'Wed' },
  { id: 4, label: 'Thu' },
  { id: 5, label: 'Fri' },
  { id: 6, label: 'Sat' },
  { id: 0, label: 'Sun' },
];

export function SettingsModal({ onClose }: SettingsModalProps) {
  const currentSettings = useLiveQuery(() => db.settings.get('global'));
  
  const [workingDays, setWorkingDays] = useState<number[]>([]);
  const [startHour, setStartHour] = useState<number>(9);
  const [endHour, setEndHour] = useState<number>(17);

  useEffect(() => {
    if (currentSettings) {
      setWorkingDays(currentSettings.workingDays);
      setStartHour(currentSettings.workingHoursStart);
      setEndHour(currentSettings.workingHoursEnd);
    } else {
      // Default fallback
      setWorkingDays([1, 2, 3, 4, 5]);
    }
  }, [currentSettings]);

  const toggleDay = (dayId: number) => {
    setWorkingDays(prev => 
      prev.includes(dayId) 
        ? prev.filter(d => d !== dayId) 
        : [...prev, dayId]
    );
  };

  const handleSave = async () => {
    await db.settings.put({
      id: 'global',
      workingDays,
      workingHoursStart: startHour,
      workingHoursEnd: endHour
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-md bg-[#141414] border border-[#333] rounded-xl shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-[var(--accent-lime)]"></div>
        
        <div className="p-8">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-3xl font-bold font-display uppercase tracking-widest text-white mb-1 flex items-center gap-2">
                <SettingsIcon size={28} /> Settings
              </h2>
              <p className="text-sm font-mono text-[#a0a0a0]">Configure your work schedule.</p>
            </div>
            <button 
              onClick={onClose}
              className="text-[#a0a0a0] hover:text-white transition-colors bg-[#1e1e1e] p-2 rounded-full border border-[#333] hover:border-[#555]"
            >
              <X size={20} />
            </button>
          </div>

          <div className="space-y-8">
            {/* Working Days */}
            <div>
              <label className="block text-xs font-bold text-[#a0a0a0] uppercase tracking-widest mb-4">
                Working Days
              </label>
              <div className="flex gap-2 flex-wrap">
                {DAYS_OF_WEEK.map(day => (
                  <button
                    key={day.id}
                    onClick={() => toggleDay(day.id)}
                    className={`px-4 py-2 rounded-lg font-mono text-sm border transition-all ${
                      workingDays.includes(day.id)
                        ? 'bg-[var(--accent-lime)] border-[var(--accent-lime)] text-black font-bold'
                        : 'bg-[#1a1a1a] border-[#333] text-white hover:border-[#555]'
                    }`}
                  >
                    {day.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Working Hours */}
            <div>
              <label className="block text-xs font-bold text-[#a0a0a0] uppercase tracking-widest mb-4">
                Working Hours
              </label>
              <div className="flex items-center gap-4">
                <div className="flex-1 bg-[#1a1a1a] border border-[#333] rounded-lg p-2 focus-within:border-[var(--accent-lime)] transition-colors relative">
                  <label className="text-[10px] uppercase text-[#a0a0a0] font-bold px-2">Start</label>
                  <select
                    value={startHour}
                    onChange={(e) => setStartHour(Number(e.target.value))}
                    className="w-full bg-transparent text-white font-mono p-2 pr-8 outline-none appearance-none cursor-pointer"
                  >
                    {Array.from({ length: 24 }).map((_, i) => (
                      <option key={i} value={i} className="bg-[#141414]">
                        {i.toString().padStart(2, '0')}:00
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="absolute right-3 bottom-4 text-[#888] pointer-events-none" />
                </div>

                <span className="text-[#888] font-mono">to</span>

                <div className="flex-1 bg-[#1a1a1a] border border-[#333] rounded-lg p-2 focus-within:border-[var(--accent-lime)] transition-colors relative">
                  <label className="text-[10px] uppercase text-[#a0a0a0] font-bold px-2">End</label>
                  <select
                    value={endHour}
                    onChange={(e) => setEndHour(Number(e.target.value))}
                    className="w-full bg-transparent text-white font-mono p-2 pr-8 outline-none appearance-none cursor-pointer"
                  >
                    {Array.from({ length: 24 }).map((_, i) => (
                      <option key={i} value={i} className="bg-[#141414]">
                        {i.toString().padStart(2, '0')}:00
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="absolute right-3 bottom-4 text-[#888] pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-[#222]">
              <button
                onClick={handleSave}
                className="w-full py-4 bg-white text-black font-bold uppercase tracking-widest rounded-xl flex justify-center items-center space-x-2 hover:bg-[var(--accent-lime)] hover:shadow-[0_0_20px_var(--accent-lime)] transition-all transform active:scale-95"
              >
                <Save size={18} />
                <span>Save Settings</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
