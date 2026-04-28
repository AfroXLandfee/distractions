import { useState } from 'react';
import { X, Clock, User, AlertCircle } from 'lucide-react';
import { db } from '../../db/database';
import { DateTimePicker } from './DateTimePicker';

interface LogDistractionFormProps {
  onClose: () => void;
}

const NEON_COLORS = [
  'var(--accent-lime)',
  'var(--accent-pink)',
  'var(--accent-cyan)',
  'var(--accent-purple)',
  'var(--accent-orange)'
];

export function LogDistractionForm({ onClose }: LogDistractionFormProps) {
  const [who, setWho] = useState('');
  const [why, setWhy] = useState('');
  
  // Format current datetime for datetime-local input
  const now = new Date();
  const tzOffset = now.getTimezoneOffset() * 60000; // offset in milliseconds
  const localISOTime = (new Date(now.getTime() - tzOffset)).toISOString().slice(0, 16);
  
  const [when, setWhen] = useState(localISOTime);
  const [duration, setDuration] = useState('15');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const distractionColor = NEON_COLORS[Math.floor(Math.random() * NEON_COLORS.length)];

    await db.distractions.add({
      who,
      why,
      when: new Date(when),
      duration: parseInt(duration, 10),
      color: distractionColor
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-md bg-[#141414] border border-[#222] rounded-xl shadow-2xl relative overflow-visible">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[var(--accent-lime)] via-[var(--accent-cyan)] to-[var(--accent-pink)] rounded-t-xl"></div>
        
        <div className="p-6">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold font-display uppercase tracking-wider text-white">Log Distraction</h2>
            <button 
              onClick={onClose}
              className="text-[#a0a0a0] hover:text-white transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="flex items-center space-x-2 text-sm font-bold text-[#a0a0a0] uppercase tracking-wide">
                <User size={16} className="text-[var(--accent-cyan)]" />
                <span>Who distracted you?</span>
              </label>
              <input
                type="text"
                required
                value={who}
                onChange={(e) => setWho(e.target.value)}
                placeholder="Name or App..."
                className="w-full bg-[#1e1e1e] border border-[#333] focus:border-[var(--accent-cyan)] focus:ring-1 focus:ring-[var(--accent-cyan)] outline-none rounded-lg p-3 text-white transition-all font-mono text-sm placeholder-[#555]"
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center space-x-2 text-sm font-bold text-[#a0a0a0] uppercase tracking-wide">
                <AlertCircle size={16} className="text-[var(--accent-pink)]" />
                <span>Why?</span>
              </label>
              <textarea
                required
                value={why}
                onChange={(e) => setWhy(e.target.value)}
                placeholder="Reason for distraction..."
                rows={3}
                className="w-full bg-[#1e1e1e] border border-[#333] focus:border-[var(--accent-pink)] focus:ring-1 focus:ring-[var(--accent-pink)] outline-none rounded-lg p-3 text-white transition-all font-mono text-sm placeholder-[#555] resize-none"
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center space-x-2 text-sm font-bold text-[#a0a0a0] uppercase tracking-wide">
                <Clock size={16} className="text-[var(--accent-lime)]" />
                <span>When?</span>
              </label>
              <DateTimePicker 
                value={when}
                onChange={setWhen}
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center space-x-2 text-sm font-bold text-[#a0a0a0] uppercase tracking-wide">
                <Clock size={16} className="text-[var(--accent-orange)]" />
                <span>Duration</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  required
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full bg-[#1e1e1e] border border-[#333] focus:border-[var(--accent-orange)] focus:ring-1 focus:ring-[var(--accent-orange)] outline-none rounded-lg p-3 text-white transition-all font-mono text-sm pr-12"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#555] font-mono text-sm">
                  min
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full mt-4 bg-white text-black font-bold uppercase tracking-widest py-4 rounded-lg hover:bg-[var(--accent-lime)] hover:shadow-[0_0_20px_var(--accent-lime)] transition-all duration-300 transform active:scale-95"
            >
              Log it
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
