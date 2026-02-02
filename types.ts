
export enum AppMode {
  CHAT = 'CHAT',
  BUILD = 'BUILD',
  REALTIME = 'REALTIME',
  LIBRARY = 'LIBRARY'
}

export interface User {
  name: string;
  email: string;
}

export interface FileEntry {
  path: string;
  content: string;
  operation: 'create' | 'update' | 'delete';
}

export interface Attachment {
  name: string;
  mimeType: string;
  data: string; // base64
  size: number;
}

export interface ProjectVersion {
  id: string;
  timestamp: number;
  files: Record<string, string>;
  summary: string;
  author: 'user' | 'ai';
  isAutoFixed?: boolean;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  lastEdited: number;
  mode: AppMode;
  files: Record<string, string>;
  versions: ProjectVersion[];
  promptHistory: string[];
  settings: ProjectSettings;
  deployedUrl?: string;
}

export interface ProjectSettings {
  model: string;
  temperature: number;
  maxTokens: number;
  topP: number;
  structuredOutput: boolean;
  grounding: boolean;
  codeExecution: boolean;
}

export interface DetectedIntent {
  productType: string;
  coreFocus: string;
  complexity: 'Low' | 'Medium' | 'High';
}

export interface AIResponse {
  action: 'build' | 'update' | 'fix' | 'explain';
  summary: string;
  intent: DetectedIntent;
  architectNote: string;
  plan: string[];
  files: FileEntry[];
  suggestedActions: string[];
  warnings?: string[];
}

export interface ExecutionEvent {
  type: 'INIT' | 'PROMPT_RECEIVED' | 'WORKSPACE_SCAN' | 'INTENT_ANALYSIS' | 'PLAN_CREATED' | 'ARCHITECTURE_SELECTED' | 'FILE_TARGETING' | 'PATCH_GENERATION' | 'PATCH_APPLIED' | 'VALIDATION' | 'ADJUSTMENT' | 'COMPLETE';
  message: string;
  timestamp: number;
}

export interface ChatHistoryItem {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  status?: 'idle' | 'thinking' | 'building' | 'healing' | 'error';
  intent?: DetectedIntent;
  architectNote?: string;
  plan?: string[];
  executionEvents?: ExecutionEvent[];
  step?: number;
  files?: FileEntry[];
  suggestedActions?: string[];
  timestamp: number;
  duration?: number;
  modelUsed?: string;
  attachments?: any[];
}
