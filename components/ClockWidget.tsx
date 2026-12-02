import React, { useState, useEffect } from 'react';

export const ClockWidget: React.FC = () => {
  const [time, setTime] = useState(new Date());
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatLocalTime = (date: Date) => {
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
  };

  const formatZuluTime = (date: Date) => {
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
      timeZone: 'UTC'
    });
  };

  const getDayOfYear = (date: Date) => {
    const start = new Date(date.getFullYear(), 0, 0);
    const diff = date.getTime() - start.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.floor(diff / oneDay).toString().padStart(3, '0');
  };

  const getJulianDate = (date: Date) => {
    // Standard tactical day tracking format (YYDDD)
    const yy = date.getFullYear().toString().slice(-2);
    const ddd = getDayOfYear(date);
    return `${yy}${ddd}`;
  };

  const handleCopyTimestamp = () => {
    const localStr = time.toLocaleString();
    const unixVal = Math.floor(time.getTime() / 1000);
    const timestampStr = `LCL: ${localStr} | ZULU: ${formatZuluTime(time)} | UNIX: ${unixVal}`;
    navigator.clipboard.writeText(timestampStr).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div 
      id="tactical-clock-widget"
      onClick={handleCopyTimestamp}
      className="absolute top-4 right-4 z-0 pointer-events-auto bg-slate-950/70 hover:bg-slate-900/90 border border-emerald-500/20 hover:border-emerald-500/40 backdrop-blur-md px-4 py-3 rounded-2xl select-none transition-all duration-300 cursor-pointer shadow-lg shadow-black/40 group max-w-[240px] text-right font-mono"
      title="Click to copy full timestamp to clipboard"
    >
      {/* Top Header Tag */}
      <div className="flex items-center justify-between gap-4 text-[9px] text-emerald-500/60 font-bold mb-1 tracking-widest border-b border-emerald-500/10 pb-1 h-3.5">
        <div className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/80 animate-ping"></span>
          <span>SYS_TIME</span>
        </div>
        <div>
          {copied ? (
            <span className="text-cyan-400 font-extrabold animate-pulse uppercase tracking-normal">COPIED TO CLIPBOARD</span>
          ) : (
            <span>OFFSET: UTC{time.getTimezoneOffset() > 0 ? '-' : '+'}{Math.abs(Math.floor(time.getTimezoneOffset() / 60))}</span>
          )}
        </div>
      </div>

      {/* Primary Local Time */}
      <div className="text-xl font-normal text-emerald-400 tracking-wider flex items-baseline justify-end gap-1 font-mono">
        <span className="font-semibold text-2xl">{formatLocalTime(time)}</span>
        <span className="text-[10px] text-emerald-500/60 uppercase font-bold tracking-widest">LCL</span>
      </div>

      {/* secondary Zulu / UTC Time */}
      <div className="text-xs font-normal text-cyan-300/80 flex items-baseline justify-end gap-1 py-0.5 tracking-wider font-mono">
        <span className="font-medium text-sm">{formatZuluTime(time)}</span>
        <span className="text-[9px] text-cyan-500/50 uppercase font-bold tracking-widest">ZUL</span>
      </div>

      {/* Date & Calendar Telemetry */}
      <div className="flex justify-end gap-3.5 border-t border-emerald-500/10 pt-1.5 mt-1.5 text-[10px] text-slate-400">
        <div className="flex flex-col items-end">
          <span className="text-[8px] text-slate-500 uppercase tracking-widest leading-none">CALENDAR</span>
          <span className="font-semibold text-slate-300 uppercase mt-0.5 font-mono">
            {time.toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()}
          </span>
        </div>

        <div className="flex flex-col items-end border-l border-emerald-500/10 pl-3">
          <span className="text-[8px] text-slate-500 uppercase tracking-widest leading-none">TAC_DAY</span>
          <span className="font-semibold text-cyan-400 mt-0.5 font-mono">
            #{getJulianDate(time)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ClockWidget;
