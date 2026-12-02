import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../types';
import { sendMessageToCoPilot } from '../services/geminiService';

interface CommsLogProps {
  messages: ChatMessage[];
  addMessage: (msg: ChatMessage) => void;
}

const CommsLog: React.FC<CommsLogProps> = ({ messages, addMessage }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    addMessage(userMsg);
    setInput('');
    setIsLoading(true);

    const responseText = await sendMessageToCoPilot(userMsg.text);

    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: responseText,
      timestamp: new Date()
    };

    addMessage(aiMsg);
    setIsLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSend();
  };

  const insertCommand = (cmd: string) => {
    setInput(cmd);
    inputRef.current?.focus();
  };

  return (
    <div className="flex flex-col h-full border-2 border-royal-gold/30 bg-slate-900/50 backdrop-blur-sm rounded-lg overflow-hidden relative">
        <div className="absolute top-0 left-0 bg-royal-gold/20 px-3 py-1 rounded-br-lg border-r border-b border-royal-gold/30 z-10">
        <h3 className="text-sm font-tech tracking-widest text-royal-gold">THE BARD'S LOG (COMMS)</h3>
      </div>
      
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 pt-12 space-y-4 font-body text-lg"
      >
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div 
              className={`max-w-[80%] p-3 border rounded-lg ${
                msg.role === 'user' 
                  ? 'border-royal-gold/50 bg-royal-gold/10 text-parchment text-right' 
                  : 'border-slate-500/50 bg-slate-800/50 text-parchment-dark italic'
              }`}
            >
              <p>{msg.text}</p>
              <span className="text-[10px] font-tech opacity-50 block mt-1 uppercase">
                {msg.role === 'user' ? 'Captain' : 'The Bard'} • {msg.timestamp.toLocaleTimeString()}
              </span>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-start animate-pulse">
            <div className="border border-slate-500/50 bg-slate-800/50 p-2 rounded-lg">
              <span className="text-royal-gold font-ornate">Scanning global frequencies...</span>
            </div>
          </div>
        )}
      </div>

      <div className="bg-deep-void/80 border-t border-royal-gold/30 p-2 flex flex-col gap-2">
        {/* Quick Commands */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button 
            onClick={() => insertCommand("Locate aircraft ")}
            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded text-[10px] text-cyan-400 font-mono whitespace-nowrap"
          >
            <i className="bi bi-radar mr-1"></i>LOCATE AC
          </button>
          <button 
            onClick={() => insertCommand("Find downed aircraft ")}
            className="px-2 py-1 bg-slate-800 hover:bg-red-900/30 border border-red-900/50 rounded text-[10px] text-red-400 font-mono whitespace-nowrap"
          >
            <i className="bi bi-exclamation-triangle mr-1"></i>EMERGENCY
          </button>
          <button 
            onClick={() => insertCommand("Last position ")}
            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded text-[10px] text-yellow-400 font-mono whitespace-nowrap"
          >
            <i className="bi bi-clock-history mr-1"></i>LAST POS
          </button>
        </div>

        <div className="flex gap-2">
            <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Speak thy mind, Captain..."
            className="flex-1 bg-slate-800 border border-royal-gold/30 text-parchment font-tech text-sm p-2 rounded focus:outline-none focus:border-royal-gold placeholder:text-slate-500"
            />
            <button
            onClick={handleSend}
            disabled={isLoading}
            className="bg-royal-gold/20 hover:bg-royal-gold/40 text-royal-gold border border-royal-gold px-4 py-2 rounded font-ornate tracking-wider transition-colors disabled:opacity-50"
            >
            SEND
            </button>
        </div>
      </div>
    </div>
  );
};

export default CommsLog;