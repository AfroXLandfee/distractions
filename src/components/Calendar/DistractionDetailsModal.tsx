import { format } from 'date-fns';
import { X, Clock, User, AlertCircle } from 'lucide-react';
import type { Distraction } from '../../db/database';

interface DistractionDetailsModalProps {
  distraction: Distraction;
  onClose: () => void;
}

export function DistractionDetailsModal({ distraction, onClose }: DistractionDetailsModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div 
        className="w-full max-w-md bg-[#141414] border-2 rounded-xl shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden relative transform transition-all duration-300 scale-100"
        style={{ borderColor: distraction.color }}
      >
        <div 
          className="absolute top-0 left-0 w-full h-2 opacity-80"
          style={{ backgroundColor: distraction.color, boxShadow: `0 0 20px ${distraction.color}` }}
        />
        
        <div className="p-8">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-3xl font-bold font-display uppercase tracking-widest text-white mb-1">Details</h2>
              <p className="text-sm font-mono text-[#a0a0a0]">Review where your time went.</p>
            </div>
            <button 
              onClick={onClose}
              className="text-[#a0a0a0] hover:text-white transition-colors bg-[#1e1e1e] p-2 rounded-full border border-[#333] hover:border-[#555]"
            >
              <X size={20} />
            </button>
          </div>

          <div className="space-y-6">
            <div className="p-4 bg-[#1a1a1a] border border-[#222] rounded-lg">
              <label className="flex items-center space-x-2 text-xs font-bold text-[#a0a0a0] uppercase tracking-widest mb-2">
                <User size={14} style={{ color: distraction.color }} />
                <span>Who / What</span>
              </label>
              <div className="text-xl font-bold text-white font-mono break-words">
                {distraction.who}
              </div>
            </div>

            <div className="p-4 bg-[#1a1a1a] border border-[#222] rounded-lg">
              <label className="flex items-center space-x-2 text-xs font-bold text-[#a0a0a0] uppercase tracking-widest mb-2">
                <AlertCircle size={14} style={{ color: distraction.color }} />
                <span>Reason</span>
              </label>
              <div className="text-sm text-white font-mono leading-relaxed whitespace-pre-wrap break-words break-all overflow-y-auto max-h-48 custom-scrollbar">
                {distraction.why}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-[#1a1a1a] border border-[#222] rounded-lg">
                <label className="flex items-center space-x-2 text-xs font-bold text-[#a0a0a0] uppercase tracking-widest mb-2">
                  <Clock size={14} style={{ color: distraction.color }} />
                  <span>When</span>
                </label>
                <div className="text-sm font-bold text-white font-mono">
                  {format(distraction.when, 'MMM d, yyyy')}
                  <br/>
                  <span style={{ color: distraction.color }}>{format(distraction.when, 'HH:mm')}</span>
                </div>
              </div>

              <div className="p-4 bg-[#1a1a1a] border border-[#222] rounded-lg">
                <label className="flex items-center space-x-2 text-xs font-bold text-[#a0a0a0] uppercase tracking-widest mb-2">
                  <Clock size={14} style={{ color: distraction.color }} />
                  <span>Duration</span>
                </label>
                <div className="text-3xl font-display font-bold text-white">
                  {distraction.duration} <span className="text-sm text-[#a0a0a0] font-mono">min</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
