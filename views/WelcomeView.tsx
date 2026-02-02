
import React, { useState, useRef } from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  Layout, 
  Zap, 
  ShieldCheck, 
  Clock, 
  Plus, 
  LogOut, 
  ChevronDown,
  Settings,
  AlertTriangle,
  CornerDownLeft,
  Paperclip,
  X,
  FolderOpen,
  Github,
  Twitter,
  Linkedin,
  Mail,
  ExternalLink,
  Globe,
  Terminal,
  Cpu
} from 'lucide-react';
import { SUGGESTIONS } from '../constants';
import { User, Project } from '../types';
import JSZip from 'jszip';

interface WelcomeViewProps {
  onStart: (prompt: string, existingProject?: any, startOptions?: { model?: string, attachments?: any[] }) => void;
  user: User | null;
  onLogout: () => void;
  onOpenAuth: () => void;
  recentProjects?: Project[];
}

const WelcomeView: React.FC<WelcomeViewProps> = ({ 
  onStart, 
  user, 
  onLogout, 
  onOpenAuth, 
  recentProjects = [] 
}) => {
  const [prompt, setPrompt] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [selectedModel, setSelectedModel] = useState('gemini-3-flash-preview');
  const [showModelMenu, setShowModelMenu] = useState(false);
  const [attachments, setAttachments] = useState<any[]>([]);
  const [isProcessingFiles, setIsProcessingFiles] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (prompt.trim() || attachments.length > 0) {
      onStart(prompt, undefined, { model: selectedModel, attachments });
    }
  };

  const handleFeelingLucky = () => {
    const luckyPrompts = [
      "Build a high-performance stock trading dashboard with real-time WebSockets",
      "Create a sleek SaaS landing page for an AI productivity tool",
      "Develop a full-stack task management system with drag-and-drop",
      "Architect a mobile-responsive e-commerce site for a luxury brand",
      "Build a collaborative whiteboarding app with React and Tailwind"
    ];
    const randomPrompt = luckyPrompts[Math.floor(Math.random() * luckyPrompts.length)];
    setPrompt(randomPrompt);
  };

  const processFile = (file: File): Promise<any> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        resolve({
          name: file.name,
          mimeType: file.type || 'application/octet-stream',
          data: e.target?.result as string,
          size: file.size
        });
      };
      reader.readAsDataURL(file);
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    if (files.length === 0) return;

    setIsProcessingFiles(true);
    const newAttachments: any[] = [];

    for (const file of files) {
      if (file.name.endsWith('.zip')) {
        try {
          const zip = await JSZip.loadAsync(file);
          const extractedCount = Object.keys(zip.files).filter(k => !(zip.files[k] as any).dir).length;
          newAttachments.push({
            name: file.name,
            mimeType: 'application/zip',
            data: await processFile(file).then(f => f.data),
            size: file.size,
            isProject: true,
            fileCount: extractedCount
          });
        } catch (err) {
          console.error("Failed to read ZIP", err);
        }
      } else {
        newAttachments.push(await processFile(file));
      }
    }

    setAttachments(prev => [...prev, ...newAttachments]);
    setIsProcessingFiles(false);
    if (e.target) e.target.value = '';
  };

  const handleFolderUpload = async (e: any) => {
    const files = Array.from(e.target.files || []) as File[];
    if (files.length === 0) return;

    setIsProcessingFiles(true);
    const firstPath = files[0].webkitRelativePath || '';
    const folderName = firstPath.split('/')[0] || 'Selected Folder';
    
    setAttachments(prev => [...prev, {
      name: folderName,
      mimeType: 'folder/directory',
      data: '', 
      size: files.reduce((acc, f) => acc + f.size, 0),
      isProject: true,
      fileCount: files.length,
      folderFiles: files 
    }]);

    setIsProcessingFiles(false);
    if (e.target) e.target.value = '';
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const displayProjects = [...recentProjects]
    .sort((a, b) => b.lastEdited - a.lastEdited)
    .slice(0, 4);

  // Fix: Safe access to user.name
  const firstName = user?.name ? user.name.trim().split(' ')[0] : 'User';

  const models = [
    { id: 'gemini-3-flash-preview', name: 'Gemini 3 Flash Preview' },
    { id: 'gemini-3-pro-preview', name: 'Gemini 3 Pro Preview' },
    { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash' }
  ];

  // Fix: Safe model name rendering
  const getSelectedModelLabel = () => {
    const model = models.find(m => m.id === selectedModel);
    if (!model) return 'Flash Preview';
    const parts = model.name.split(' ');
    return (parts[1] || '') + ' ' + (parts[2] || '');
  };

  return (
    <div className="h-screen w-full flex flex-col items-center bg-[#0b0b0b] relative overflow-y-auto overflow-x-hidden scroll-smooth scrollbar-hide">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[150px] rounded-full animate-pulse pointer-events-none" />
      <div className="absolute bottom-[-5%] right-[-5%] w-[30%] h-[30%] bg-indigo-600/10 blur-[150px] rounded-full pointer-events-none" />
      
      <nav className="w-full px-8 py-6 flex items-center justify-between relative z-20 flex-shrink-0 animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="flex items-center gap-3 group cursor-pointer">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-xl font-black text-white shadow-xl transition-transform group-hover:scale-110 duration-300">X</div>
          <span className="text-lg font-bold tracking-tight text-white group-hover:text-blue-400 transition-colors">Xivam AI</span>
        </div>
        <div className="flex items-center gap-6">
          <button className="hidden md:block text-xs font-black uppercase tracking-widest text-gray-400 hover:text-white transition-colors">Docs</button>
          
          {user ? (
            <div className="relative">
              <button onClick={() => setShowUserMenu(!showUserMenu)} className="flex items-center gap-3 px-5 py-2.5 bg-[#1e1e1f] hover:bg-[#303134] border border-[#303134] rounded-full text-sm font-bold transition-all hover:shadow-lg active:scale-95 group">
                <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center text-[10px] font-bold text-white shadow-lg">{firstName.charAt(0)}</div>
                <span className="text-gray-300">Hello {firstName}</span>
                <ChevronDown size={14} className={`text-gray-500 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
              </button>
              {showUserMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                  <div className="absolute top-full right-0 mt-3 w-56 bg-[#131314] border border-[#303134] rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] py-2 z-50 animate-in fade-in zoom-in-95 duration-200">
                    <div className="px-5 py-3 border-b border-[#303134] mb-2">
                       <p className="text-xs font-black text-white truncate uppercase tracking-tight">{user.name}</p>
                       <p className="text-[10px] text-gray-500 truncate mt-0.5">{user.email}</p>
                    </div>
                    <button onClick={onLogout} className="w-full flex items-center gap-4 px-5 py-3 text-xs font-bold text-red-400 hover:bg-red-500/5 transition-all"><LogOut size={16} /> Log Out</button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button onClick={onOpenAuth} className="px-6 py-2.5 bg-[#1e1e1f] hover:bg-blue-600 border border-[#303134] rounded-full text-xs font-black uppercase tracking-widest transition-all hover:shadow-[0_0_30px_rgba(37,99,235,0.2)] active:scale-95">Sign In</button>
          )}
        </div>
      </nav>

      <div className="w-full max-w-6xl px-6 pt-16 pb-12 flex flex-col items-center relative z-10 flex-shrink-0">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-[0.2em] mb-10 animate-in fade-in slide-in-from-bottom-2 duration-500">
          <Zap size={10} className="animate-pulse" /> Agentic Workspace Active
        </div>
        
        <h1 className="text-4xl md:text-7xl lg:text-8xl font-black tracking-tighter text-center text-white mb-8 leading-[1.0] max-w-5xl animate-in fade-in slide-in-from-bottom-4 duration-700">
          Build complex software <br className="hidden lg:block" /> at the speed of <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-indigo-600 animate-gradient-x">thought.</span>
        </h1>
        
        <p className="text-lg md:text-xl text-center text-gray-400 max-w-2xl mb-12 font-medium leading-relaxed animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-200">
          Xivam AI is a production-ready agentic workspace. Start with a prompt and watch the AI architect, build, and deploy multi-file apps.
        </p>

        <div className="w-full max-w-3xl relative animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-600/20 to-indigo-600/20 rounded-[1.5rem] blur-2xl pointer-events-none" />
          <div className="relative bg-[#131314] border border-[#303134] rounded-[1.5rem] shadow-2xl p-4 flex flex-col transition-all duration-500 focus-within:border-[#424242]">
            
            {(attachments.length > 0 || isProcessingFiles) && (
              <div className="flex flex-wrap gap-2 mb-3 px-2">
                {isProcessingFiles && (
                  <div className="flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/30 rounded-lg text-[10px] font-bold text-blue-400 animate-pulse">
                    <Zap size={10} className="animate-spin" />
                    <span>Processing...</span>
                  </div>
                )}
                {attachments.map((att, i) => (
                  <div key={i} className={`flex items-center gap-2 px-3 py-1 border rounded-lg text-[10px] font-bold animate-in zoom-in-95 ${att.isProject ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' : 'bg-[#1e1e1f] border-[#303134] text-blue-400'}`}>
                    {att.isProject ? <FolderOpen size={10} /> : <Paperclip size={10} />}
                    <span className="max-w-[120px] truncate">{att.name} {att.isProject && `(${att.fileCount} files)`}</span>
                    <button onClick={() => removeAttachment(i)} className="hover:text-red-400"><X size={10} /></button>
                  </div>
                ))}
              </div>
            )}

            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(); } }}
              placeholder="Describe your idea or upload a project folder to chat"
              className="w-full bg-transparent text-[#e3e3e3] text-lg px-2 py-2 placeholder:text-gray-600 focus:outline-none resize-none min-h-[60px] leading-relaxed"
            />
            
            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <button 
                    onClick={() => setShowModelMenu(!showModelMenu)}
                    className="flex items-center gap-2 px-4 py-2 bg-[#1e1e1f] hover:bg-[#2a2a2c] border border-[#303134] rounded-full text-xs font-bold text-gray-300 transition-all"
                  >
                    <Settings size={14} className="text-gray-500" />
                    Model: <span className="text-white">{getSelectedModelLabel()}</span>
                  </button>
                  {showModelMenu && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowModelMenu(false)} />
                      <div className="absolute bottom-full left-0 mb-2 w-56 bg-[#131314] border border-[#303134] rounded-2xl shadow-2xl py-2 z-50 animate-in slide-in-from-bottom-2">
                        {models.map(m => (
                          <button 
                            key={m.id}
                            onClick={() => { setSelectedModel(m.id); setShowModelMenu(false); }}
                            className={`w-full text-left px-5 py-2.5 text-xs font-bold transition-all ${selectedModel === m.id ? 'text-blue-400 bg-blue-500/5' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                          >
                            {m.name}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                <button title="Safety Config" className="p-2 text-gray-500 hover:text-white transition-colors">
                  <AlertTriangle size={18} />
                </button>
                <div className="flex items-center">
                  <button onClick={() => fileInputRef.current?.click()} title="Add Files / ZIP" className="p-2 text-gray-500 hover:text-white transition-colors">
                    <Paperclip size={18} />
                  </button>
                  <button onClick={() => folderInputRef.current?.click()} title="Upload Project Folder" className="p-2 text-gray-500 hover:text-white transition-colors">
                    <Plus size={20} />
                  </button>
                </div>
                
                <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" multiple accept=".zip,.pdf,.docx,.txt,.csv,.xlsx,.pptx,.png,.jpg,.jpeg,.webp" />
                <input 
                  type="file" 
                  ref={folderInputRef} 
                  onChange={handleFolderUpload} 
                  className="hidden" 
                  // @ts-ignore
                  webkitdirectory="" 
                  directory="" 
                  multiple 
                />
              </div>

              <div className="flex items-center gap-3">
                <button onClick={handleFeelingLucky} className="flex items-center gap-2 px-5 py-2.5 bg-[#1e1e1f] hover:bg-[#2a2a2c] text-sm font-bold text-white rounded-xl transition-all active:scale-95">
                  <Sparkles size={16} className="text-blue-400" />
                  I'm feeling lucky
                </button>
                <button onClick={() => handleSubmit()} disabled={!prompt.trim() && attachments.length === 0} className="flex items-center gap-2 px-6 py-2.5 bg-[#1e1e1f] hover:bg-blue-600 disabled:opacity-20 disabled:hover:bg-[#1e1e1f] border border-[#303134] text-sm font-bold text-white rounded-xl transition-all active:scale-95">
                  Build
                  <CornerDownLeft size={16} className="opacity-50" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="w-full max-w-3xl flex items-center gap-3 mt-4 overflow-x-auto scrollbar-hide py-2 animate-in fade-in duration-1000 delay-500">
          <span className="text-[9px] font-black text-gray-600 uppercase tracking-widest flex-shrink-0">Quick Start:</span>
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => setPrompt(`Build a ${s}`)} className="flex-shrink-0 text-[10px] font-bold text-gray-500 hover:text-white hover:bg-white/5 px-4 py-1.5 rounded-full border border-white/5 hover:border-white/10 transition-all">
              {s}
            </button>
          ))}
        </div>

        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-16 mt-20 mb-40 animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-500">
          <div className="space-y-6">
            <div className="flex items-center justify-between px-2">
              <h3 className="text-[11px] font-black text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2">
                <Clock size={12} className="text-blue-500" /> Active Workspaces
              </h3>
            </div>
            <div className="grid gap-4">
              {displayProjects.length > 0 ? (
                displayProjects.map((item) => (
                  <div key={item.id} onClick={() => onStart("", item)} className="group flex items-center justify-between p-6 bg-[#131314] border border-[#303134] rounded-3xl hover:bg-[#1e1e1f] hover:border-blue-500/40 hover:translate-y-[-4px] hover:shadow-[0_20px_50px_-15px_rgba(37,99,235,0.3)] transition-all cursor-pointer duration-500">
                    <div className="flex items-center gap-6">
                      <div className="w-14 h-14 rounded-2xl bg-[#1e1e1f] border border-[#303134] flex items-center justify-center text-gray-600 group-hover:text-blue-400 group-hover:bg-blue-500/10 transition-all"><Layout size={28} /></div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-base font-black text-white group-hover:text-blue-400 transition-colors uppercase tracking-tight truncate">{item.name}</h4>
                        <p className="text-[11px] font-bold text-gray-500 uppercase tracking-widest mt-1 opacity-60">{new Date(item.lastEdited).toLocaleDateString()} • {item.mode}</p>
                      </div>
                    </div>
                    <ArrowRight size={16} className="text-gray-700 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                  </div>
                ))
              ) : (
                <div className="p-10 border border-[#303134] border-dashed rounded-3xl text-center">
                  <p className="text-xs font-bold text-gray-600 uppercase tracking-widest">No saved projects yet</p>
                </div>
              )}
              <button onClick={() => onStart("")} className="group flex items-center justify-center gap-4 p-6 border-2 border-dashed border-[#303134] rounded-3xl text-gray-600 hover:text-white hover:border-gray-500 transition-all hover:bg-white/5 active:scale-[0.98]">
                <Plus size={20} className="group-hover:rotate-90 transition-transform duration-500" />
                <span className="text-sm font-bold uppercase tracking-widest">New Project</span>
              </button>
            </div>
          </div>

          <div className="space-y-12">
             <div className="px-2">
               <h3 className="text-[11px] font-black text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2">
                 <Sparkles size={12} className="text-blue-500" /> Advanced Capabilities
               </h3>
             </div>
             <div className="space-y-12">
                {[
                  { icon: Layout, title: "Multi-File Generation", desc: "Xivam AI architects complex systems across multiple directories, not just single files." },
                  { icon: Zap, title: "Self-Healing Sandbox", desc: "Integrated runtime that detects crashes and auto-generates fix patches instantly." },
                  { icon: ShieldCheck, title: "Enterprise Safety", desc: "High-tier safety controls and Google Search grounding for real-world accuracy." }
                ].map((feature, i) => (
                  <div key={i} className="flex gap-8 group">
                    <div className="flex-shrink-0 w-16 h-16 rounded-[1.5rem] bg-[#131314] border border-[#303134] flex items-center justify-center text-gray-400 group-hover:text-blue-400 group-hover:border-blue-500/30 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-xl"><feature.icon size={32} /></div>
                    <div>
                      <h4 className="text-lg font-black text-white uppercase tracking-tight mb-2">{feature.title}</h4>
                      <p className="text-sm text-gray-500 leading-relaxed font-medium">{feature.desc}</p>
                    </div>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </div>

      <footer className="w-full bg-[#0d0d0e] border-t border-[#1e1e1f] pt-20 pb-12 px-8 relative z-20 flex-shrink-0 animate-in fade-in duration-1000 delay-500">
        <div className="w-full flex flex-col items-center justify-center py-4 my-2 px-2">
          <span className="text-gray-400 text-sm font-semibold tracking-wide">© {new Date().getFullYear()} Xivam Ai. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
};

export default WelcomeView;
