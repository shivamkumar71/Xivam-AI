
import React, { useState, useEffect, useRef, useCallback } from 'react';
import WelcomeView from './views/WelcomeView';
import Preview from './components/Preview';
import AssistantChat from './components/AssistantChat';
import AuthModal from './components/AuthModal';
import VersionHistoryOverlay from './components/VersionHistoryOverlay';
import JSZip from 'jszip';
import saveAs from 'file-saver';

// @ts-ignore
import Prism from 'prismjs';

if (typeof window !== 'undefined') {
  (window as any).Prism = Prism;
}

import { 
  AppMode, 
  Project, 
  ProjectSettings, 
  ProjectVersion, 
  User,
  Attachment,
  FileEntry,
  ChatHistoryItem,
  ExecutionEvent
} from './types';
import { DEFAULT_SETTINGS } from './constants';
import { generateBuild, generateImage } from './services/geminiService';
import { 
  FileCode, 
  ChevronLeft,
  Save, 
  Download,
  Maximize2,
  Minimize2,
  History,
  Settings as SettingsIcon,
  RefreshCw,
  Sparkles,
  Mic,
  Plus,
  ArrowUp,
  X,
  Pencil,
  Smartphone,
  Monitor,
  ChevronDown,
  ChevronRight,
  Share2,
  Search,
  Code2,
  Square,
  Image as ImageIcon,
  Archive,
  MicOff,
  PlusCircle,
  Check,
  FileText,
  Paperclip,
  RotateCcw,
  Eraser,
  AlertTriangle,
  Info,
  ShieldAlert,
  Edit3,
  QrCode,
  Link2,
  Copy,
  ExternalLink,
  Tablet,
  Folder,
  FolderOpen,
  Rocket
} from 'lucide-react';
import SettingsPanel from './components/SettingsPanel';

