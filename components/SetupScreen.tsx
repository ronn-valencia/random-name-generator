import React, { useState, useRef } from 'react';
import { ICONS } from '../constants';
import { Button } from './Button';

interface SetupScreenProps {
  onLoad: (names: string[]) => void;
}

interface ColumnData {
  index: number;
  header: string;
  preview: string[];
}

export const SetupScreen: React.FC<SetupScreenProps> = ({ onLoad }) => {
  const [input, setInput] = useState('');
  
  // File Upload State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showColumnSelector, setShowColumnSelector] = useState(false);
  const [detectedColumns, setDetectedColumns] = useState<ColumnData[]>([]);
  const [rawSheetData, setRawSheetData] = useState<any[][]>([]);
  const [fileName, setFileName] = useState('');

  const handleLoad = () => {
    const names = input
      .split('\n')
      .map(n => n.trim())
      .filter(n => n.length > 0);
    
    if (names.length > 0) {
      onLoad(names);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      if (!window.XLSX) {
        alert("System error: Script engine not loaded.");
        return;
      }

      try {
        const wb = window.XLSX.read(bstr, { type: 'array' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data: any[][] = window.XLSX.utils.sheet_to_json(ws, { header: 1 });

        if (data.length > 0) {
          const maxCols = data.reduce((max, row) => Math.max(max, row.length), 0);
          const columns: ColumnData[] = [];
          const headerRow = data[0];

          for (let i = 0; i < maxCols; i++) {
            const header = headerRow[i] ? String(headerRow[i]) : `Column ${i + 1}`;
            const preview = data.slice(1, 5)
              .map(row => row[i])
              .filter(cell => cell !== undefined && cell !== null && String(cell).trim() !== '')
              .slice(0, 3)
              .map(String);

            if (preview.length > 0) {
              columns.push({ index: i, header, preview });
            }
          }

          if (columns.length === 0) {
            alert("No cast members found in this script.");
            return;
          }

          setDetectedColumns(columns);
          setRawSheetData(data);
          setShowColumnSelector(true);
        }
      } catch (err) {
        console.error(err);
        alert("Failed to read script. Please check your file.");
      }
    };
    
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  const handleColumnSelect = (colIndex: number) => {
    const newNames = rawSheetData.slice(1)
      .map(row => row[colIndex])
      .filter(cell => cell !== undefined && cell !== null && String(cell).trim() !== '')
      .map(String);

    if (newNames.length > 0) {
      setInput(prev => {
        const separator = prev.trim().length > 0 ? '\n' : '';
        return prev + separator + newNames.join('\n');
      });
    }

    setShowColumnSelector(false);
    setRawSheetData([]);
  };

  const count = input.split('\n').filter(n => n.trim().length > 0).length;

  return (
    <>
      <div className="flex flex-col items-center justify-center h-screen w-full p-6 max-w-4xl mx-auto animate-in fade-in zoom-in duration-700">
        <div className="mb-10 text-center space-y-4">
          {/* Subtitle */}
          <p className="text-theatre-gold/80 uppercase tracking-[0.4em] text-xs md:text-sm font-bold flex items-center justify-center gap-4">
             <span className="w-12 h-[1px] bg-theatre-gold"></span>
             BROADWAY NIGHTS
             <span className="w-12 h-[1px] bg-theatre-gold"></span>
          </p>
          
          {/* Main Title - Updated for TPI */}
          <div className="relative">
            <h1 className="font-serif text-5xl md:text-7xl font-black text-theatre-gold tracking-tight drop-shadow-[0_4px_0_rgba(127,29,29,1)] uppercase leading-tight">
              2025 Tech & Ops<br />
              <span className="text-4xl md:text-6xl text-white">Year End Party</span>
            </h1>
          </div>
        </div>

        <div className="w-full relative group max-w-2xl flex flex-col">
          {/* Decorative Frame */}
          <div className="absolute -inset-2 border-2 border-theatre-gold/30 rounded-xl pointer-events-none"></div>
          <div className="absolute -inset-1 border border-theatre-red/50 rounded-lg pointer-events-none"></div>

          {/* Text Area Container */}
          <div className="relative bg-theatre-dark/90 backdrop-blur-sm border border-theatre-gold/50 rounded-lg p-2 flex flex-col shadow-2xl">
            
            {/* Toolbar */}
            <div className="flex justify-end p-2 border-b border-theatre-gold/20 mb-2 bg-black/20">
               <input 
                 type="file" 
                 accept=".csv, .xlsx, .xls" 
                 ref={fileInputRef} 
                 className="hidden" 
                 onChange={handleFileUpload}
               />
               <button 
                 onClick={() => fileInputRef.current?.click()}
                 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-theatre-gold hover:text-white transition-colors px-3 py-1.5 rounded border border-theatre-gold/30 hover:bg-theatre-gold/20"
               >
                 <ICONS.FileSpreadsheet size={14} />
                 Load Script
               </button>
            </div>

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="CASTING CALL...&#10;(Enter names here)"
              className="w-full h-64 bg-theatre-black/80 text-theatre-cream p-6 font-serif text-xl focus:outline-none focus:ring-1 focus:ring-theatre-gold rounded resize-none placeholder-theatre-gold/30 leading-relaxed"
              spellCheck={false}
            />
          </div>
        </div>

        <div className="w-full max-w-2xl mt-6 flex items-center justify-between text-theatre-gold/60 font-serif text-sm">
          <div className="flex items-center gap-2">
            <ICONS.Users size={16} />
            <span className="tracking-widest">{count} AUDITIONERS READY</span>
          </div>
        </div>

        <div className="mt-8 w-full max-w-md">
          <Button 
            fullWidth 
            variant="danger" 
            onClick={handleLoad} 
            disabled={count === 0}
            className="shadow-[0_10px_30px_rgba(127,29,29,0.5)] border-2 border-theatre-gold"
          >
            <ICONS.Ticket size={20} className="text-theatre-gold" />
            <span className="text-theatre-gold">RAISE THE CURTAIN</span>
          </Button>
        </div>
      </div>

      {/* Column Selection Modal */}
      {showColumnSelector && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/95 backdrop-blur-md" onClick={() => setShowColumnSelector(false)}></div>
          
          <div className="relative w-full max-w-3xl bg-theatre-dark border-2 border-theatre-gold rounded-lg shadow-[0_0_50px_rgba(251,191,36,0.2)] p-6 md:p-8 animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center mb-6 border-b border-theatre-gold/30 pb-4">
              <div>
                <h3 className="text-2xl font-serif font-bold text-theatre-gold mb-1">Select Cast Column</h3>
                <p className="text-theatre-cream/60 text-sm">Which column contains the names?</p>
              </div>
              <button onClick={() => setShowColumnSelector(false)} className="text-theatre-red hover:text-white transition-colors">
                <ICONS.X size={24} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[60vh] overflow-y-auto pr-2 no-scrollbar">
              {detectedColumns.map((col) => (
                <button
                  key={col.index}
                  onClick={() => handleColumnSelect(col.index)}
                  className="flex flex-col text-left bg-black/40 border border-theatre-gold/30 hover:border-theatre-gold hover:bg-theatre-gold/10 rounded p-4 transition-all group"
                >
                  <div className="flex items-center justify-between w-full mb-3">
                    <span className="text-xs font-serif text-theatre-gold/50 uppercase tracking-widest">Col {String.fromCharCode(65 + col.index)}</span>
                    <ICONS.ChevronRight size={16} className="text-theatre-gold opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                  </div>
                  
                  <div className="font-bold font-serif text-lg text-white mb-3 truncate w-full border-b border-white/10 pb-2">
                    {col.header}
                  </div>

                  <div className="space-y-1">
                    {col.preview.map((item, idx) => (
                      <div key={idx} className="text-sm text-gray-400 truncate font-sans">
                        {item}
                      </div>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};