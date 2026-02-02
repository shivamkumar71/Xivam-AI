
export const COLORS = {
  background: '#0b0b0b',
  panel: '#131314',
  elevated: '#1e1e1f',
  border: '#303134',
  textPrimary: '#e3e3e3',
  textMuted: '#9aa0a6',
  accent: '#8ab4f8',
  danger: '#ff6b6b',
  success: '#39d98a',
  warning: '#ffd166'
};

export const DEFAULT_SETTINGS = {
  model: 'gemini-3-pro-preview',
  temperature: 0.7,
  maxTokens: 16384, // Increased from 8192 to prevent truncation
  topP: 0.95,
  structuredOutput: true,
  grounding: false,
  codeExecution: true
};

export const SUGGESTIONS = [
  "E-commerce Dashboard",
  "React Portfolio",
  "Expense Tracker",
  "Task Management App",
  "AI Chatbot UI"
];
