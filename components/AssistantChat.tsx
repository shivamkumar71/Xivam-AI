
import React, { useEffect, useRef, useState } from 'react';
import { 
  ShieldAlert, 
  User as UserIcon, 
  ChevronRight,
  ChevronDown,
  Check,
  Zap,
  Clock,
  Cpu,
  Terminal,
  Activity,
  Target,
  Wand2,
  Code2,
  Loader2,
  Command,
  Hash
} from 'lucide-react';
import { ChatHistoryItem, ExecutionEvent } from '../types';

interface AssistantChatProps {
  history: ChatHistoryItem[];
}

const AssistantChat: React.FC<AssistantChatProps> = ({ history }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [expandedTraces, setExpandedTraces] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const toggleTrace = (id: string) => {
    setExpandedTraces(prev => ({ ...prev, [id]: !prev[id] }));
  };

  if (!history.length) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center opacity-40">
        <Activity size={48} className="text-blue-500 animate-pulse mb-6" />
        <h3 className="text-xs font-black uppercase tracking-[0.3em] mb-2 text-white">Console Idle</h3>
        <p className="text-[11px] text-gray-500 max-w-[200px] font-medium leading-relaxed">
          Waiting for system instruction. Describe your vision to begin architecting.
        </p>
      </div>
    );
  }

  const renderExecutionLog = (events: ExecutionEvent[]) => {
    return (
      <div className="bg-[#050505] border border-white/5 rounded-xl p-4 font-mono text-[10px] space-y-1.5 overflow-hidden">
        <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
          <div className="flex items-center gap-2 text-gray-500 uppercase tracking-widest font-black">
            <Command size={10} />
            <span>Execution Kernel Trace</span>
          </div>
          <div className="flex gap-1">
            <div className="w-2 h-2 rounded-full bg-red-500/20" />
            <div className="w-2 h-2 rounded-full bg-yellow-500/20" />
            <div className="w-2 h-2 rounded-full bg-green-500/20" />
          </div>
        </div>
        {events.map((event, i) => (
          <div key={i} className="flex gap-3 animate-in fade-in slide-in-from-left-1 duration-300">
            <span className="text-blue-500/40 shrink-0">[{new Date(event.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}]</span>
            <span className={`shrink-0 font-black ${
              event.type === 'COMPLETE' ? 'text-green-500' : 
              event.type === 'ADJUSTMENT' ? 'text-amber-500' : 'text-blue-400'
            }`}>
              {event.type}
            </span>
            <span className="text-gray-400 truncate">{event.message}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-10 pb-24 scrollbar-hide">
      {history.map((turn) => (
        <div key={turn.id} className="flex flex-col gap-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          {/* USER / SYSTEM ENTRY */}
          {turn.role === 'user' || turn.role === 'system' ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-xl border flex items-center justify-center ${
                  turn.role === 'system' ? 'bg-amber-500/10 border-amber-500/20 text-amber-500' : 'bg-[#1e1e1f] border-[#303134] text-gray-400'
                }`}>
                  {turn.role === 'system' ? <Terminal size={14} /> : <UserIcon size={16} />}
                </div>
                <div className="flex flex-col">
                  <span className={`text-[10px] font-black uppercase tracking-widest ${turn.role === 'system' ? 'text-amber-500' : 'text-gray-500'}`}>
                    {turn.role === 'system' ? 'System Interrupt' : 'User Instruction'}
                  </span>
                  <span className="text-[9px] text-gray-700 font-bold uppercase tracking-tighter">
                    {new Date(turn.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              </div>
              <div className="pl-11 pr-4">
                <p className={`text-sm leading-relaxed ${turn.role === 'system' ? 'text-amber-200/70 font-mono text-[12px]' : 'text-white'}`}>
                  {turn.content}
                </p>
              </div>
            </div>
          ) : (
            /* ASSISTANT EXECUTION CARD */
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-xl border flex items-center justify-center shadow-xl ${
                    turn.status === 'healing' ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' : 'bg-blue-600/10 border border-blue-500/30 text-blue-400'
                  }`}>
                    {turn.status === 'healing' ? <ShieldAlert size={16} /> : <Cpu size={16} />}
                  </div>
                  <div className="flex flex-col">
                    <span className={`text-[10px] font-black uppercase tracking-widest ${turn.status === 'healing' ? 'text-amber-400' : 'text-blue-500'}`}>
                      {turn.status === 'healing' ? 'Atomic Repair' : 'Execution Engine'}
                    </span>
                    <span className="text-[9px] text-gray-700 font-bold uppercase">
                      {turn.modelUsed ? turn.modelUsed.split('-').slice(0, 3).join(' ') : 'Gemini'}
                    </span>
                  </div>
                </div>
                {turn.duration && (
                  <div className="px-3 py-1 bg-[#131314] border border-[#303134] rounded-full text-[9px] font-mono text-gray-500 flex items-center gap-1.5">
                    <Clock size={10} /> {turn.duration.toFixed(1)}s
                  </div>
                )}
              </div>

              <div className="pl-11 space-y-4">
                {/* NEW EXECUTION LOG */}
                {turn.executionEvents && turn.executionEvents.length > 0 && renderExecutionLog(turn.executionEvents)}

                {/* INTENT DETECTION */}
                {turn.intent && (
                  <div className="bg-[#131314] border border-[#303134] rounded-2xl p-4 animate-in zoom-in-95 duration-500">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-500">
                        <Target size={12} className="text-blue-500" /> Intent Detection
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-tighter ${
                        turn.intent.complexity === 'High' ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'
                      }`}>
                        {turn.intent.complexity} complexity
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-[8px] text-gray-600 font-black uppercase">Type</span>
                        <p className="text-[11px] text-gray-300 font-bold">{turn.intent.productType}</p>
                      </div>
                      <div>
                        <span className="text-[8px] text-gray-600 font-black uppercase">Focus</span>
                        <p className="text-[11px] text-gray-300 font-bold">{turn.intent.coreFocus}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* ARCHITECT NOTE */}
                {turn.architectNote && (
                  <div className="relative group">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-2xl blur opacity-30" />
                    <div className="relative bg-[#0b0b0b] border border-[#303134] rounded-2xl p-4">
                      <div className="flex items-center gap-2 mb-1.5">
                        <Wand2 size={12} className="text-blue-400" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Architect rationale</span>
                      </div>
                      <p className="text-xs text-blue-100/70 italic leading-relaxed">
                        "{turn.architectNote}"
                      </p>
                    </div>
                  </div>
                )}

                {/* STATUS BAR */}
                <div className={`p-5 rounded-3xl border transition-all duration-500 ${
                  turn.status === 'thinking' ? 'bg-blue-500/5 border-blue-500/20' : 'bg-[#131314] border-[#303134]'
                }`}>
                  <div className="flex items-center gap-3">
                    {turn.status === 'thinking' ? <Loader2 size={18} className="animate-spin text-blue-500" /> : <Zap size={18} className="text-blue-500" />}
                    <p className="text-[13px] font-bold text-gray-200">{turn.content}</p>
                  </div>
                  
                  {turn.files && turn.files.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-[#303134] flex flex-wrap gap-2">
                      {turn.files.map((file, i) => (
                        <div key={i} className="flex items-center gap-1.5 px-2.5 py-1 bg-[#1e1e1f] border border-[#303134] rounded-lg group/file hover:border-blue-500/50 transition-all cursor-default">
                          <Code2 size={10} className="text-blue-400 group-hover/file:scale-110 transition-transform" />
                          <span className="text-[10px] font-mono text-gray-400 truncate max-w-[120px]">{file.path.split('/').pop()}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* EXECUTION PLAN TRACE */}
                {turn.plan && turn.plan.length > 0 && (
                  <div className="bg-[#0b0b0b] border border-[#303134] rounded-2xl overflow-hidden shadow-sm">
                    <button 
                      onClick={() => toggleTrace(turn.id)}
                      className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-all group"
                    >
                      <div className="flex items-center gap-2.5">
                        <Activity size={14} className="text-gray-600 group-hover:text-blue-400" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 group-hover:text-gray-300">
                          Execution plan trace
                        </span>
                      </div>
                      {expandedTraces[turn.id] ? <ChevronDown size={14} className="text-gray-600" /> : <ChevronRight size={14} className="text-gray-600" />}
                    </button>
                    {(expandedTraces[turn.id] || turn.status === 'thinking' || turn.status === 'building') && (
                      <div className="px-5 pb-5 space-y-3">
                        {turn.plan.map((step, sIdx) => {
                          const isActive = turn.step === sIdx;
                          const isComplete = (turn.step || 0) > sIdx;
                          return (
                            <div key={sIdx} className="flex items-center gap-4 animate-in slide-in-from-left-2 duration-300" style={{ animationDelay: `${sIdx * 50}ms` }}>
                              <div className="flex items-center justify-center shrink-0">
                                {isComplete ? (
                                  <Check size={10} className="text-green-500" strokeWidth={4} />
                                ) : isActive ? (
                                  <Loader2 size={10} className="text-blue-500 animate-spin" />
                                ) : (
                                  <div className="w-1.5 h-1.5 rounded-full bg-gray-800" />
                                )}
                              </div>
                              <span className={`text-[11px] font-medium tracking-tight ${
                                isComplete ? 'text-gray-500' : isActive ? 'text-white' : 'text-gray-700'
                              }`}>
                                {step}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* SMART ACTIONS */}
                {turn.suggestedActions && turn.status === 'idle' && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {turn.suggestedActions.map((action, aIdx) => (
                      <button 
                        key={aIdx} 
                        className="px-4 py-1.5 bg-[#1e1e1f] hover:bg-[#2a2a2c] border border-[#303134] rounded-full text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-white transition-all shadow-lg active:scale-95"
                      >
                        • {action}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default AssistantChat;
