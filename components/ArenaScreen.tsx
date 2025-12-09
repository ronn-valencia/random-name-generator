import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Contestant, Winner } from '../types';
import { Button } from './Button';
import { WinnerCircle } from './WinnerCircle';
import { ICONS, ANIMATION_DURATION_MS, BATCH_SPIN_DURATION_MS, BATCH_STEP_DELAY_MS, WINNER_DELAY_MS, CURTAIN_DURATION_MS } from '../constants';

// Declare canvas-confetti global
declare global {
  interface Window {
    confetti: any;
  }
}

interface ArenaScreenProps {
  contestants: Contestant[];
  winners: Winner[];
  onWinnerSelected: (winners: Contestant[]) => void;
  onReset: () => void;
}

export const ArenaScreen: React.FC<ArenaScreenProps> = ({ 
  contestants, 
  winners, 
  onWinnerSelected,
  onReset 
}) => {
  const [drawCount, setDrawCount] = useState<number>(1);
  const [curtainsOpen, setCurtainsOpen] = useState(false); // Default closed
  
  // Batch State
  const [batchWinners, setBatchWinners] = useState<Contestant[]>([]);
  
  const [displayParams, setDisplayParams] = useState({
    name: "PLACES...",
    isWinner: false,
    isSpinning: false,
    blur: false,
    scale: 1,
  });

  const [interactionDisabled, setInteractionDisabled] = useState(false);
  const spinRequestRef = useRef<number | null>(null);

  // Ensure drawCount is valid when contestants decrease
  useEffect(() => {
    if (drawCount > contestants.length && contestants.length > 0) {
      setDrawCount(contestants.length);
    } else if (contestants.length === 0 && drawCount > 0) {
      setDrawCount(1);
    }
  }, [contestants.length, drawCount]);

  const triggerConfetti = () => {
    if (window.confetti) {
      const duration = 3000;
      const end = Date.now() + duration;

      // Confetti Colors: Gold, Silver, Deep Red
      const colors = ['#fbbf24', '#ffffff', '#7f1d1d'];

      const frame = () => {
        window.confetti({
          particleCount: 5,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: colors,
          shapes: ['star']
        });
        window.confetti({
          particleCount: 5,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: colors,
          shapes: ['star']
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      frame();
    }
  };

  const handleMainAction = () => {
    if (displayParams.isWinner) {
      // RESET PHASE: Close Curtains -> Reset Data
      setCurtainsOpen(false);
      
      // Wait for curtain close to finish before resetting text
      setTimeout(() => {
        setDisplayParams({
          name: "PLACES...",
          isWinner: false,
          isSpinning: false,
          blur: false,
          scale: 1,
        });
        setBatchWinners([]);
      }, CURTAIN_DURATION_MS);
      return;
    }

    // DRAW PHASE: Open Curtains -> Start Sequence
    setInteractionDisabled(true);
    setCurtainsOpen(true);

    // Wait for curtains to open fully before starting spin
    setTimeout(() => {
      runBatchSequence();
    }, CURTAIN_DURATION_MS);
  };

  /**
   * spins for a duration updating the name randomly
   */
  const spinAnimation = (pool: Contestant[], duration: number) => {
    return new Promise<void>((resolve) => {
      const start = Date.now();
      
      const tick = () => {
        const now = Date.now();
        const progress = Math.min((now - start) / duration, 1);
        
        if (progress < 1) {
          const randomIdx = Math.floor(Math.random() * pool.length);
          setDisplayParams(prev => ({
            ...prev,
            isSpinning: true,
            isWinner: false,
            name: pool[randomIdx].name,
            blur: true,
            scale: 1
          }));
          spinRequestRef.current = requestAnimationFrame(tick);
        } else {
          if (spinRequestRef.current) cancelAnimationFrame(spinRequestRef.current);
          resolve();
        }
      };
      
      tick();
    });
  };

  const runBatchSequence = async () => {
    const results: Contestant[] = [];
    let currentPool = [...contestants];

    // Determine loop count
    const totalToDraw = drawCount;

    for (let i = 0; i < totalToDraw; i++) {
      // 1. Spin Animation (Fast for batch, Normal for single)
      const duration = totalToDraw > 1 ? BATCH_SPIN_DURATION_MS : ANIMATION_DURATION_MS;
      await spinAnimation(currentPool, duration);

      // 2. Select Winner
      const winnerIndex = Math.floor(Math.random() * currentPool.length);
      const winner = currentPool[winnerIndex];

      // 3. Show Winner on Reel (Spotlight moment)
      setDisplayParams(prev => ({
        ...prev,
        isSpinning: false,
        name: winner.name,
        blur: false,
        scale: 1.2
      }));

      // 4. Remove from local pool so they aren't picked again this batch
      currentPool.splice(winnerIndex, 1);

      // 5. Short Delay to read name
      await new Promise(r => setTimeout(r, BATCH_STEP_DELAY_MS));

      // 6. Add to Batch List (The Grid)
      results.push(winner);
      setBatchWinners([...results]);
    }

    // Sequence Complete
    triggerConfetti();
    setDisplayParams(prev => ({
      ...prev,
      isWinner: true,
      name: totalToDraw === 1 ? results[0].name : "CAST COMPLETE", // Reel Text at end
      scale: 1.5
    }));

    setTimeout(() => {
      onWinnerSelected(results);
      setInteractionDisabled(false);
    }, WINNER_DELAY_MS);
  };

  useEffect(() => {
    return () => {
      if (spinRequestRef.current) cancelAnimationFrame(spinRequestRef.current);
    };
  }, []);

  const handleDrawCountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value);
    if (!isNaN(val) && val > 0 && val <= contestants.length) {
      setDrawCount(val);
    } else if (val > contestants.length) {
      setDrawCount(contestants.length);
    }
  };

  // Helper for dynamic grid sizing
  const getGridClass = (count: number) => {
    if (count <= 4) return "grid-cols-2";
    if (count <= 9) return "grid-cols-3";
    return "grid-cols-4";
  };

  return (
    <div className="flex flex-col h-screen w-full max-w-6xl mx-auto p-4 md:p-8 relative">
      
      {/* Header / HUD */}
      <div className="flex justify-between items-start w-full z-10">
        <div className="flex flex-col gap-2">
          {/* Reset Control */}
          <button onClick={onReset} className="flex items-center gap-2 text-theatre-gold/60 hover:text-theatre-gold transition-colors text-xs uppercase tracking-wider font-serif">
            <ICONS.RefreshCw size={14} /> Clear Stage
          </button>
          
          {/* Draw Count Config */}
          <div className="flex items-center gap-2 bg-theatre-black/80 border border-theatre-gold/30 rounded p-1.5 backdrop-blur-sm">
             <span className="text-xs text-theatre-gold uppercase font-bold pl-1 tracking-widest font-serif">Cast Size:</span>
             <input 
               type="number" 
               min="1" 
               max={contestants.length || 1}
               value={drawCount}
               onChange={handleDrawCountChange}
               disabled={interactionDisabled || displayParams.isSpinning || contestants.length === 0}
               className="w-12 bg-transparent text-center font-serif font-bold text-theatre-cream focus:outline-none border-b border-theatre-gold focus:border-white"
             />
          </div>
        </div>
        
        <div className="bg-theatre-dark border-2 border-theatre-gold px-6 py-2 rounded-lg shadow-[0_0_15px_rgba(251,191,36,0.3)]">
          <div className="text-[10px] text-theatre-gold uppercase tracking-[0.2em] mb-1 text-center">Remaining Talent</div>
          <div className="text-3xl font-black text-white font-serif text-center tabular-nums">
            {contestants.length.toString().padStart(3, '0')}
          </div>
        </div>
      </div>

      {/* Main Stage (Center) */}
      <div className="flex-1 flex flex-col items-center justify-center relative my-8 w-full z-0 perspective-[1000px]">
        
        {/* Stage Container */}
        <div className="relative w-full max-w-5xl h-[400px] md:h-[500px] border-t-8 border-x-8 border-theatre-dark bg-theatre-black shadow-2xl overflow-hidden rounded-t-lg flex flex-col">
            
            {/* STAGE CONTENT LAYER */}
            <div className="absolute inset-0 z-0 p-4 flex flex-col">
                
                {/* 1. Batch Winners Grid (Collected at Top) */}
                {batchWinners.length > 0 && (
                  <div className={`relative z-10 w-full max-h-[50%] flex flex-wrap justify-center gap-2 md:gap-4 overflow-y-auto no-scrollbar transition-all duration-500 p-2`}>
                    {batchWinners.map((w, idx) => (
                      <div 
                        key={w.id} 
                        className="animate-zoom-in bg-theatre-gold text-theatre-black px-3 py-1 md:px-4 md:py-2 rounded font-bold font-serif shadow-lg flex items-center gap-2 border border-white"
                        style={{ animationDelay: '0ms' }} // Immediate appear
                      >
                         <ICONS.Zap size={12} className="fill-black" />
                         <span className="uppercase text-xs md:text-sm tracking-wider">{w.name}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* 2. The Reel (Center Stage) */}
                {/* If single winner found, or spinning, or batch complete but still showing context */}
                <div className="flex-1 flex items-center justify-center relative">
                   
                    {/* Spotlight Overlay - Only visible when winner found (step 3 of batch) or batch done */}
                    {displayParams.isWinner && !displayParams.isSpinning && (
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.2)_0%,transparent_70%)] animate-spotlight-fall z-0 pointer-events-none"></div>
                    )}
                    {/* Beam */}
                    {displayParams.isWinner && !displayParams.isSpinning && (
                         <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[200px] h-full bg-gradient-to-b from-white/20 to-transparent blur-xl origin-top animate-spotlight-fall"></div>
                    )}

                    {/* The Text */}
                    <h2 
                      className={`
                        text-center select-none break-words max-w-full uppercase font-serif z-10 transition-all duration-100
                        ${displayParams.blur ? 'blur-[2px] opacity-80 scale-95 text-theatre-cream' : 'blur-0 opacity-100'}
                        ${displayParams.isWinner ? 'text-theatre-gold scale-110' : 'text-white'}
                        ${!displayParams.isWinner && !displayParams.isSpinning ? 'text-theatre-gold/20' : ''}
                        ${drawCount > 1 ? 'text-4xl md:text-6xl' : 'text-5xl md:text-7xl lg:text-9xl'} 
                      `}
                      style={{
                        textShadow: displayParams.isWinner 
                          ? '0 0 20px #fbbf24, 0 4px 0 #7f1d1d' 
                          : '0 4px 0 #333'
                      }}
                    >
                      {displayParams.name}
                    </h2>
                </div>
            </div>

            {/* Stage Floor (at bottom of stage) */}
            <div className="absolute bottom-0 w-full h-16 bg-wood origin-bottom transform-gpu z-0" style={{ transform: 'rotateX(45deg)' }}></div>

            {/* CURTAINS */}
            <div 
                className={`absolute top-0 left-0 h-full w-1/2 bg-theatre-red bg-velvet curtain-shadow z-20 transition-transform ease-in-out border-r-4 border-theatre-dark/50`}
                style={{ 
                    transitionDuration: `${CURTAIN_DURATION_MS}ms`,
                    transform: curtainsOpen ? 'translateX(-100%)' : 'translateX(0)' 
                }}
            ></div>
            <div 
                className={`absolute top-0 right-0 h-full w-1/2 bg-theatre-red bg-velvet curtain-shadow z-20 transition-transform ease-in-out border-l-4 border-theatre-dark/50`}
                style={{ 
                    transitionDuration: `${CURTAIN_DURATION_MS}ms`,
                    transform: curtainsOpen ? 'translateX(100%)' : 'translateX(0)' 
                }}
            ></div>
        </div>

        {/* The Control (Overlaying stage slightly) */}
        <div className="relative z-30 -mt-10">
             <Button 
                variant={displayParams.isWinner ? "primary" : "danger"} 
                className={`w-72 h-20 text-2xl rounded active:translate-y-[2px] transition-all shadow-2xl border-4 ${displayParams.isWinner ? 'text-theatre-black bg-theatre-gold border-white' : 'border-theatre-gold text-white'}`}
                onClick={handleMainAction}
                disabled={(!displayParams.isWinner && contestants.length === 0) || interactionDisabled}
             >
                {displayParams.isSpinning 
                  ? 'AUDITIONING...' 
                  : displayParams.isWinner 
                    ? 'NEXT ACT' 
                    : !curtainsOpen ? 'START SHOW' : drawCount > 1 ? `CAST ${drawCount} STARS` : 'CAST A STAR'}
             </Button>
        </div>

      </div>

      {/* Footer / Winners */}
      <div className="w-full relative z-10">
        <WinnerCircle winners={winners} />
      </div>
    </div>
  );
};