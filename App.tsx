import React, { useState, useCallback } from 'react';
import { SetupScreen } from './components/SetupScreen';
import { ArenaScreen } from './components/ArenaScreen';
import { Contestant, Winner, ScreenState } from './types';

function App() {
  const [view, setView] = useState<ScreenState>('SETUP');
  const [contestants, setContestants] = useState<Contestant[]>([]);
  const [winners, setWinners] = useState<Winner[]>([]);

  const handleLoadNames = (names: string[]) => {
    const formattedContestants: Contestant[] = names.map((name, index) => ({
      id: `c-${Date.now()}-${index}`,
      name: name
    }));
    setContestants(formattedContestants);
    setView('ARENA');
  };

  const handleWinnerSelected = useCallback((newWinners: Contestant[]) => {
    if (newWinners.length === 0) return;

    // Remove from pool (filter out all selected IDs)
    const winnerIds = new Set(newWinners.map(w => w.id));
    setContestants(prev => prev.filter(c => !winnerIds.has(c.id)));
    
    // Add to winners circle
    const timestamp = new Date();
    const formattedWinners: Winner[] = newWinners.map(w => ({
      ...w,
      wonAt: timestamp
    }));
    
    // Add new winners to the top of the list
    setWinners(prev => [...formattedWinners, ...prev]); 
  }, []);

  const handleReset = () => {
    if (window.confirm("Are you sure you want to clear the stage? This will remove all auditions.")) {
      setContestants([]);
      setWinners([]);
      setView('SETUP');
    }
  };

  return (
    <div className="min-h-screen bg-theatre-black text-theatre-cream selection:bg-theatre-gold selection:text-theatre-black font-sans antialiased overflow-x-hidden relative">
      
      {/* Background: Broadway Stage Theme */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Radial Spotlight Background */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-theatre-red/30 via-theatre-black to-theatre-black"></div>
        
        {/* Top Spotlight Source */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[50vh] bg-gradient-to-b from-theatre-red/20 to-transparent blur-3xl opacity-50"></div>
        
        {/* Dust Motes / Sparkles */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10"></div>
        
        {/* Vignette Edges */}
        <div className="absolute inset-0 shadow-[inset_0_0_150px_rgba(0,0,0,0.9)]"></div>
      </div>

      <div className="relative z-10">
        {view === 'SETUP' ? (
          <SetupScreen onLoad={handleLoadNames} />
        ) : (
          <ArenaScreen 
            contestants={contestants} 
            winners={winners}
            onWinnerSelected={handleWinnerSelected}
            onReset={handleReset}
          />
        )}
      </div>
    </div>
  );
}

export default App;