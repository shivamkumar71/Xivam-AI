
import React, { Component, ErrorInfo, ReactNode, useRef, useState, useEffect, forwardRef, useImperativeHandle, useMemo } from 'react';
import { 
  Monitor, 
  Smartphone, 
  AlertCircle, 
  RotateCcw,
  Sparkles,
  X,
  Trash2,
  Tablet as TabletIcon,
  ExternalLink,
  ShieldAlert,
  Loader2
} from 'lucide-react';

interface PreviewProps {
  files: Record<string, string>;
  isError?: boolean;
  frame?: 'desktop' | 'mobile' | 'tablet';
  onPreviewError?: (error: string) => void;
  annotationActive?: boolean;
  onCancelAnnotation?: () => void;
}

interface PreviewErrorBoundaryProps {
  children?: ReactNode;
  onError: (error: string) => void;
}

interface PreviewErrorBoundaryState {
  hasError: boolean;
  errorDetails: string | null;
}

// Fix: Explicitly extending React.Component and using constructor to ensure props and state types are correctly handled by TypeScript
class PreviewErrorBoundary extends React.Component<PreviewErrorBoundaryProps, PreviewErrorBoundaryState> {
  constructor(props: PreviewErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorDetails: null };
  }

  static getDerivedStateFromError(error: Error): PreviewErrorBoundaryState {
    return { hasError: true, errorDetails: error.toString() };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Fix: this.props is now correctly recognized by TypeScript
    this.props.onError(error.toString());
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="relative w-full h-full bg-[#0b0b0b] flex flex-col items-center justify-center p-8 text-center overflow-hidden">
          <div className="absolute inset-0 bg-blue-500/5 backdrop-blur-3xl" />
          <div className="relative z-10 flex flex-col items-center">
             <div className="w-20 h-20 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-6 animate-pulse">
                <ShieldAlert size={40} className="text-amber-500" />
             </div>
             <h3 className="text-xl font-black text-white uppercase tracking-tight mb-2">Runtime Exception</h3>
             <p className="text-xs text-gray-500 max-w-xs mb-6">Xivam Autonomous Healing is drafting a resolution patch...</p>
             <div className="flex items-center gap-3 px-4 py-2 bg-white/5 border border-white/10 rounded-full">
                <Loader2 size={14} className="text-amber-500 animate-spin" />
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Heal Loop Active</span>
             </div>
          </div>
          {/* Fix: this.setState is now correctly recognized by TypeScript */}
          <button onClick={() => this.setState({ hasError: false, errorDetails: null })} className="absolute bottom-6 right-6 p-2 text-gray-700 hover:text-white transition-colors"><RotateCcw size={16} /></button>
        </div>
      );
    }
    // Fix: this.props is now correctly recognized by TypeScript
    return this.props.children;
  }
}

const AnnotationLayer: React.FC<{ active: boolean, onCancel: () => void, canvasRef: React.RefObject<HTMLCanvasElement | null> }> = ({ active, onCancel, canvasRef }) => {
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#3b82f6');
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);

  useEffect(() => {
    if (active && canvasRef.current) {
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      const context = canvas.getContext('2d');
      if (context) {
        context.scale(window.devicePixelRatio, window.devicePixelRatio);
        context.lineCap = 'round';
        context.strokeStyle = color;
        context.lineWidth = 4;
        contextRef.current = context;
      }
    }
  }, [active, canvasRef, color]);

  const getCoordinates = (e: any) => {
    if (e.nativeEvent instanceof MouseEvent) return { offsetX: e.nativeEvent.offsetX, offsetY: e.nativeEvent.offsetY };
    const rect = (e.target as HTMLCanvasElement).getBoundingClientRect();
    return { offsetX: e.nativeEvent.touches[0].clientX - rect.left, offsetY: e.nativeEvent.touches[0].clientY - rect.top };
  };

  const startDrawing = (e: any) => {
    if (!contextRef.current) return;
    const { offsetX, offsetY } = getCoordinates(e);
    contextRef.current.beginPath();
    contextRef.current.moveTo(offsetX, offsetY);
    setIsDrawing(true);
  };

  const draw = (e: any) => {
    if (!isDrawing || !contextRef.current) return;
    const { offsetX, offsetY } = getCoordinates(e);
    contextRef.current.lineTo(offsetX, offsetY);
    contextRef.current.stroke();
  };

  const stopDrawing = () => { contextRef.current?.closePath(); setIsDrawing(false); };
  const clearCanvas = () => { 
    if (contextRef.current && canvasRef.current) contextRef.current.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
  };

  if (!active) return null;

  return (
    <div className="absolute inset-0 z-[100] animate-in fade-in duration-300 pointer-events-none">
      <div className="absolute inset-0 bg-blue-500/5 backdrop-blur-[2px]" />
      <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-[#131314] border border-[#303134] rounded-2xl p-2 shadow-2xl flex items-center gap-3 pointer-events-auto">
        <div className="flex items-center gap-1.5 px-3 border-r border-[#303134]">
          <Sparkles size={14} className="text-blue-400" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white">Annotation Mode</span>
        </div>
        <div className="flex items-center gap-2">
          {['#3b82f6', '#ef4444', '#10b981', '#f59e0b'].map(c => (
            <button key={c} onClick={() => setColor(c)} className={`w-6 h-6 rounded-full transition-transform active:scale-75 ${color === c ? 'ring-2 ring-white scale-110' : 'opacity-40 hover:opacity-100'}`} style={{ backgroundColor: c }} />
          ))}
        </div>
        <button onClick={clearCanvas} className="p-2 text-gray-700 hover:text-white transition-colors"><Trash2 size={16} /></button>
        <button onClick={onCancel} className="p-2 text-gray-400 hover:text-red-400 transition-colors"><X size={16} /></button>
      </div>
      <canvas ref={canvasRef} onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={stopDrawing} onMouseLeave={stopDrawing} onTouchStart={startDrawing} onTouchMove={draw} onTouchEnd={stopDrawing} className="w-full h-full cursor-crosshair pointer-events-auto" />
    </div>
  );
};

