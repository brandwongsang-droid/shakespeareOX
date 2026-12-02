import React, { useState } from 'react';
import { FileItem } from '../types';

const INITIAL_FILES: FileItem[] = [
  { id: '1', name: 'Documents', type: 'folder', icon: 'bi-folder-fill', modified: '2025-03-01' },
  { id: '2', name: 'Flight_Logs', type: 'folder', icon: 'bi-folder-fill', modified: '2025-03-05' },
  { id: '3', name: 'System_Config.yaml', type: 'file', icon: 'bi-file-earmark-code', modified: '2025-03-08', size: '12 KB' },
  { id: '4', name: 'Avatar.png', type: 'file', icon: 'bi-file-earmark-image', modified: '2025-02-15', size: '2.4 MB' },
  { id: '5', name: 'Telemetry_Dump_001.bin', type: 'file', icon: 'bi-file-earmark-binary', modified: '2025-03-10', size: '145 MB' },
];

const FileExplorer: React.FC = () => {
  const [currentPath, setCurrentPath] = useState(['Home']);
  const [files, setFiles] = useState<FileItem[]>(INITIAL_FILES);
  const [selection, setSelection] = useState<string | null>(null);

  const handleOpenFolder = (folder: FileItem) => {
    if (folder.type === 'folder') {
      setCurrentPath(prev => [...prev, folder.name]);
      // Mocking different files in different folders
      setFiles([
        { id: Math.random().toString(), name: 'Backups', type: 'folder', icon: 'bi-folder-fill', modified: '2025-03-01' },
        { id: Math.random().toString(), name: 'secret_plans.pdf', type: 'file', icon: 'bi-file-earmark-pdf', modified: '2025-03-10', size: '4.2 MB' },
      ]);
    }
  };

  const handleGoBack = () => {
    if (currentPath.length > 1) {
      setCurrentPath(prev => prev.slice(0, -1));
      setFiles(INITIAL_FILES);
    }
  };

  const createFolder = () => {
    const newFolder: FileItem = {
      id: Date.now().toString(),
      name: 'New Folder',
      type: 'folder',
      icon: 'bi-folder-plus',
      modified: new Date().toISOString().split('T')[0]
    };
    setFiles(prev => [...prev, newFolder]);
  };

  return (
    <div className="flex h-full bg-[#0f172a] text-slate-200 font-sans overflow-hidden">
      {/* Sidebar */}
      <div className="w-52 bg-slate-900/50 border-r border-white/5 p-4 flex flex-col gap-6 shrink-0">
        <div>
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Favorites</div>
          <div className="flex flex-col gap-1">
            <button className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium bg-blue-500/10 text-blue-400">
              <i className="bi bi-house-door"></i> Home
            </button>
            <button className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-400 hover:bg-white/5 transition-colors">
              <i className="bi bi-clock-history"></i> Recent
            </button>
            <button className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-400 hover:bg-white/5 transition-colors">
              <i className="bi bi-star"></i> Starred
            </button>
          </div>
        </div>

        <div>
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Vessels</div>
          <div className="flex flex-col gap-1">
            <button className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-400 hover:bg-white/5 transition-colors">
              <i className="bi bi-airplane-fill"></i> N-SHAKE-1
            </button>
            <button className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-400 hover:bg-white/5 transition-colors">
              <i className="bi bi-clouds-fill"></i> Cloud Storage
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Toolbar */}
        <div className="h-14 border-b border-white/5 px-6 flex items-center justify-between shrink-0 bg-slate-900/30 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <button onClick={handleGoBack} className="p-2 hover:bg-white/5 rounded-lg text-slate-400 disabled:opacity-30" disabled={currentPath.length === 1}>
              <i className="bi bi-chevron-left"></i>
            </button>
            <div className="flex items-center gap-2 text-sm">
              {currentPath.map((segment, i) => (
                <React.Fragment key={segment}>
                  {i > 0 && <span className="text-slate-600">/</span>}
                  <span className={i === currentPath.length - 1 ? 'text-white font-semibold' : 'text-slate-400'}>{segment}</span>
                </React.Fragment>
              ))}
            </div>
          </div>
          
          <div className="flex items-center gap-3">
             <button onClick={createFolder} className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-bold transition-all flex items-center gap-2">
                <i className="bi bi-folder-plus"></i> New Folder
             </button>
             <div className="h-4 w-px bg-white/10"></div>
             <div className="relative">
                <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs"></i>
                <input type="text" placeholder="Search files..." className="bg-white/5 border border-white/5 rounded-lg pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-blue-500 transition-all w-48" />
             </div>
          </div>
        </div>

        {/* File Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {files.map(file => (
              <div 
                key={file.id}
                onDoubleClick={() => handleOpenFolder(file)}
                onClick={() => setSelection(file.id)}
                className={`group flex flex-col items-center p-4 rounded-xl border transition-all cursor-pointer relative
                  ${selection === file.id ? 'bg-blue-500/20 border-blue-500/50' : 'bg-transparent border-transparent hover:bg-white/5 hover:border-white/10'}`}
              >
                <div className={`w-16 h-16 flex items-center justify-center text-4xl mb-3 transition-transform group-hover:scale-110
                  ${file.type === 'folder' ? 'text-blue-400' : 'text-slate-400'}`}>
                  <i className={`bi ${file.icon}`}></i>
                </div>
                <div className="text-xs font-medium text-slate-200 text-center line-clamp-2 px-1">{file.name}</div>
                {file.size && <div className="text-[10px] text-slate-500 mt-1">{file.size}</div>}
              </div>
            ))}
          </div>
        </div>

        {/* Footer / Info Bar */}
        <div className="h-8 border-t border-white/5 px-4 flex items-center justify-between text-[10px] text-slate-500 font-mono bg-slate-900/50">
           <span>{files.length} items</span>
           <span>Available: 1.2 TB / 2.0 TB</span>
        </div>
      </div>
    </div>
  );
};

export default FileExplorer;
