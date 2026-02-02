
import React from 'react';
import { ProjectSettings } from '../types';
import { COLORS } from '../constants';
import { HelpCircle, ChevronDown, Sliders, ToggleLeft, ToggleRight } from 'lucide-react';

interface SettingsPanelProps {
  settings: ProjectSettings;
  onChange: (s: ProjectSettings) => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ settings, onChange }) => {
  const update = (key: keyof ProjectSettings, value: any) => {
    onChange({ ...settings, [key]: value });
  };

  const Toggle = ({ active, onToggle, label }: { active: boolean, onToggle: () => void, label: string }) => (
    <div className="flex items-center justify-between py-2">
      <span className="text-xs text-gray-400">{label}</span>
      <button onClick={onToggle} className="text-gray-400 hover:text-white transition-colors">
        {active ? <ToggleRight size={24} className="text-blue-400" /> : <ToggleLeft size={24} />}
      </button>
    </div>
  );

  return (
    <div className="w-72 h-full border-l flex flex-col" style={{ backgroundColor: COLORS.panel, borderColor: COLORS.border }}>
      <div className="p-4 border-b flex items-center gap-2 font-medium text-xs text-gray-400 uppercase tracking-widest" style={{ borderColor: COLORS.border }}>
        <Sliders size={14} /> Run Settings
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div>
          <label className="text-[11px] font-semibold text-gray-500 uppercase block mb-2">Model</label>
          <div className="relative group">
            <select 
              value={settings.model}
              onChange={(e) => update('model', e.target.value)}
              className="w-full bg-[#1e1e1f] border border-[#303134] rounded px-3 py-2 text-sm appearance-none focus:outline-none focus:border-blue-500"
            >
              <option value="gemini-3-pro-preview">Gemini 3 Pro</option>
              <option value="gemini-3-flash-preview">Gemini 3 Flash</option>
              <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-[11px] font-semibold text-gray-500 uppercase">Temperature</label>
              <span className="text-xs font-mono text-blue-400">{settings.temperature}</span>
            </div>
            <input 
              type="range" min="0" max="2" step="0.1" 
              value={settings.temperature}
              onChange={(e) => update('temperature', parseFloat(e.target.value))}
              className="w-full accent-blue-500 h-1 bg-[#303134] rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-[11px] font-semibold text-gray-500 uppercase">Max Output</label>
              <span className="text-xs font-mono text-blue-400">{settings.maxTokens}</span>
            </div>
            <input 
              type="range" min="1024" max="16384" step="1024" 
              value={settings.maxTokens}
              onChange={(e) => update('maxTokens', parseInt(e.target.value))}
              className="w-full accent-blue-500 h-1 bg-[#303134] rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>

        <div className="pt-4 border-t" style={{ borderColor: COLORS.border }}>
          <label className="text-[11px] font-semibold text-gray-500 uppercase block mb-2">Capabilities</label>
          <Toggle 
            label="Structured Output" 
            active={settings.structuredOutput} 
            onToggle={() => update('structuredOutput', !settings.structuredOutput)} 
          />
          <Toggle 
            label="Google Search" 
            active={settings.grounding} 
            onToggle={() => update('grounding', !settings.grounding)} 
          />
          <Toggle 
            label="Code Execution" 
            active={settings.codeExecution} 
            onToggle={() => update('codeExecution', !settings.codeExecution)} 
          />
        </div>

        <div className="pt-4 border-t" style={{ borderColor: COLORS.border }}>
          <label className="text-[11px] font-semibold text-gray-500 uppercase block mb-3">Safety Controls</label>
          <div className="p-3 bg-white/5 rounded border border-white/10 text-[10px] text-gray-400">
            Safety settings are currently set to "Harassment: Filter None". Change these in advanced settings.
          </div>
        </div>
      </div>

      <div className="p-4 border-t" style={{ borderColor: COLORS.border }}>
        <button className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded transition-colors uppercase tracking-widest">
          Get Code
        </button>
      </div>
    </div>
  );
};

export default SettingsPanel;