const Preview = forwardRef<any, PreviewProps>(({ files, isError, frame = 'desktop', onPreviewError, annotationActive = false, onCancelAnnotation }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useImperativeHandle(ref, () => ({
    getAnnotation: () => canvasRef.current?.toDataURL('image/png')
  }));

  const srcDoc = useMemo(() => {
    if (!files || Object.keys(files).length === 0) return '';

    const localImports: Record<string, string> = {};
    Object.entries(files).forEach(([path, content]) => {
      let key = path.startsWith('./') ? path : `./${path}`;
      const keyWithoutExt = key.replace(/\.(tsx|ts|jsx|js)$/, '');
      const blob = new Blob([content as string], { type: 'text/javascript' });
      const url = URL.createObjectURL(blob);
      localImports[key] = url;
      localImports[keyWithoutExt] = url;
    });

    const entryPoint = files['index.tsx'] ? './index.tsx' : (files['src/index.tsx'] ? './src/index.tsx' : (files['App.tsx'] ? './App.tsx' : Object.keys(localImports)[0]));

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <script src="https://cdn.tailwindcss.com"></script>
          <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
          <style>
            body { margin: 0; padding: 0; background: #fff; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
            #root { min-height: 100vh; }
          </style>
          <script type="importmap">
          {
            "imports": {
              "react": "https://esm.sh/react@18.2.0",
              "react-dom": "https://esm.sh/react-dom@18.2.0",
              "react-dom/client": "https://esm.sh/react-dom@18.2.0/client",
              "lucide-react": "https://esm.sh/lucide-react@0.344.0",
              ${Object.entries(localImports).map(([k, v]) => `"${k}": "${v}"`).join(',\n')}
            }
          }
          </script>
        </head>
        <body>
          <div id="root"></div>
          <script type="text/babel" data-type="module" data-presets="react,typescript">
            import React from 'react';
            import { createRoot } from 'react-dom/client';
            import AppEntry from '${entryPoint}';
            const root = createRoot(document.getElementById('root'));
            root.render(<AppEntry />);
          </script>
          <script>
            window.onerror = function(message, source, lineno, colno, error) {
              window.parent.postMessage({ type: 'error', message: message }, '*');
            };
            window.onunhandledrejection = function(event) {
              window.parent.postMessage({ type: 'error', message: event.reason?.message || "Unhandled Promise Rejection" }, '*');
            };
          </script>
        </body>
      </html>
    `;
  }, [files]);

  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data?.type === 'error') onPreviewError?.(e.data.message);
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onPreviewError]);

  const getContainerStyles = () => {
    switch(frame) {
      case 'mobile': return "w-[360px] h-[720px] rounded-[3rem] border-[12px] border-[#1e1e1f] shadow-2xl";
      case 'tablet': return "w-[850px] h-[600px] rounded-[2.5rem] border-[14px] border-[#1e1e1f] shadow-2xl";
      default: return "w-full h-full rounded-2xl border border-[#303134] shadow-2xl";
    }
  };

  return (
    <div className="h-full bg-[#0b0b0b] flex items-center justify-center p-6 relative overflow-hidden">
      <div className={`transition-all duration-700 ease-in-out relative flex flex-col overflow-hidden bg-white ${getContainerStyles()}`}>
        <PreviewErrorBoundary onError={(e) => onPreviewError?.(e)}>
          {annotationActive && <AnnotationLayer active={annotationActive} onCancel={onCancelAnnotation || (() => {})} canvasRef={canvasRef} />}
          {isError ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#0b0b0b] h-full">
              <AlertCircle size={48} className="text-red-600 mb-4" />
              <h3 className="text-lg font-bold text-gray-100">Build Failure</h3>
              <p className="text-sm text-gray-500 mt-2">Xivam Agent is repairing the workspace...</p>
            </div>
          ) : !files || Object.keys(files).length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#0b0b0b] h-full">
              <div className="relative mb-8"><Monitor size={80} className="text-[#1e1e1f]" /><Sparkles className="absolute -top-4 -right-4 text-blue-500 animate-pulse" size={32} /></div>
              <h3 className="text-xl font-black text-white uppercase tracking-tight">Runtime Waiting</h3>
              <p className="text-sm text-gray-500 max-w-xs mt-4">Describe your vision to see it architected and rendered here.</p>
            </div>
          ) : (
            <iframe 
              ref={iframeRef} 
              srcDoc={srcDoc} 
              className="w-full h-full border-none bg-white" 
              title="App Preview"
              sandbox="allow-scripts allow-same-origin allow-modals"
            />
          )}
        </PreviewErrorBoundary>
      </div>
      <div className="absolute bottom-6 right-8 text-[10px] font-black text-white/5 uppercase tracking-[0.5em] select-none pointer-events-none">Xivam Runtime v3.4.1</div>
    </div>
  );
});

export default Preview;
