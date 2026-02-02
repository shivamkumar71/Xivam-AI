
import React, { useState, useMemo } from 'react';
import { 
  X, 
  ChevronDown, 
  FileCode,
  AlertCircle,
  Clock
} from 'lucide-react';
import { ProjectVersion, Project } from '../types';

interface VersionHistoryOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project;
  onRestore: (version: ProjectVersion) => void;
}

const VersionHistoryOverlay: React.FC<VersionHistoryOverlayProps> = ({ 
  isOpen, 
  onClose, 
  project, 
  onRestore 
}) => {
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(
    project.versions.length > 0 ? project.versions[project.versions.length - 1].id : null
  );
  const [showDropdown, setShowDropdown] = useState(false);

  const sortedVersions = useMemo(() => {
    return [...project.versions].sort((a, b) => b.timestamp - a.timestamp);
  }, [project.versions]);

  const selectedVersion = useMemo(() => {
    return sortedVersions.find(v => v.id === selectedVersionId) || null;
  }, [sortedVersions, selectedVersionId]);

  // Utility to calculate relative time
  const getTimeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  // Determine file status (Added, Modified, Removed) compared to current live project
  const getFileStatus = (path: string, versionFiles: Record<string, string>) => {
    const liveFiles = project.files;
    const versionContent = versionFiles[path];
    const liveContent = liveFiles[path];

    if (liveContent === undefined && versionContent !== undefined) return 'Removed'; 
    if (liveContent !== undefined && versionContent === undefined) return 'Added'; 
    if (liveContent !== versionContent) return 'Modified';
    return 'Not modified';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300" 
        onClick={onClose} 
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-4xl bg-[#1e1e1e] border border-[#3c4043] rounded-xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex flex-col">
            <h2 className="text-lg font-medium text-[#e3e3e3]">Restore app to previous version</h2>
            {selectedVersion && (
              <span className="text-xs text-gray-500 flex items-center gap-1.5 mt-0.5">
                <Clock size={12} />
                Snapshot taken {getTimeAgo(selectedVersion.timestamp)}
              </span>
            )}
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-[#3c4043] rounded-full text-gray-400 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-6 pb-6 flex flex-col gap-6">
          {/* Version Selector Dropdown */}
          <div className="relative">
            <button 
              onClick={() => setShowDropdown(!showDropdown)}
              className="w-full bg-[#2d2e30] hover:bg-[#35363a] border border-[#3c4043] rounded-2xl px-5 py-4 flex items-center justify-between text-left transition-all"
            >
              <div className="flex flex-col truncate pr-4">
                <span className="text-sm text-gray-200 truncate">
                  {selectedVersion ? `Code assistant changes for: ${selectedVersion.summary}` : "Select a version"}
                </span>
              </div>
              <ChevronDown size={18} className={`text-gray-400 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
            </button>

            {showDropdown && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowDropdown(false)} />
                <div className="absolute top-full left-0 right-0 mt-2 bg-[#2d2e30] border border-[#3c4043] rounded-xl shadow-2xl z-20 max-h-60 overflow-y-auto overflow-x-hidden py-2 animate-in slide-in-from-top-2 duration-200">
                  {sortedVersions.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => {
                        setSelectedVersionId(v.id);
                        setShowDropdown(false);
                      }}
                      className={`w-full text-left px-5 py-3 text-sm transition-colors ${
                        selectedVersionId === v.id ? 'bg-[#3b82f6]/10 text-blue-400' : 'text-gray-400 hover:bg-[#3c4043] hover:text-white'
                      }`}
                    >
                      <div className="flex justify-between items-center gap-4">
                        <span className="truncate flex-1">{v.summary}</span>
                        <span className="text-[10px] text-gray-500 shrink-0 font-bold uppercase tracking-tight">
                          {getTimeAgo(v.timestamp)}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* File List */}
          <div className="bg-[#131314] border border-[#3c4043] rounded-xl overflow-hidden flex flex-col">
            <div className="max-h-[360px] overflow-y-auto">
              {selectedVersion && Object.keys(selectedVersion.files).length > 0 ? (
                <div className="divide-y divide-[#3c4043]">
                  {Object.keys(selectedVersion.files).sort().map((path) => {
                    const status = getFileStatus(path, selectedVersion.files);
                    return (
                      <div 
                        key={path}
                        className="flex items-center justify-between px-6 py-4 hover:bg-[#1e1e1e] transition-colors group cursor-default"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <FileCode size={16} className={status === 'Not modified' ? 'text-gray-600' : 'text-blue-500'} />
                          <span className={`text-sm truncate font-mono ${status === 'Not modified' ? 'text-gray-500' : 'text-gray-200 font-medium'}`}>
                            {path}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 shrink-0">
                          <span className={`text-xs font-bold uppercase tracking-tight ${
                            status === 'Not modified' ? 'text-gray-600' : 
                            status === 'Modified' ? 'text-blue-400' :
                            status === 'Added' ? 'text-green-400' : 'text-red-400'
                          }`}>
                            {status}
                          </span>
                          <ChevronDown size={16} className="text-gray-600 group-hover:text-gray-400 transition-colors" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-12 text-center text-gray-500">
                  <AlertCircle size={32} className="mx-auto mb-4 opacity-20" />
                  <p className="text-sm">No files found in this version.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#1e1e1e] border-t border-[#3c4043] flex items-center justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-6 py-2.5 text-sm font-medium text-white hover:bg-[#3c4043] rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={() => {
              if (selectedVersion) {
                onRestore(selectedVersion);
                onClose();
              }
            }}
            disabled={!selectedVersion}
            className="px-6 py-2.5 bg-[#e3e3e3] hover:bg-white disabled:bg-[#3c4043] disabled:text-gray-600 text-[#1e1e1e] text-sm font-medium rounded-lg transition-all active:scale-95 shadow-lg"
          >
            Restore to version
          </button>
        </div>
      </div>
    </div>
  );
};

export default VersionHistoryOverlay;