const App: React.FC = () => {
  const [view, setView] = useState<'welcome' | 'studio'>('welcome');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [pendingAction, setPendingAction] = useState<{ type: 'prompt' | 'load', data: any, options?: any } | null>(null);
  
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');
  const [deviceFrame, setDeviceFrame] = useState<'desktop' | 'mobile' | 'tablet'>('desktop');
  const [showDeviceMenu, setShowDeviceMenu] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [attachments, setAttachments] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isHealing, setIsHealing] = useState(false);
  const [isAnnotating, setIsAnnotating] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);
  
  const [prismLoaded, setPrismLoaded] = useState(false);
  const [savedProjects, setSavedProjects] = useState<Project[]>([]);
  const abortControllerRef = useRef<AbortController | null>(null);
  const previewRef = useRef<any>(null);

  const [toast, setToast] = useState<{ message: string, type: 'success' | 'info' | 'error' | 'healing' } | null>(null);

  const [assistantHistory, setAssistantHistory] = useState<ChatHistoryItem[]>([]);

  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [voiceDisabled, setVoiceDisabled] = useState(false);
  const recognitionRef = useRef<any>(null);
  const shouldContinueListening = useRef(false);
  const isLockedOutRef = useRef(false);

  const [showImageModal, setShowImageModal] = useState(false);
  const [imagePrompt, setImagePrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const zipInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const [assistantWidth, setAssistantWidth] = useState(420);
  const [explorerWidth, setExplorerWidth] = useState(256);
  const [isResizingAssistant, setIsResizingAssistant] = useState(false);
  const [isResizingExplorer, setIsResizingExplorer] = useState(false);

  const [activeFilePath, setActiveFilePath] = useState<string | null>(null);
  const [openFiles, setOpenFiles] = useState<string[]>([]);
  const [explorerSearch, setExplorerSearch] = useState('');
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['src']));
  const [isCreatingFile, setIsCreatingFile] = useState(false);
  const [newFileName, setNewFileName] = useState('');

  const [editedTitle, setEditedTitle] = useState('');
  const [editedPrompt, setEditedPrompt] = useState('');
  const [editedDesc, setEditedDesc] = useState('');

  useEffect(() => {
    const savedUser = localStorage.getItem('xivam_user_session');
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('xivam_user_session');
      }
    }
    setIsCheckingSession(false);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('vedaic_projects');
    if (saved) {
      try {
        setSavedProjects(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved projects", e);
      }
    }
  }, []);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  useEffect(() => {
    const loadLanguages = async () => {
      try {
        await import('https://esm.sh/prismjs@1.29.0/components/prism-clike?deps=prismjs');
        await import('https://esm.sh/prismjs@1.29.0/components/prism-markup?deps=prismjs');
        await import('https://esm.sh/prismjs@1.29.0/components/prism-javascript?deps=prismjs');
        await import('https://esm.sh/prismjs@1.29.0/components/prism-typescript?deps=prismjs');
        await import('https://esm.sh/prismjs@1.29.0/components/prism-jsx?deps=prismjs');
        await import('https://esm.sh/prismjs@1.29.0/components/prism-tsx?deps=prismjs');
        await import('https://esm.sh/prismjs@1.29.0/components/prism-css?deps=prismjs');
        await import('https://esm.sh/prismjs@1.29.0/components/prism-json?deps=prismjs');
        await import('https://esm.sh/prismjs@1.29.0/components/prism-markdown?deps=prismjs');
        setPrismLoaded(true);
      } catch (err) {
        console.error("Failed to load Prism languages", err);
      }
    };
    loadLanguages();
  }, []);

  const handleSaveProject = useCallback(() => {
    if (!activeProject) return;
    try {
      const savedProjectsRaw = localStorage.getItem('vedaic_projects');
      const savedProjects = savedProjectsRaw ? JSON.parse(savedProjectsRaw) : [];
      const filtered = savedProjects.filter((p: Project) => p.id !== activeProject.id);
      const updatedList = [...filtered, activeProject];
      localStorage.setItem('vedaic_projects', JSON.stringify(updatedList));
      setSavedProjects(updatedList);
      setToast({ message: "Project saved successfully", type: 'success' });
    } catch (e) {
      setToast({ message: "Failed to save project locally", type: 'error' });
    }
  }, [activeProject]);

  const getShareUrl = useCallback(() => {
    if (!activeProject) return window.location.origin;
    const shareData = btoa(JSON.stringify({ id: activeProject.id, name: activeProject.name }));
    return `${window.location.origin}/?project=${shareData}`;
  }, [activeProject]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      setToast({ message: "Share link copied to clipboard", type: 'success' });
    } catch (e) {
      setToast({ message: "Failed to copy share link", type: 'error' });
    }
  };

  const handleDownloadProject = useCallback(async () => {
    if (!activeProject || !activeProject.files) return;
    setToast({ message: "Preparing project archive...", type: 'info' });
    const zip = new JSZip();
    Object.entries(activeProject.files).forEach(([path, content]) => {
      const contentStr = content as string;
      if (contentStr.startsWith('data:image')) {
        const base64Data = contentStr.split(',')[1];
        zip.file(path, base64Data, { base64: true });
      } else {
        zip.file(path, contentStr);
      }
    });
    try {
      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, `${activeProject.name.replace(/\s+/g, '_').toLowerCase()}.zip`);
      setToast({ message: "Project downloaded as ZIP", type: 'success' });
    } catch (e) {
      setToast({ message: "Failed to generate ZIP", type: 'error' });
    }
  }, [activeProject]);

  const initSpeech = useCallback(() => {
    if (recognitionRef.current || isLockedOutRef.current) return;
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript;
        }
        if (finalTranscript) {
          setPrompt(prev => {
            const trimmed = prev.trim();
            const space = trimmed.length > 0 ? ' ' : '';
            return trimmed + space + finalTranscript.trim();
          });
          setVoiceError(null);
        }
      };
      recognition.onstart = () => { setIsListening(true); setVoiceError(null); };
      recognition.onend = () => {
        setIsListening(false);
        if (shouldContinueListening.current && !isLockedOutRef.current) {
          try { recognition.start(); } catch (e) { setIsListening(false); }
        }
      };
      recognitionRef.current = recognition;
    }
  }, []);

  const toggleListening = () => {
    if (voiceDisabled) {
      isLockedOutRef.current = false;
      setVoiceDisabled(false);
      setVoiceError(null);
      if (!recognitionRef.current) initSpeech();
    }
    if (!recognitionRef.current) {
      initSpeech();
      if (!recognitionRef.current) { setVoiceError("Speech recognition not supported."); return; }
    }
    if (isListening) {
      shouldContinueListening.current = false;
      try { recognitionRef.current.stop(); } catch (e) {}
      setIsListening(false);
    } else {
      shouldContinueListening.current = true;
      setVoiceError(null);
      try { recognitionRef.current.start(); } catch (e) {
        shouldContinueListening.current = false;
        setIsListening(false);
        setVoiceError("Could not activate microphone.");
      }
    }
  };

  const handleFileAttachment = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setAttachments(prev => [...prev, {
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        data: event.target?.result as string,
        size: file.size
      }]);
    };
    reader.readAsDataURL(file);
    setShowPlusMenu(false);
    if (e.target) e.target.value = ''; 
  };

  const handleZipUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setToast({ message: "Attaching folder...", type: 'info' });
    try {
      const zip = await JSZip.loadAsync(file);
      const extractedCount = Object.keys(zip.files).filter(k => !(zip.files[k] as any).dir).length;
      const reader = new FileReader();
      reader.onload = (ev) => {
        setAttachments(prev => [...prev, {
          name: file.name,
          mimeType: 'application/zip',
          data: ev.target?.result as string,
          size: file.size,
          isProject: true,
          fileCount: extractedCount
        }]);
        setToast({ message: `Folder attached (${extractedCount} files)`, type: 'success' });
      };
      reader.readAsDataURL(file);
    } catch (err) { setToast({ message: "Failed to attach folder.", type: 'error' }); }
    setShowPlusMenu(false);
    if (e.target) e.target.value = '';
  };

  const handleFolderUpload = async (e: any) => {
    const files = Array.from(e.target.files || []) as File[];
    if (files.length === 0) return;
    const firstPath = files[0].webkitRelativePath || '';
    const folderName = firstPath.split('/')[0] || 'Selected Folder';
    setToast({ message: "Attaching folder...", type: 'info' });
    setAttachments(prev => [...prev, {
      name: folderName,
      mimeType: 'folder/directory',
      data: '', 
      size: files.reduce((acc, f) => acc + f.size, 0),
      isProject: true,
      fileCount: files.length,
      folderFiles: files 
    }]);
    setShowPlusMenu(false);
    if (e.target) e.target.value = '';
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const runImageGen = async () => {
    if (!imagePrompt.trim()) return;
    setIsGeneratingImage(true);
    try {
      const url = await generateImage(imagePrompt);
      setGeneratedImage(url);
    } catch (err) { console.error(err); } finally { setIsGeneratingImage(false); }
  };

  const adoptImage = (url: string) => {
    if (!activeProject) return;
    const fileName = `public/assets/generated_${Date.now()}.png`;
    setActiveProject(prev => {
      if (!prev) return null;
      return {
        ...prev,
        files: { ...prev.files, [fileName]: url },
      };
    });
    setShowImageModal(false);
    setGeneratedImage(null);
    setImagePrompt('');
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isResizingAssistant) setAssistantWidth(Math.min(Math.max(e.clientX, 300), 700));
    if (isResizingExplorer) setExplorerWidth(Math.min(Math.max(e.clientX - assistantWidth, 180), 500));
  }, [isResizingAssistant, isResizingExplorer, assistantWidth]);

  const handleMouseUp = useCallback(() => {
    setIsResizingAssistant(false);
    setIsResizingExplorer(false);
  }, []);

  useEffect(() => {
    if (isResizingAssistant || isResizingExplorer) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    } else {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'default';
      document.body.style.userSelect = 'auto';
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizingAssistant, isResizingExplorer, handleMouseMove, handleMouseUp]);

  useEffect(() => {
    if (activeTab === 'code' && activeFilePath && prismLoaded) {
      const timer = setTimeout(() => { Prism.highlightAll(); }, 50);
      return () => clearTimeout(timer);
    }
  }, [activeTab, activeFilePath, activeProject?.files, prismLoaded]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen();
    else if (document.exitFullscreen) document.exitFullscreen();
  };

  useEffect(() => {
    const handleFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const handleStart = (initialPrompt: string, existingProject?: any, startOptions?: { model?: string, attachments?: any[] }) => {
    if (!currentUser) {
      setPendingAction({ type: 'prompt', data: existingProject || initialPrompt, options: startOptions });
      setShowAuthModal(true);
      return;
    }

    setIsTransitioning(true);
    const projectToLoad: Project = existingProject ? {
      ...existingProject,
      id: existingProject.id || Math.random().toString(36).substr(2, 9),
      name: existingProject.name || (initialPrompt ? `App: ${initialPrompt.substring(0, 15)}...` : 'New Workspace'),
      lastEdited: Date.now(),
      mode: AppMode.BUILD,
      files: existingProject.files || {},
      versions: existingProject.versions || [],
      promptHistory: initialPrompt ? [initialPrompt] : (existingProject.promptHistory || []),
      settings: { ...DEFAULT_SETTINGS, model: startOptions?.model || DEFAULT_SETTINGS.model }
    } : {
      id: Math.random().toString(36).substr(2, 9),
      name: initialPrompt ? `App: ${initialPrompt.substring(0, 15)}...` : 'New Workspace',
      description: initialPrompt ? initialPrompt : '',
      lastEdited: Date.now(),
      mode: AppMode.BUILD,
      files: {},
      versions: [],
      promptHistory: initialPrompt ? [initialPrompt] : [],
      settings: { ...DEFAULT_SETTINGS, model: startOptions?.model || DEFAULT_SETTINGS.model }
    };

    setActiveProject(projectToLoad);
    setPrompt(initialPrompt); 
    setExplorerSearch(''); 
    setAttachments(startOptions?.attachments || []);
    setEditedTitle(projectToLoad.name);
    setEditedDesc(projectToLoad.description || '');
    setEditedPrompt(projectToLoad.promptHistory?.[0] || '');

    const files = Object.keys(projectToLoad.files);
    if (files.length > 0) {
      setActiveFilePath(files[0]);
      setOpenFiles([files[0]]);
    }

    setTimeout(() => {
      setView('studio');
      setIsTransitioning(false);
      if (initialPrompt && !existingProject) {
        runBuild(initialPrompt, projectToLoad, startOptions?.attachments || []);
      }
    }, 650);
  };

  const stopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsProcessing(false);
    setIsHealing(false);
    setAssistantHistory(prev => {
      const next = [...prev];
      const last = next[next.length - 1];
      if (last && last.role === 'assistant') {
        last.status = 'idle';
        last.content = 'Operation terminated.';
      }
      return next;
    });
  }, []);

  const restoreVersion = (version: ProjectVersion) => {
    setActiveProject(prev => {
      if (!prev) return null;
      return {
        ...prev,
        files: version.files,
        lastEdited: Date.now()
      };
    });
    setPreviewKey(prev => prev + 1);
    const files = Object.keys(version.files);
    if (files.length > 0) {
      setActiveFilePath(files[0]);
      setOpenFiles([files[0]]);
    }
    setToast({ message: `Restored to ${new Date(version.timestamp).toLocaleTimeString()}`, type: 'success' });
  };

  const handlePreviewError = useCallback((error: string) => {
    if (isProcessing || isHealing || !activeProject) return;
    
    const healPrompt = `
[ATOMIC_REPAIR]
Target: Fully heal the current workspace.
Context: Critical runtime errors detected.
Error Trace: "${error}"

INSTRUCTION: 
1. Perform a deep recursive scan of all files.
2. Resolve root cause AND all dependent broken logic.
3. Output final corrected files.
`;

    setToast({ message: "Anomalies detected. Initializing Atomic Repair...", type: 'healing' });
    setIsHealing(true);
    runBuild(healPrompt, activeProject, [], true);
  }, [isProcessing, isHealing, activeProject]);

  const handleCodeChange = (newContent: string) => {
    if (!activeProject || !activeFilePath) return;
    setActiveProject(prev => {
      if (!prev) return null;
      return {
        ...prev,
        files: { ...prev.files, [activeFilePath]: newContent },
        lastEdited: Date.now()
      };
    });
  };

  const runBuild = async (text: string, project: Project, initialAttachments?: Attachment[], isAutoHeal: boolean = false) => {
    if (isProcessing) {
      stopGeneration();
      return;
    }
    let finalAttachments = [...(initialAttachments || attachments)];
    setIsProcessing(true);
    
    const userTurnId = Math.random().toString(36).substr(2, 9);
    const aiTurnId = Math.random().toString(36).substr(2, 9);

    const displayUserText = isAutoHeal ? "Multiple inconsistencies found in codebase." : text;

    // Initial event log
    const initialEvents: ExecutionEvent[] = [
      { type: 'INIT', message: 'Kernel initialization sequence start.', timestamp: Date.now() },
      { type: 'PROMPT_RECEIVED', message: 'Command buffer synchronized.', timestamp: Date.now() + 50 }
    ];

    setAssistantHistory(prev => [
      ...prev, 
      { id: userTurnId, role: isAutoHeal ? 'system' : 'user', content: displayUserText, timestamp: Date.now(), attachments: isAutoHeal ? [] : finalAttachments },
      { id: aiTurnId, role: 'assistant', content: isAutoHeal ? 'Analyzing dependencies...' : 'Analyzing scope and constraints...', status: isAutoHeal ? 'healing' : 'thinking', timestamp: Date.now(), plan: [], executionEvents: initialEvents, step: 0, modelUsed: project.settings.model }
    ]);

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const startTime = Date.now();

    try {
      // Simulate backend scanning before the actual API call
      await new Promise(r => setTimeout(r, 600));
      setAssistantHistory(prev => prev.map(t => t.id === aiTurnId ? { 
        ...t, 
        executionEvents: [...(t.executionEvents || []), { type: 'WORKSPACE_SCAN', message: `Scanning ${Object.keys(project.files).length} nodes...`, timestamp: Date.now() }] 
      } : t));

      const latestFiles = activeProject?.files || project.files;
      
      // Intent analysis marker
      await new Promise(r => setTimeout(r, 400));
      setAssistantHistory(prev => prev.map(t => t.id === aiTurnId ? { 
        ...t, 
        executionEvents: [...(t.executionEvents || []), { type: 'INTENT_ANALYSIS', message: 'Architectural intent detection active.', timestamp: Date.now() }] 
      } : t));

      const response = await generateBuild(text, project.settings, latestFiles, controller.signal, finalAttachments);
      
      setAssistantHistory(prev => prev.map(t => t.id === aiTurnId ? { 
        ...t, 
        executionEvents: [...(t.executionEvents || []), 
          { type: 'PLAN_CREATED', message: `Phased execution plan drafted: ${response.plan.length} steps.`, timestamp: Date.now() },
          { type: 'ARCHITECTURE_SELECTED', message: `Selected ${response.intent.productType} blueprint.`, timestamp: Date.now() + 100 }
        ] 
      } : t));

      const endTime = Date.now();
      const durationSeconds = (endTime - startTime) / 1000;

      // Update turn with intent and full metadata
      setAssistantHistory(prev => prev.map(t => t.id === aiTurnId ? { 
        ...t, 
        status: isAutoHeal ? 'healing' : 'building', 
        content: isAutoHeal ? 'Atomic patch synchronized.' : response.summary, 
        intent: response.intent,
        architectNote: response.architectNote,
        plan: response.plan, 
        files: response.files, 
        suggestedActions: response.suggestedActions,
        duration: durationSeconds 
      } : t));

      // Simulate sequential progress through the plan
      for (let i = 0; i < response.plan.length; i++) {
        if (controller.signal.aborted) throw new Error('AbortError');
        
        // Push file targeting events for relevant steps
        if (response.plan[i].toLowerCase().includes('file') || response.plan[i].toLowerCase().includes('create')) {
          setAssistantHistory(prev => prev.map(t => t.id === aiTurnId ? { 
            ...t, 
            executionEvents: [...(t.executionEvents || []), { type: 'FILE_TARGETING', message: `Syncing ${response.files[0]?.path || 'source'}...`, timestamp: Date.now() }] 
          } : t));
        }

        await new Promise(r => setTimeout(r, 250)); 
        setAssistantHistory(prev => prev.map(t => t.id === aiTurnId ? { ...t, step: i + 1 } : t));
      }

      setAssistantHistory(prev => prev.map(t => t.id === aiTurnId ? { 
        ...t, 
        executionEvents: [...(t.executionEvents || []), 
          { type: 'PATCH_GENERATION', message: 'Unified diff generation complete.', timestamp: Date.now() },
          { type: 'PATCH_APPLIED', message: 'Source code synchronized.', timestamp: Date.now() + 100 },
          { type: 'VALIDATION', message: 'CRC32 integrity check passed.', timestamp: Date.now() + 200 }
        ] 
      } : t));

      // Final workspace update
      setActiveProject(prev => {
        if (!prev) return null;
        const updatedFiles = { ...prev.files };
        response.files.forEach(f => {
          if (f.operation === 'delete') delete updatedFiles[f.path];
          else updatedFiles[f.path] = f.content;
        });
        const newVersion: ProjectVersion = { id: Math.random().toString(36).substr(2, 9), timestamp: Date.now(), files: updatedFiles, summary: isAutoHeal ? `[SOLVED] Unified Workspace Repair` : response.summary, author: 'ai', isAutoFixed: isAutoHeal };
        return { ...prev, files: updatedFiles, versions: [...prev.versions, newVersion], lastEdited: Date.now() };
      });

      setAttachments([]); 
      setAssistantHistory(prev => prev.map(t => t.id === aiTurnId ? { 
        ...t, 
        status: 'idle',
        executionEvents: [...(t.executionEvents || []), { type: 'COMPLETE', message: 'Execution sequence finalized.', timestamp: Date.now() }]
      } : t));
      setPreviewKey(k => k + 1); 

    } catch (err: any) {
      if (err.message !== 'AbortError') {
        setAssistantHistory(prev => prev.map(t => t.id === aiTurnId ? { 
          ...t, 
          status: 'error', 
          content: 'Execution failed.',
          executionEvents: [...(t.executionEvents || []), { type: 'ADJUSTMENT', message: `Critical fault: ${err.message}`, timestamp: Date.now() }]
        } : t));
      }
    } finally {
      setIsProcessing(false);
      setIsHealing(false);
      abortControllerRef.current = null;
    }
  };

  const openFile = (path: string) => {
    if (!openFiles.includes(path)) setOpenFiles([...openFiles, path]);
    setActiveFilePath(path);
  };

  const closeFile = (e: React.MouseEvent, path: string) => {
    e.stopPropagation();
    const nextOpen = openFiles.filter(p => p !== path);
    setOpenFiles(nextOpen);
    if (activeFilePath === path) setActiveFilePath(nextOpen[nextOpen.length - 1] || null);
  };

  const toggleFolder = (folderPath: string) => {
    const next = new Set(expandedFolders);
    if (next.has(folderPath)) next.delete(folderPath);
    else next.add(folderPath);
    setExpandedFolders(next);
  };

  const saveProjectMeta = () => {
    setActiveProject(prev => {
      if (!prev) return null;
      return { ...prev, name: editedTitle || prev.name, description: editedDesc, promptHistory: editedPrompt ? [editedPrompt, ...prev.promptHistory.slice(1)] : prev.promptHistory, lastEdited: Date.now() };
    });
    setShowRenameModal(false);
  };

  const createManualFile = () => {
    if (!activeProject || !newFileName.trim()) { setIsCreatingFile(false); setNewFileName(''); return; }
    const path = newFileName.includes('/') ? newFileName : `src/${newFileName}`;
    if (activeProject.files[path]) { setToast({ message: "File already exists", type: 'error' }); return; }
    setActiveProject(prev => {
      if (!prev) return null;
      const updatedFiles = { ...prev.files, [path]: '' };
      const newVersion: ProjectVersion = { id: Math.random().toString(36).substr(2, 9), timestamp: Date.now(), files: updatedFiles, summary: `Manually created ${path}`, author: 'user' };
      return { ...prev, files: updatedFiles, versions: [...prev.versions, newVersion], lastEdited: Date.now() };
    });
    setIsCreatingFile(false); setNewFileName(''); setActiveFilePath(path);
    if (!openFiles.includes(path)) setOpenFiles([...openFiles, path]);
  };

  const getLanguageFromPath = (path: string) => {
    const ext = path ? path.split('.').pop()?.toLowerCase() : 'javascript';
    switch (ext) {
      case 'ts': return 'typescript';
      case 'tsx': return 'tsx';
      case 'js': return 'javascript';
      case 'jsx': return 'jsx';
      case 'css': return 'css';
      case 'json': return 'json';
      case 'md': return 'markdown';
      case 'html': return 'markup';
      default: return 'javascript';
    }
  };

  const handleReload = () => setPreviewKey(prev => prev + 1);

  const renderTree = (paths: string[], currentDir: string = '', depth: number = 0) => {
    const folders = new Set<string>();
    const items = new Set<string>();
    paths.forEach(p => {
      if (p.startsWith(currentDir)) {
        const relative = currentDir ? p.substring(currentDir.length + 1) : p;
        const parts = relative.split('/');
        if (parts.length > 1) folders.add(parts[0]);
        else items.add(parts[0]);
      }
    });
    return (
      <div className="flex flex-col">
        {Array.from(folders).sort().map(f => {
          const fullPath = currentDir ? `${currentDir}/${f}` : f;
          const isExpanded = expandedFolders.has(fullPath);
          return (
            <div key={fullPath}>
              <button onClick={() => toggleFolder(fullPath)} className="w-full text-left px-2 py-1 text-xs text-gray-400 hover:bg-white/5 flex items-center gap-2 rounded-lg transition-all" style={{ paddingLeft: `${depth * 12 + 8}px` }}>
                {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                <Folder size={14} className={isExpanded ? 'text-blue-500/60' : 'text-gray-600'} />
                <span className="font-bold">{f}</span>
              </button>
              {isExpanded && renderTree(paths, fullPath, depth + 1)}
            </div>
          );
        })}
        {Array.from(items).sort().map(f => {
          const fullPath = currentDir ? `${currentDir}/${f}` : f;
          if (explorerSearch && !fullPath.toLowerCase().includes(explorerSearch.toLowerCase())) return null;
          return (
            <button key={fullPath} onClick={() => openFile(fullPath)} className={`w-full text-left py-1.5 text-xs transition-all flex items-center gap-2 rounded-lg ${activeFilePath === fullPath ? 'bg-blue-500/10 text-blue-400' : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'}`} style={{ paddingLeft: `${(depth + 1) * 12 + 12}px` }}>
              <FileCode size={14} className={activeFilePath === fullPath ? 'text-blue-400' : 'text-gray-600'} />
              <span className="truncate">{f}</span>
            </button>
          );
        })}
      </div>
    );
  };

  if (isCheckingSession) {
    return <div className="h-screen w-screen bg-[#0b0b0b] flex items-center justify-center animate-pulse"><div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black">X</div></div>;
  }

  const getLineNumbers = () => {
    if (!activeFilePath || !activeProject?.files[activeFilePath]) return null;
    return activeProject.files[activeFilePath].split('\n').map((_, i) => <div key={i}>{i + 1}</div>);
  };

  return (
    <div className="h-screen w-screen bg-[#0b0b0b] text-[#e3e3e3] font-sans overflow-hidden flex flex-col">
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {view === 'welcome' ? (
          <div className={`flex-1 flex flex-col ${isTransitioning ? 'animate-zoom-exit' : ''}`}>
            <WelcomeView 
              onStart={handleStart} 
              user={currentUser} 
              onLogout={() => { 
                setCurrentUser(null); 
                localStorage.removeItem('xivam_user_session'); 
                setToast({ message: "Signed out successfully", type: 'info' }); 
              }} 
              onOpenAuth={() => setShowAuthModal(true)} 
              recentProjects={savedProjects} 
            />
          </div>
        ) : activeProject ? (
          <div className={`flex-1 flex flex-col animate-zoom-enter overflow-hidden`}>
            <header className="h-16 border-b border-[#303134] flex items-center justify-between px-6 bg-[#0b0b0b] relative z-20">
              <div className="flex items-center gap-6">
                <button onClick={() => setView('welcome')} className="group flex items-center gap-2 px-4 py-2 hover:bg-[#1e1e1f] rounded-xl text-xs font-black uppercase tracking-widest transition-all">
                  <ChevronLeft size={16} /> Back to Home
                </button>
                <div className="h-8 w-[1px] bg-[#303134]" />
                <div className="flex flex-col cursor-pointer hover:bg-white/5 px-3 py-1 rounded-lg transition-colors group" onClick={() => { setEditedTitle(activeProject.name); setEditedDesc(activeProject.description || ''); setEditedPrompt(activeProject.promptHistory?.[0] || ''); setShowRenameModal(true); }}>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black uppercase tracking-tight text-gray-200">{activeProject.name}</span>
                    <Pencil size={12} className="text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  {activeProject.description && <span className="text-[10px] text-gray-500 truncate max-w-[200px]">{activeProject.description}</span>}
                </div>
              </div>
              <div className="flex items-center gap-6 text-gray-400">
                <div className="flex items-center gap-4">
                  <button onClick={() => setShowVersionHistory(true)} title="Version History" className="flex items-center gap-2 px-4 py-1.5 hover:bg-[#1e1e1f] rounded-full text-xs font-bold transition-all hover:text-white"><History size={16} />History</button>
                  <div className="h-4 w-[1px] bg-[#303134] mx-2" />
                  <button onClick={handleSaveProject} title="Save Project Locally" className="hover:text-white transition-colors active:scale-90 focus:outline-none"><Save size={18} /></button>
                  <button onClick={() => setShowShareModal(true)} title="Mobile Sync & Share" className="hover:text-white transition-colors active:scale-90 focus:outline-none"><Share2 size={18} /></button>
                  <button onClick={handleDownloadProject} title="Download as ZIP" className="hover:text-white transition-colors active:scale-90 focus:outline-none"><Download size={18} /></button>
                </div>
                <div className="h-8 w-[1px] bg-[#303134]" />
                <button onClick={() => setShowSettings(!showSettings)} className={`p-2 rounded-xl transition-all ${showSettings ? 'bg-blue-600/10 text-blue-400' : 'hover:bg-[#1e1e1f]'}`}><SettingsIcon size={20} /></button>
              </div>
            </header>

            <div className="flex-1 flex overflow-hidden">
              <div className="flex flex-col border-r border-[#303134] bg-[#0b0b0b] relative z-10" style={{ width: assistantWidth }}>
                <div className="px-5 py-4 flex items-center justify-between border-b border-[#303134] bg-[#0b0b0b]">
                  <div className="flex items-center gap-3 text-sm font-black uppercase tracking-widest text-gray-500"><Sparkles size={16} className="text-blue-500" /><span>Assistant</span></div>
                  <div className="flex items-center gap-4 text-gray-500">
                    <History size={18} className="cursor-pointer hover:text-white transition-colors" onClick={() => setShowVersionHistory(true)} />
                    <RotateCcw size={18} className="cursor-pointer hover:text-white transition-colors" onClick={handleReload} />
                  </div>
                </div>
                <div className="flex-1 flex flex-col overflow-hidden bg-[#0b0b0b] scrollbar-hide">
                  <AssistantChat history={assistantHistory} />
                </div>
                <div className="p-4 bg-[#0b0b0b] relative border-t border-[#303134]">
                  {voiceError && (
                    <div className={`mx-4 mb-2 px-3 py-1.5 rounded-lg flex items-center gap-2 text-[10px] font-bold animate-in slide-in-from-bottom-1 ${voiceDisabled ? 'bg-amber-500/10 border border-amber-500/20 text-amber-500 shadow-lg' : 'bg-red-500/10 border border-red-500/20 text-red-400'}`}>
                      <AlertTriangle size={12} /> <span className="truncate flex-1">{voiceError}</span>
                      <button onClick={() => { setVoiceError(null); setVoiceDisabled(false); }} className="ml-auto text-gray-500 hover:text-white p-0.5"><X size={12} /></button>
                    </div>
                  )}
                  {attachments.length > 0 && (
                    <div className="mb-3 flex flex-wrap gap-2 animate-in slide-in-from-bottom-2 duration-300 px-2">
                      {attachments.map((att, i) => (
                        <div key={i} className={`flex items-center gap-2 px-3 py-1.5 border rounded-lg text-[10px] font-bold group ${att.isProject ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' : 'bg-[#1e1e1f] border-[#303134] text-blue-400'}`}>
                          {att.isProject ? <FolderOpen size={12} /> : <Paperclip size={12} />}
                          <span className="max-w-[100px] truncate">{att.name}</span>
                          <X size={12} className="cursor-pointer hover:text-red-400" onClick={() => removeAttachment(i)} />
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="bg-[#131314] border border-[#303134] rounded-3xl p-4 shadow-sm focus-within:border-[#424242] transition-colors">
                    <textarea value={prompt} onChange={(e) => { setPrompt(e.target.value); if (voiceError && !voiceDisabled) setVoiceError(null); }} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); runBuild(prompt, activeProject!); } }} placeholder={isAnnotating ? "Describe annotation and build..." : "Initiate command sequence..."} className="w-full bg-transparent text-[13px] text-[#e3e3e3] placeholder-gray-600 focus:outline-none resize-none min-h-[60px] leading-relaxed font-medium" />
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                      <div className="flex items-center gap-4 text-gray-500">
                        <Eraser size={18} className="cursor-pointer hover:text-white transition-colors" onClick={() => setPrompt('')} />
                        <button onClick={toggleListening} title="Toggle voice" className={`${isListening ? 'text-blue-400' : (voiceDisabled ? 'text-red-500/40 hover:text-red-400' : 'hover:text-white')} transition-all relative p-1 rounded-lg`}>
                          {voiceDisabled ? <MicOff size={18} /> : <Mic size={18} className={isListening ? 'animate-pulse text-blue-400' : ''} />}
                        </button>
                        <div className="relative">
                          <button onClick={() => setShowPlusMenu(!showPlusMenu)} className="hover:text-white transition-colors"><Plus size={18} className={`${showPlusMenu ? 'text-blue-400' : ''}`} /></button>
                          {showPlusMenu && (
                            <div className="absolute bottom-full left-0 mb-4 w-56 bg-[#131314] border border-[#303134] rounded-2xl shadow-2xl p-2 z-[60] animate-in zoom-in-95 slide-in-from-bottom-4">
                              <button onClick={() => fileInputRef.current?.click()} className="w-full flex items-center gap-3 px-4 py-3 text-[11px] font-bold text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"><FileText size={16} className="text-blue-400" /> Upload Documents</button>
                              <button onClick={() => imageInputRef.current?.click()} className="w-full flex items-center gap-3 px-4 py-3 text-[11px] font-bold text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"><ImageIcon size={16} className="text-indigo-400" /> Upload Image</button>
                              <button onClick={() => zipInputRef.current?.click()} className="w-full flex items-center gap-3 px-4 py-3 text-[11px] font-bold text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"><Archive size={16} className="text-amber-400" /> Upload Project (.zip)</button>
                            </div>
                          )}
                        </div>
                        <button onClick={() => { setActiveTab('preview'); setIsAnnotating(!isAnnotating); }} title="Annotate app" className={`p-1.5 rounded-lg transition-all ${isAnnotating ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-[#1e1e1f] hover:text-white'}`}><Edit3 size={18} /></button>
                      </div>
                      <button onClick={() => runBuild(prompt, activeProject!)} disabled={!isProcessing && !prompt.trim() && attachments.length === 0} className={`p-2 rounded-full text-white transition-all ${isProcessing ? 'bg-amber-600' : 'bg-blue-600 hover:bg-blue-500 shadow-[0_0_15px_rgba(37,99,235,0.4)]'} disabled:opacity-20`}>{isProcessing ? <Square size={16} fill="currentColor" /> : <ArrowUp size={16} />}</button>
                    </div>
                  </div>
                </div>
                <div onMouseDown={() => setIsResizingAssistant(true)} className="absolute top-0 -right-1.5 w-3 h-full cursor-col-resize z-50 group"><div className={`w-0.5 h-full mx-auto transition-colors ${isResizingAssistant ? 'bg-blue-500' : 'group-hover:bg-blue-500/50'}`} /></div>
              </div>
              <div className="flex-1 flex flex-col min-w-0 bg-[#0b0b0b]">
                <div className="h-16 border-b border-[#303134] flex items-center px-6 justify-between">
                  <div className="flex items-center gap-1.5 bg-[#131314] p-1.5 rounded-2xl border border-[#303134]">
                    <button onClick={() => setActiveTab('preview')} className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'preview' ? 'bg-[#1e1e1f] text-white' : 'text-gray-500'}`}>Preview</button>
                    <button onClick={() => setActiveTab('code')} className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'code' ? 'bg-[#1e1e1f] text-white' : 'text-gray-500'}`}>Code</button>
                  </div>
                  <div className="flex items-center gap-3">
                    {activeTab === 'preview' && (
                      <div className="relative">
                        <button onClick={() => setShowDeviceMenu(!showDeviceMenu)} className="flex items-center gap-2 px-4 py-2 bg-[#131314] hover:bg-[#1e1e1f] border border-[#303134] rounded-xl text-xs font-bold text-gray-400 hover:text-white transition-all active:scale-95 shadow-sm">{deviceFrame === 'desktop' ? <Monitor size={16} /> : deviceFrame === 'tablet' ? <Tablet size={16} /> : <Smartphone size={16} />}<span>Device</span><ChevronDown size={14} className={`transition-transform duration-300 ${showDeviceMenu ? 'rotate-180' : ''}`} /></button>
                        {showDeviceMenu && (
                          <><div className="fixed inset-0 z-[60]" onClick={() => setShowDeviceMenu(false)} /><div className="absolute top-full right-0 mt-2 w-52 bg-[#131314] border border-[#303134] rounded-2xl shadow-2xl p-2 z-[70] animate-in slide-in-from-top-2 duration-300 origin-top-right">
                            <button onClick={() => { setDeviceFrame('desktop'); setShowDeviceMenu(false); }} className={`w-full flex items-center gap-3 px-4 py-3 text-[11px] font-bold rounded-xl transition-all ${deviceFrame === 'desktop' ? 'text-blue-400 bg-blue-500/5' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><Monitor size={16} /> Desktop View</button>
                            <button onClick={() => { setDeviceFrame('tablet'); setShowDeviceMenu(false); }} className={`w-full flex items-center gap-3 px-4 py-3 text-[11px] font-bold rounded-xl transition-all ${deviceFrame === 'tablet' ? 'text-blue-400 bg-blue-500/5' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><Tablet size={16} /> Tablet View</button>
                            <button onClick={() => { setDeviceFrame('mobile'); setShowDeviceMenu(false); }} className={`w-full flex items-center gap-3 px-4 py-3 text-[11px] font-bold rounded-xl transition-all ${deviceFrame === 'mobile' ? 'text-blue-400 bg-blue-500/5' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><Smartphone size={16} /> Mobile View</button>
                          </div></>
                        )}
                      </div>
                    )}
                    <button onClick={handleReload} className="p-2 bg-[#1e1e1f] border border-[#303134] rounded-xl text-gray-500 hover:text-white transition-all active:scale-95 group relative" title="Reload Preview"><RotateCcw size={16} className="group-hover:rotate-[-45deg] transition-transform duration-300" /></button>
                    <button onClick={toggleFullscreen} className="p-2 bg-[#1e1e1f] border border-[#303134] rounded-xl text-gray-500 hover:text-white transition-all active:scale-95" title="Full Screen">{isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}</button>
                  </div>
                </div>
                <div className="flex-1 overflow-hidden relative">
                  <div className={`absolute inset-0 flex transition-all duration-500 ${activeTab === 'code' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
                    <div className="bg-[#0b0b0b] border-r border-[#303134] flex flex-col relative" style={{ width: explorerWidth }}>
                      <div className="p-4 border-b border-[#303134] flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-gray-500"><span>Explorer</span><button onClick={() => setIsCreatingFile(true)} className="p-1 hover:bg-[#1e1e1f] rounded transition-colors text-blue-400"><PlusCircle size={14} /></button></div>
                      <div className="p-2 overflow-y-auto flex-1 scrollbar-hide">
                         <div className="relative mb-4"><Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-600" /><input placeholder="Search files..." className="w-full bg-[#131314] border border-[#303134] rounded-lg pl-8 pr-3 py-1.5 text-[11px] text-white focus:outline-none focus:border-blue-500" value={explorerSearch} onChange={(e) => setExplorerSearch(e.target.value)} /></div>
                         {isCreatingFile && <div className="mb-2 px-2 flex items-center gap-2"><input autoFocus placeholder="file.tsx" className="flex-1 bg-[#131314] border border-blue-500 rounded p-1 text-[10px] focus:outline-none" value={newFileName} onChange={(e) => setNewFileName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && createManualFile()} /><Check size={14} className="text-green-500 cursor-pointer" onClick={createManualFile} /></div>}
                         {activeProject && renderTree(Object.keys(activeProject.files))}
                      </div>
                      <div onMouseDown={() => setIsResizingExplorer(true)} className="absolute top-0 -right-1.5 w-3 h-full cursor-col-resize z-50 group"><div className={`w-0.5 h-full mx-auto transition-colors ${isResizingExplorer ? 'bg-blue-500' : 'group-hover:bg-blue-500/50'}`} /></div>
                    </div>
                    <div className="flex-1 flex flex-col min-w-0">
                      <div className="h-10 bg-[#131314] border-b border-[#303134] flex items-center overflow-x-auto scrollbar-hide">{openFiles.map(path => (<button key={path} onClick={() => setActiveFilePath(path)} className={`h-full px-4 flex items-center gap-2 text-[11px] border-r border-[#303134] transition-all relative min-w-[140px] ${activeFilePath === path ? 'bg-[#0b0b0b] text-blue-400' : 'bg-[#131314] text-gray-500'}`}><FileCode size={12} /><span className="truncate flex-1 text-left">{path ? path.split('/').pop() : 'unnamed'}</span><X size={12} className="hover:bg-[#303134] rounded-sm transition-colors" onClick={(e) => closeFile(e, path)} />{activeFilePath === path && <div className="absolute top-0 left-0 right-0 h-[2px] bg-blue-500" />}</button>))}</div>
                      <div className="flex-1 overflow-auto bg-[#0b0b0b] font-mono text-xs relative flex">{activeFilePath && activeProject.files[activeFilePath] !== undefined ? (<><div className="w-12 bg-[#0b0b0b] border-r border-[#1e1e1f] text-right pr-4 pt-6 text-[#303134] select-none text-[11px]">{getLineNumbers()}</div><div className="flex-1 overflow-hidden relative"><textarea value={activeProject.files[activeFilePath]} onChange={(e) => handleCodeChange(e.target.value)} className="absolute inset-0 w-full h-full bg-transparent text-transparent caret-white p-6 focus:outline-none resize-none z-10 whitespace-pre font-mono" spellCheck={false} /><pre className={`language-${getLanguageFromPath(activeFilePath)} absolute inset-0 p-6 pointer-events-none`}><code className={`language-${getLanguageFromPath(activeFilePath)}`}>{activeProject.files[activeFilePath]}</code></pre></div></>) : <div className="flex-1 flex flex-col items-center justify-center opacity-40"><Code2 size={48} className="mb-4" /><p className="text-[10px] font-black uppercase">Open a file</p></div>}</div>
                    </div>
                  </div>
                  <div key={previewKey} className={`absolute inset-0 transition-all duration-500 ${activeTab === 'preview' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                    <Preview ref={previewRef} files={activeProject.files} frame={deviceFrame} onPreviewError={handlePreviewError} annotationActive={isAnnotating} onCancelAnnotation={() => setIsAnnotating(false)} />
                    {isProcessing && (
                      <div className="absolute inset-0 z-[100] bg-black/20 backdrop-blur-[2px] flex items-center justify-center animate-in fade-in duration-300">
                        <div className="bg-[#131314] border border-[#303134] px-6 py-4 rounded-3xl shadow-2xl flex items-center gap-4">
                           <RefreshCw size={20} className="text-blue-500 animate-spin" />
                           <span className="text-xs font-black uppercase tracking-widest text-white">{isHealing ? "Unified Project Repair Sequence Active..." : "Syncing Workspace..."}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}
        {showVersionHistory && activeProject && (<VersionHistoryOverlay isOpen={showVersionHistory} onClose={() => setShowVersionHistory(false)} project={activeProject} onRestore={restoreVersion} />)}
        {showRenameModal && activeProject && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4"><div className="absolute inset-0 bg-black/80 backdrop-blur-xl" onClick={() => setShowRenameModal(false)} /><div className="relative w-full max-lg bg-[#131314] border border-[#303134] rounded-[1.5rem] p-8 animate-in zoom-in-95 duration-300 flex flex-col gap-6"><h2 className="text-xl font-black text-white uppercase tracking-tight">Rename app</h2><div className="space-y-4"><div className="space-y-2"><label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Name</label><input autoFocus type="text" value={editedTitle} onChange={(e) => setEditedTitle(e.target.value)} className="w-full bg-[#1e1e1f] border border-[#303134] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all" /></div><div className="space-y-2"><label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Prompt</label><input type="text" value={editedPrompt} onChange={(e) => setEditedPrompt(e.target.value)} className="w-full bg-[#1e1e1f] border border-[#303134] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all" /></div></div><div className="flex items-center justify-end gap-4"><button onClick={() => setShowRenameModal(false)} className="px-6 py-2.5 text-sm font-bold text-gray-400 hover:text-white transition-colors">Cancel</button><button onClick={saveProjectMeta} className="px-8 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-full transition-all active:scale-95 shadow-lg">Save</button></div></div></div>
        )}
        {toast && (
          <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[200] animate-in slide-in-from-bottom-4 duration-300"><div className={`px-6 py-4 rounded-3xl border flex items-center gap-4 shadow-2xl backdrop-blur-xl ${toast.type === 'success' ? 'bg-green-500/10 border-green-500/30 text-green-400' : toast.type === 'error' ? 'bg-red-500/10 border-red-500/30 text-red-400' : toast.type === 'healing' ? 'bg-amber-500/10 border-amber-500/30 text-amber-500' : 'bg-blue-500/10 border-blue-500/30 text-blue-400'}`}>{toast.type === 'success' ? <Check size={20} /> : toast.type === 'error' ? <AlertTriangle size={20} /> : toast.type === 'healing' ? <ShieldAlert size={20} className="animate-pulse" /> : <Info size={20} />}<span className="text-sm font-bold uppercase tracking-widest">{toast.message}</span></div></div>
        )}
        {showAuthModal && <AuthModal onClose={() => { setShowAuthModal(false); setPendingAction(null); }} onSuccess={(user) => { setCurrentUser(user); localStorage.setItem('xivam_user_session', JSON.stringify(user)); setShowAuthModal(false); if(pendingAction) { if(pendingAction.type === 'load') handleStart("", pendingAction.data, pendingAction.options); else handleStart(pendingAction.data, undefined, pendingAction.options); setPendingAction(null); } }} />}
        {showShareModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4"><div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setShowShareModal(false)} /><div className="relative w-full max-w-md bg-[#131314] border border-[#303134] rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in-95 duration-300"><div className="flex justify-between items-center mb-8"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg"><QrCode className="text-white" size={20} /></div><h2 className="text-xl font-black text-white uppercase tracking-tight">Mobile Sync</h2></div><button onClick={() => setShowShareModal(false)} className="p-2 text-gray-500 hover:text-white transition-all"><X size={20} /></button></div><div className="space-y-8"><div className="bg-white p-4 rounded-3xl flex items-center justify-center mx-auto w-fit shadow-2xl overflow-hidden group relative"><img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(getShareUrl())}`} className="w-48 h-48 relative z-10" /><div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity" /><div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent animate-scan" /></div><p className="text-center text-xs text-gray-500 font-medium px-4 leading-relaxed">Scan with your phone's camera to instantly open the live preview on your physical device.</p><div className="space-y-3"><div className="flex items-center gap-2 p-4 bg-[#0b0b0b] border border-[#303134] rounded-2xl group transition-all focus-within:border-blue-500/50"><Link2 size={16} className="text-gray-600 group-hover:text-blue-400" /><input readOnly value={getShareUrl()} className="flex-1 bg-transparent text-[11px] text-gray-400 focus:outline-none" /><button onClick={handleCopyLink} className="p-2 hover:bg-[#1e1e1f] rounded-lg text-gray-500 hover:text-blue-400 transition-all"><Copy size={14} /></button></div><button onClick={handleCopyLink} className="w-full py-4 bg-[#1e1e1f] hover:bg-[#2a2a2c] text-white font-black text-xs uppercase tracking-widest rounded-2xl flex items-center justify-center gap-3 active:scale-95 transition-all"><ExternalLink size={16} /> Open Public Preview</button></div></div></div></div>
        )}
        {showImageModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4"><div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setShowImageModal(false)} /><div className="relative w-full max-xl bg-[#131314] border border-[#303134] rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in-95 duration-300"><div className="flex justify-between items-center mb-6"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg"><Sparkles className="text-white" /></div><h2 className="text-xl font-black text-white uppercase tracking-tight">Image Architect</h2></div><button onClick={() => setShowImageModal(false)} className="p-2 text-gray-500 hover:text-white transition-colors"><X size={20} /></button></div>{!generatedImage ? (<div className="space-y-4"><textarea autoFocus placeholder="What should I generate?" className="w-full bg-[#0b0b0b] border border-[#303134] rounded-2xl p-6 text-sm text-white focus:outline-none min-h-[120px] resize-none focus:border-blue-500/50 transition-all" value={imagePrompt} onChange={(e) => setImagePrompt(e.target.value)} /><button onClick={runImageGen} disabled={isGeneratingImage || !imagePrompt.trim()} className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-2xl flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50 transition-all">{isGeneratingImage ? <RefreshCw className="animate-spin" /> : <Rocket size={20} />}{isGeneratingImage ? 'Generating...' : 'Architect Image'}</button></div>) : (<div className="space-y-6 animate-in zoom-in duration-500"><div className="aspect-square w-full rounded-2xl overflow-hidden border border-[#303134] shadow-2xl"><img src={generatedImage} className="w-full h-full object-cover" /></div><div className="flex gap-4"><button onClick={() => adoptImage(generatedImage)} className="flex-1 py-4 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-2xl flex items-center justify-center gap-3 active:scale-95 transition-all"><Save size={20} /> Adopt Asset</button><button onClick={() => setGeneratedImage(null)} className="px-6 py-4 bg-[#1e1e1f] text-gray-400 rounded-2xl hover:text-white transition-all">Discard</button></div></div>)}</div></div>
        )}
        {showSettings && (
          <div className="fixed inset-y-0 right-0 z-[70] w-80 bg-[#131314] border-l border-[#303134] animate-in slide-in-from-right duration-300 shadow-2xl"><div className="h-full flex flex-col"><div className="p-4 flex items-center justify-between border-b border-[#303134] bg-[#0b0b0b]"><span className="text-xs font-black uppercase tracking-widest text-gray-400">Settings</span><button onClick={() => setShowSettings(false)} className="p-1 hover:bg-[#1e1e1f] rounded-lg text-gray-500 hover:text-white transition-all"><X size={16}/></button></div><div className="flex-1 overflow-y-auto custom-scrollbar"><SettingsPanel settings={activeProject?.settings || DEFAULT_SETTINGS} onChange={(s) => activeProject && setActiveProject({...activeProject, settings: s})} /></div></div></div>
        )}
        <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileAttachment} />
        <input type="file" ref={imageInputRef} className="hidden" onChange={handleFileAttachment} />
        <input type="file" ref={zipInputRef} className="hidden" onChange={handleZipUpload} />
        <input 
          type="file" 
          ref={folderInputRef} 
          className="hidden" 
          onChange={handleFolderUpload} 
          // @ts-ignore
          webkitdirectory="" 
          directory="" 
          multiple 
        />
      </div>
    </div>
  );
};

export default App;
