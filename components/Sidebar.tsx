
import React from 'react';
import { AppMode, Project } from '../types';
import { 
  MessageSquare, 
  Layers, 
  Zap, 
  Library, 
  Plus, 
  Settings as SettingsIcon,
  Search,
  ChevronRight
} from 'lucide-react';
import { COLORS } from '../constants';

interface SidebarProps {
  currentMode: AppMode;
  onModeChange: (mode: AppMode) => void;
  recentProjects: Project[];
  onProjectClick: (p: Project) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  currentMode, 
  onModeChange, 
  recentProjects,
  onProjectClick
}) => {
  const modes = [
    { id: AppMode.CHAT, icon: MessageSquare, label: 'Chat' },
    { id: AppMode.BUILD, icon: Layers, label: 'Build' },
    { id: AppMode.REALTIME, icon: Zap, label: 'Realtime' },
    { id: AppMode.LIBRARY, icon: Library, label: 'Library' },
  ];

  return (
    <div className="w-64 h-full border-r flex flex-col" style={{ backgroundColor: COLORS.panel, borderColor: COLORS.border }}>
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-blue-500 flex items-center justify-center text-[10px] font-bold">X</div>
          <span className="font-semibold text-sm tracking-tight">XIVAM AI</span>
        </div>
      </div>

      <div className="px-3 mb-6">
        <button className="w-full py-2 px-3 flex items-center gap-2 rounded-lg transition-all hover:bg-white/5 border border-white/10 group">
          <Plus size={16} className="text-blue-400" />
          <span className="text-sm font-medium">New project</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 space-y-1">
        <div className="px-2 py-1 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Workspace</div>
        {modes.map((mode) => (
          <button
            key={mode.id}
            onClick={() => onModeChange(mode.id)}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
              currentMode === mode.id ? 'bg-blue-500/10 text-blue-400' : 'text-gray-400 hover:bg-white/5'
            }`}
          >
            <mode.icon size={18} />
            <span className="text-sm font-medium">{mode.label}</span>
          </button>
        ))}

        <div className="mt-8 px-2 py-1 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Recent</div>
        <div className="space-y-0.5">
          {recentProjects.map((p) => (
            <button
              key={p.id}
              onClick={() => onProjectClick(p)}
              className="w-full flex items-center gap-2 px-3 py-1.5 rounded-md text-sm text-gray-400 hover:bg-white/5 group"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-gray-600 group-hover:bg-blue-400" />
              <span className="truncate flex-1 text-left">{p.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-3 border-t" style={{ borderColor: COLORS.border }}>
        <button className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-gray-400 hover:bg-white/5">
          <SettingsIcon size={18} />
          <span className="text-sm font-medium">Settings</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
