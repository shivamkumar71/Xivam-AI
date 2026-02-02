
import React from 'react';
import { CheckCircle2, Circle, Loader2, AlertCircle, ShieldAlert } from 'lucide-react';

interface PlanActivityProps {
  plan: string[];
  currentStep: number;
  status: 'idle' | 'thinking' | 'building' | 'healing' | 'error';
  summary?: string;
}

const PlanActivity: React.FC<PlanActivityProps> = ({ plan, currentStep, status, summary }) => {
  if (status === 'idle' && !plan.length) return null;

  return (
    <div className="space-y-4">
      {status === 'healing' && (
        <div className="bg-amber-500/10 p-4 rounded-2xl border border-amber-500/30 text-sm text-amber-500 font-bold flex items-center gap-4 animate-in zoom-in-95">
           <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center animate-pulse">
              <ShieldAlert size={20} />
           </div>
           <div className="flex-1">
              <p className="uppercase tracking-widest text-[10px] mb-1">Self-Healing System Active</p>
              <p className="text-xs font-mono text-amber-600 opacity-80">Detecting bug & generating fix...</p>
           </div>
        </div>
      )}

      {summary && (
        <div className={`p-3 rounded-xl border text-sm font-mono ${status === 'healing' ? 'bg-amber-500/5 border-amber-500/20 text-amber-600' : 'bg-[#1e1e1f] border-[#303134] text-gray-300'}`}>
           {summary}
        </div>
      )}

      <div className="space-y-2">
        {plan.map((step, idx) => {
          const isFile = step.includes('.') && (step.includes('/') || step.endsWith('.ts') || step.endsWith('.tsx'));
          
          return (
            <div key={idx} className="flex items-center justify-between group">
              <span className={`text-sm ${idx <= currentStep ? (status === 'healing' ? 'text-amber-600' : 'text-gray-400') : 'text-gray-600'} ${isFile ? 'font-mono' : ''}`}>
                {step}
              </span>
              <div className="flex-shrink-0 ml-3">
                {idx < currentStep ? (
                  <CheckCircle2 size={16} className={status === 'healing' ? 'text-amber-500' : 'text-green-500'} />
                ) : idx === currentStep ? (
                  <Loader2 size={16} className={`${status === 'healing' ? 'text-amber-400' : 'text-blue-400'} animate-spin`} />
                ) : (
                  <Circle size={16} className="text-gray-700" />
                )}
              </div>
            </div>
          );
        })}
        {status === 'thinking' && plan.length === 0 && (
          <div className="flex items-center gap-3 text-gray-500 text-sm">
            <Loader2 size={16} className="animate-spin text-blue-400" />
            Analyzing workspace...
          </div>
        )}
      </div>
    </div>
  );
};

export default PlanActivity;
