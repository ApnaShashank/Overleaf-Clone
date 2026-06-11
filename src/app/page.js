'use client';

import React, { useState, useEffect } from 'react';
import Editor from '@/components/Editor';
import Preview from '@/components/Preview';
import Sidebar from '@/components/Sidebar';
import { parseLatex } from '@/utils/latexParser';
import { Play, Upload, Code, Eye, PanelLeft, Download } from 'lucide-react';

const initialLatex = `\\documentclass{article}
\\begin{document}

% Welcome to CodeToPaper
\\section{Introduction}
Write, compile, and preview your LaTeX documents in real-time.

\\section{Features}
\\begin{itemize}
    \\item High-fidelity PDF export
    \\item Real-time preview
    \\item Responsive mobile design
\\end{itemize}

\\section{Code Example}
Here is an example of code rendering:
\\begin{verbatim}
function helloWorld() {
  console.log("Hello, World!");
}
\\end{verbatim}

\\end{document}`;

export default function Home() {
  const [latex, setLatex] = useState(initialLatex);
  const [html, setHtml] = useState('');
  const [sections, setSections] = useState([]);
  const [isCompiling, setIsCompiling] = useState(false);
  const [editorWidth, setEditorWidth] = useState(50);
  const [sidebarWidth, setSidebarWidth] = useState(240);
  const [activeResizer, setActiveResizer] = useState(null); // 'sidebar' or 'editor'
  const [mobileView, setMobileView] = useState('editor');
  const [showSidebar, setShowSidebar] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('latex_editor_content');
    if (saved) setLatex(saved);
    const savedSidebar = localStorage.getItem('latex_editor_sidebar');
    if (savedSidebar) setSidebarWidth(parseInt(savedSidebar));
  }, []);

  // Auto-save to localStorage
  useEffect(() => {
    localStorage.setItem('latex_editor_content', latex);
  }, [latex]);

  useEffect(() => {
    localStorage.setItem('latex_editor_sidebar', sidebarWidth);
  }, [sidebarWidth]);

  const compile = () => {
    setIsCompiling(true);
    setTimeout(() => {
      const matches = [...latex.matchAll(/\\section\*?\{([^}]*)\}/g)];
      setSections(matches.map(m => m[1]));
      const rendered = parseLatex(latex);
      setHtml(rendered);
      setIsCompiling(false);
    }, 400); 
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      compile();
    }, 500);
    return () => clearTimeout(timer);
  }, [latex]);

  const handleMouseMove = (e) => {
    if (!activeResizer || typeof window === 'undefined') return;

    if (activeResizer === 'sidebar') {
      const newWidth = e.clientX;
      if (newWidth > 150 && newWidth < 400) {
        setSidebarWidth(newWidth);
      }
    } else if (activeResizer === 'editor') {
      const currentSidebarWidth = showSidebar ? sidebarWidth : 0;
      const availableWidth = window.innerWidth - currentSidebarWidth;
      const newWidth = ((e.clientX - currentSidebarWidth) / availableWidth) * 100; 
      if (newWidth > 15 && newWidth < 85) {
        setEditorWidth(newWidth);
      }
    }
  };

  const handleMouseUp = () => {
    setActiveResizer(null);
  };

  useEffect(() => {
    if (activeResizer) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    } else {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [activeResizer]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => setLatex(event.target.result);
      reader.readAsText(file);
    }
  };

  const handleSectionClick = (section) => {
    const id = section.replace(/\s+/g, '-').toLowerCase();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (isMobile) setMobileView('preview');
    }
  };

  if (!mounted) return <div className="h-screen bg-[var(--background)]" />;

  return (
    <div 
      className="flex flex-col h-screen overflow-hidden bg-[var(--background)] text-white"
      style={{ cursor: activeResizer ? 'col-resize' : 'default' }}
    >
      <input type="file" id="fileUpload" accept=".tex" className="hidden" onChange={handleFileUpload} />
      
      <header className="h-14 border-b border-[var(--border)] flex items-center justify-between px-4 glass-panel z-30 shadow-lg">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 group cursor-pointer" onClick={() => {}}>
            <div className="w-9 h-9 bg-[var(--primary)] rounded-lg flex items-center justify-center font-bold text-zinc-950 shadow-[0_0_15px_rgba(248,202,165,0.3)] group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
              <span className="text-xl">C</span>
            </div>
            <span className="text-xl font-bold tracking-tight hidden sm:block text-zinc-50 transition-colors">
              CodeTo<span className="text-[var(--primary)] font-medium">Paper</span>
            </span>
          </div>
          
          <div className="hidden md:flex items-center gap-4 border-l border-[var(--border)] pl-6">
             <button 
              onClick={() => setShowSidebar(!showSidebar)}
              className={`p-2 rounded-md transition-colors ${showSidebar ? 'text-[var(--accent-teal)] bg-[var(--primary)]/20' : 'text-gray-400 hover:bg-white/5'}`}
              title="Toggle Sidebar"
            >
              <PanelLeft size={20} />
            </button>
            <label htmlFor="fileUpload" className="flex items-center gap-2 text-gray-400 hover:text-white cursor-pointer transition-colors text-sm">
              <Upload size={16} /> <span className="hidden lg:inline">Upload .tex</span>
            </label>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={compile}
            className={`flex items-center gap-2 ${isCompiling ? 'bg-[var(--primary-light)] scale-95 opacity-80' : 'bg-[var(--primary)] hover:bg-[var(--primary-light)] btn-glow hover:-translate-y-0.5'} px-5 py-1.5 rounded-lg text-sm font-bold text-zinc-950 transition-all duration-300 shadow-[0_4px_14px_0_rgba(248,202,165,0.39)] hover:shadow-[0_6px_20px_rgba(248,202,165,0.23)] active:scale-95`}
          >
            {isCompiling ? 'Compiling...' : <><Play size={16} fill="currentColor" /> Compile</>}
          </button>
          
          <div className="flex md:hidden bg-white/5 p-1 rounded-lg border border-white/10">
            <button 
              onClick={() => setMobileView('editor')}
              className={`p-1.5 rounded-md transition-all ${mobileView === 'editor' ? 'bg-[var(--primary)] text-white shadow-md' : 'text-gray-500'}`}
            >
              <Code size={18} />
            </button>
            <button 
              onClick={() => setMobileView('preview')}
              className={`p-1.5 rounded-md transition-all ${mobileView === 'preview' ? 'bg-[var(--primary)] text-white shadow-md' : 'text-gray-500'}`}
            >
              <Eye size={18} />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden relative">
        {showSidebar && (
          <div className="absolute md:relative z-40 h-full shadow-2xl md:shadow-none flex">
            <Sidebar 
              sections={sections} 
              onSectionClick={handleSectionClick} 
              onClose={() => setShowSidebar(false)} 
              width={sidebarWidth}
            />
            {/* Sidebar Resizer */}
            {!isMobile && (
              <div 
                className="w-1 bg-transparent hover:bg-[var(--accent-teal)] cursor-col-resize z-50 transition-colors shrink-0 flex items-center justify-center group"
                onMouseDown={() => setActiveResizer('sidebar')}
              >
                <div className="w-px h-full bg-[var(--border)] group-hover:bg-transparent" />
              </div>
            )}
          </div>
        )}
        
        <div className="flex-1 flex overflow-hidden p-3 md:p-5 gap-3 bg-[var(--background)]">
          <div 
            style={{ width: !isMobile ? `calc(${editorWidth}% - 6px)` : '100%' }} 
            className={`h-full rounded-2xl overflow-hidden shadow-2xl border border-[var(--border)] bg-[var(--sidebar)] ${isMobile && mobileView !== 'editor' ? 'hidden' : 'block'}`}
          >
            <Editor value={latex} onChange={setLatex} />
          </div>
          
          {/* Editor/Preview Resizer */}
          {!isMobile && (
            <div 
              className="w-2 rounded-full bg-transparent hover:bg-[var(--accent-teal)]/30 cursor-col-resize z-10 transition-colors shrink-0 flex items-center justify-center group"
              onMouseDown={() => setActiveResizer('editor')}
            >
              <div className="absolute w-1 h-12 bg-white/10 rounded-full group-hover:bg-[var(--accent-teal)] transition-colors" />
            </div>
          )}

          <div 
            style={{ width: !isMobile ? `calc(${100 - editorWidth}% - 6px)` : '100%' }} 
            className={`h-full rounded-2xl overflow-hidden shadow-2xl border border-[var(--border)] bg-white ${isMobile && mobileView !== 'preview' ? 'hidden' : 'block'}`}
          >
            <Preview html={html} />
          </div>
        </div>
      </main>

    </div>
  );
}
