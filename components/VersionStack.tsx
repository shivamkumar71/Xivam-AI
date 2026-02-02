
import React from 'react';
import { ProjectVersion } from '../types';
import { History, RotateCcw, GitBranch, ArrowRight } from 'lucide-react';

interface VersionStackProps {
  versions: ProjectVersion[];
  onRevert: (v: ProjectVersion) => void;
}

const VersionStack: React.FC<VersionStackProps> = ({ versions, onRevert }) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[11px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
          <History size={14} /> Version History
        </h3>
        <span className="text-[10px] text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded border border-blue-500/20">
          {versions.length} versions
        </span>
      </div>

      <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
        {[...versions].reverse().map((v, idx) => (
          <div 
            key={v.id}
            className="group relative bg-[#1e1e1f] border border-[#303134] p-3 rounded-lg hover:border-blue-500/50 transition-all cursor-default"
          >
            <div className="flex items-start justify-between mb-2">
              <span className="text-[10px] font-mono text-gray-500">v{versions.length - idx}</span>
              <span className="text-[10px] text-gray-500">{new Date(v.timestamp).toLocaleTimeString()}</span>
            </div>
            
            <p className="text-xs text-gray-300 line-clamp-2 mb-3 font-medium">
              {v.summary}
            </p>

            {v.isAutoFixed && (
              <div className="mb-3 px-2 py-1 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-[9px] rounded flex items-center gap-1.5 font-bold uppercase tracking-tight">
                <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse" />
                Auto-Healed Fix
              </div>
            )}

            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={() => onRevert(v)}
                className="flex-1 flex items-center justify-center gap-1.5 py-1.5 bg-[#303134] hover:bg-blue-600 text-[10px] font-bold rounded transition-colors"
              >
                <RotateCcw size={10} /> REVERT
              </button>
              <button className="p-1.5 bg-[#303134] hover:bg-[#3d3e41] rounded transition-colors">
                <GitBranch size={12} className="text-gray-400" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VersionStack;
