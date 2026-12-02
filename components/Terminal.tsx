import React, { useState, useEffect, useRef } from 'react';
import { Search, ArrowDown, Trash2, Sliders, History, Terminal as TerminalIcon } from 'lucide-react';

const Terminal: React.FC = () => {
  const [output, setOutput] = useState<string[]>([
    "ShakespeareOS Kernel v2.4.0 initialized...",
    "Loading diagnostic modules...",
    "Checking software integrity...",
    "[OK] Bootloader signature verified.",
    "[OK] Kernel image hash matches.",
    "System ready. Awaiting input."
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>(["help", "status", "verify"]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [tempInput, setTempInput] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const endRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only auto-scroll to bottom if they aren't reading old logs upper-wards
    if (!showScrollBottom) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [output]);

  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    // Show trailing bottom scroll button if distance is significant
    const isFar = scrollHeight - scrollTop - clientHeight > 80;
    setShowScrollBottom(isFar);
  };

  const scrollToBottom = () => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
    setShowScrollBottom(false);
  };

  const escapeRegExp = (str: string) => {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  };

  const highlightMatch = (text: string, search: string) => {
    if (!search.trim()) return <span>{text}</span>;
    try {
      const escaped = escapeRegExp(search);
      const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
      return (
        <>
          {parts.map((part, i) => 
            part.toLowerCase() === search.toLowerCase() ? (
              <mark key={i} className="bg-yellow-500/30 text-yellow-200 px-0.5 rounded border border-yellow-500/20 font-bold select-all">{part}</mark>
            ) : (
              <span key={i}>{part}</span>
            )
          )}
        </>
      );
    } catch (err) {
      return <span>{text}</span>;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const cmd = input.trim();
      const newOutput = [...output, `> ${input}`];
      
      // Implement simple command handling
      if (cmd === 'help') {
        newOutput.push("Available commands: help, status, verify, history, sandbox [profile], stress [--neural], clear");
      } else if (cmd === 'status') {
        newOutput.push("System Status: NOMINAL");
        newOutput.push("CPU Load: 12%");
        newOutput.push("Memory: 4.2GB / 64GB");
      } else if (cmd === 'verify') {
        newOutput.push("Running integrity check...");
        newOutput.push("Scanning file system...");
        newOutput.push("[SUCCESS] All modules verified against secure ledger.");
      } else if (cmd === 'history') {
        if (history.length === 0) {
          newOutput.push("Command history list is empty.");
        } else {
          newOutput.push("Session Command History Registry:");
          history.forEach((h, idx) => {
            newOutput.push(`  ${idx + 1}: ${h}`);
          });
        }
      } else if (cmd.startsWith('sandbox')) {
        newOutput.push(`Initializing secure sandbox for profile: ${cmd.split(' ')[1] || 'default'}...`);
        newOutput.push("Environment isolated (seL4). Ready for testing.");
      } else if (cmd === 'stress --neural') {
        newOutput.push("INITIATING NEURAL NETWORK STRESS TEST...");
        newOutput.push("Allocating tensors...");
        for (let i = 0; i < 10; i++) {
          newOutput.push(`[EPOCH ${i}] Loss: ${(Math.random() * 0.5).toFixed(4)} | Accuracy: ${(0.8 + Math.random() * 0.1).toFixed(4)}`);
        }
        newOutput.push("WARNING: GPU TEMPERATURE EXCEEDING 85°C");
        newOutput.push("[SUCCESS] AI Core Validation Complete.");
      } else if (cmd === 'clear') {
        setOutput([]);
        setInput("");
        setHistoryIndex(-1);
        setTempInput("");
        return;
      } else if (cmd === "") {
        // Just empty enter spacer
      } else {
        newOutput.push(`Command not found: ${cmd}`);
      }

      if (cmd !== "") {
        setHistory(prev => {
          if (prev.length > 0 && prev[prev.length - 1] === cmd) {
            return prev;
          }
          return [...prev, cmd];
        });
      }

      setOutput(newOutput);
      setInput("");
      setHistoryIndex(-1);
      setTempInput("");
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      
      let nextIndex = historyIndex;
      if (historyIndex === -1) {
        setTempInput(input);
        nextIndex = history.length - 1;
      } else if (historyIndex > 0) {
        nextIndex = historyIndex - 1;
      }
      
      setHistoryIndex(nextIndex);
      setInput(history[nextIndex]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;
      
      if (historyIndex === history.length - 1) {
        setHistoryIndex(-1);
        setInput(tempInput);
      } else {
        const nextIndex = historyIndex + 1;
        setHistoryIndex(nextIndex);
        setInput(history[nextIndex]);
      }
    } else if (e.key === 'Escape') {
      setInput("");
      setHistoryIndex(-1);
      setTempInput("");
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInput(val);
    if (historyIndex === -1) {
      setTempInput(val);
    }
  };

  const handleClearOutput = () => {
    setOutput([]);
    scrollToBottom();
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 border-2 border-slate-800 font-mono text-sm rounded-xl overflow-hidden shadow-2xl relative">
      
      {/* Title bar / Controls */}
      <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 text-slate-400 text-xs flex justify-between items-center select-none shrink-0 border-slate-800">
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span className="font-extrabold uppercase tracking-widest text-[10.5px]">TS DIAGNOSTIC TERMINAL</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowSearch(!showSearch)}
            className={`p-1 rounded hover:bg-slate-800 cursor-pointer ${showSearch ? 'text-cyan-400 bg-slate-800' : 'text-slate-400 hover:text-slate-200'}`}
            title="Search searchlog matches"
          >
            <Search className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleClearOutput}
            className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-rose-400 cursor-pointer"
            title="Clear entire log"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <div className="flex items-center gap-1.5 bg-slate-950/60 px-2 py-0.5 rounded border border-white/5 text-[9.5px]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
            <span>SECURE</span>
          </div>
        </div>
      </div>

      {/* Advanced search ribbon */}
      {showSearch && (
        <div className="bg-slate-900 border-b border-slate-800 px-3 py-1.5 flex items-center gap-2 select-none animate-fadeIn shrink-0">
          <Search className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Regex/substring match highlighter..."
            className="flex-1 bg-transparent border-none outline-none text-xs text-white placeholder-slate-600 font-mono"
            autoFocus
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="text-[9.5px] border border-white/5 px-2 py-0.5 rounded bg-slate-950 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              RESET
            </button>
          )}
          <button
            onClick={() => {
              setShowSearch(false);
              setSearchTerm("");
            }}
            className="text-[9.5px] font-bold text-slate-500 hover:text-cyan-400 font-mono px-1 cursor-pointer"
          >
            HIDE
          </button>
        </div>
      )}

      {/* Core Terminal log scrolling segment */}
      <div 
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 p-4 overflow-y-auto text-cyan-400 select-text cursor-text bg-gradient-to-b from-slate-950 to-slate-950/90 leading-relaxed font-mono text-[12px]"
      >
        {output.length > 0 ? (
          output.map((line, i) => (
            <div key={i} className="mb-1 opacity-90 whitespace-pre-wrap select-text break-all">
              {highlightMatch(line, searchTerm)}
            </div>
          ))
        ) : (
          <div className="h-full flex flex-col justify-center items-center text-slate-600 border border-dashed border-white/5 rounded-lg select-none py-12">
            <Sliders className="w-8 h-8 opacity-20 mb-2 text-cyan-500" />
            <span className="text-xs font-bold font-mono">Terminal buffer cleared</span>
            <span className="text-[10px] mt-1 text-slate-500 uppercase tracking-widest font-mono">Ready to process incoming signals</span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Floating back-to-bottom pointer */}
      {showScrollBottom && (
        <button
          onClick={scrollToBottom}
          className="absolute bottom-16 right-5 px-3 py-1.5 bg-cyan-950 text-cyan-400 border border-cyan-500/20 hover:border-cyan-500/40 hover:bg-cyan-900 rounded-lg text-[10px] font-bold font-mono tracking-wider shadow-xl flex items-center gap-1.5 cursor-pointer hover:text-white transition-all duration-200 hover:scale-102"
        >
          <ArrowDown className="w-3 h-3 text-cyan-400 animate-bounce" />
          LOGS UNVIEWED (SCROLL)
        </button>
      )}

      {/* Mini terminal usage footer */}
      <div className="bg-slate-900/45 px-4 py-1 text-[9px] text-slate-500 font-mono border-t border-slate-900 select-none flex justify-between items-center whitespace-nowrap">
        <div className="flex gap-3">
          <span className="text-slate-600">SHORTCUTS:</span>
          <span>▲▼ History</span>
          <span>ESC Draft reset</span>
          {showSearch && <span>CTRL+F Highlight</span>}
        </div>
        <div className="flex items-center gap-1">
          <History className="w-3 h-3 text-slate-600" />
          <span>{history.length} COMMANDS SECURED</span>
        </div>
      </div>

      {/* Active input row */}
      <div className="p-3 bg-slate-950 border-t border-slate-900 flex gap-2 items-center">
        <span className="text-cyan-400 font-extrabold select-none flex gap-1 items-center font-mono">
          <span>&gt;</span>
        </span>
        <input 
          type="text" 
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder='Type a command (e.g., "help", "status")...'
          className="flex-1 bg-transparent border-none outline-none text-white font-mono text-xs placeholder-slate-705"
          autoFocus
        />
        {input && (
          <span className="text-[9.5px] text-slate-500 bg-slate-900 px-1.5 py-0.5 rounded font-bold font-mono tracking-wider select-none animate-fadeIn">
            PRESS ENTER
          </span>
        )}
      </div>

    </div>
  );
};

export default Terminal;
