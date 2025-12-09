import React from 'react';
import { Winner } from '../types';
import { ICONS } from '../constants';

interface WinnerCircleProps {
  winners: Winner[];
}

export const WinnerCircle: React.FC<WinnerCircleProps> = ({ winners }) => {
  if (winners.length === 0) return null;

  return (
    <div className="w-full mt-8 border-t-2 border-theatre-red/50 pt-8 bg-gradient-to-b from-black/40 to-transparent p-6 rounded-t-xl">
      <div className="flex items-center justify-center gap-4 mb-8 text-theatre-gold">
        <div className="h-[2px] w-12 bg-theatre-gold/50"></div>
        <ICONS.Clapperboard size={24} className="fill-theatre-red/20" />
        <h3 className="text-2xl font-serif font-black uppercase tracking-[0.2em] text-theatre-cream drop-shadow-md">
          The Cast List
        </h3>
        <ICONS.Clapperboard size={24} className="fill-theatre-red/20" />
        <div className="h-[2px] w-12 bg-theatre-gold/50"></div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {winners.map((winner, index) => (
          <div 
            key={winner.id}
            className="flex items-center gap-3 bg-theatre-black border border-theatre-gold/30 p-4 rounded animate-in slide-in-from-bottom-4 fade-in duration-500 hover:border-theatre-gold hover:bg-theatre-red/20 transition-all group shadow-lg"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            {/* Star Icon */}
            <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-theatre-gold text-theatre-black font-bold rounded-full border-2 border-white group-hover:scale-110 transition-transform">
              <ICONS.Zap size={16} fill="currentColor" />
            </div>
            
            <div className="flex flex-col overflow-hidden">
               <span className="font-serif font-bold text-lg truncate text-theatre-cream group-hover:text-theatre-gold transition-colors tracking-wide">
                 {winner.name}
               </span>
               <span className="text-[10px] text-theatre-gold/60 uppercase tracking-widest">
                 Role Confirmed
               </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};