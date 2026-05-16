'use client';

import React, { useState, useEffect } from 'react';
import Editor from '@/components/Editor';
import Preview from '@/components/Preview';
import Sidebar from '@/components/Sidebar';
import { parseLatex } from '@/utils/latexParser';
import { Play, Upload, Code, Eye, PanelLeft, Download } from 'lucide-react';

const initialLatex = `\\documentclass{article}
\\begin{document}

% Welcome to Paphra - Your Modern LaTeX Editor
\\section{Introduction}
Paphra provides a clean and responsive environment for your LaTeX documents.

\\section{Features}
\\begin{itemize}
    \\item High-fidelity PDF export
    \\item Real-time preview
    \\item Mobile-friendly design
\\end{itemize}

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
    const saved = localStorage.getItem('paphra_latex');
    if (saved) setLatex(saved);
    const savedSidebar = localStorage.getItem('paphra_sidebar_width');
    if (savedSidebar) setSidebarWidth(parseInt(savedSidebar));
  }, []);

  // Auto-save to localStorage
  useEffect(() => {
    localStorage.setItem('paphra_latex', latex);
  }, [latex]);

  useEffect(() => {
    localStorage.setItem('paphra_sidebar_width', sidebarWidth);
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
      
      <header className="h-14 border-b border-[var(--border)] flex items-center justify-between px-4 bg-[var(--header)] z-30 shadow-lg">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 group cursor-pointer" onClick={() => {}}>
            <div className="w-9 h-9 bg-[var(--primary)] rounded-lg flex items-center justify-center font-bold text-white shadow-[0_0_15px_rgba(64,31,93,0.5)] group-hover:scale-105 transition-transform">
              <span className="text-[var(--accent-peach)] text-xl">P</span>
            </div>
            <span className="text-xl font-bold tracking-tight hidden sm:block">
              Paphra<span className="text-[var(--accent-teal)]">.</span>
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
            className={`flex items-center gap-2 ${isCompiling ? 'bg-[var(--primary-light)]' : 'bg-[var(--accent-teal)] hover:bg-[#6ab49c]'} px-4 py-1.5 rounded-lg text-sm font-bold text-[#1a0f2e] transition-all shadow-lg active:scale-95`}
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
        
        <div className="flex-1 flex overflow-hidden">
          <div 
            style={{ width: !isMobile ? `${editorWidth}%` : '100%' }} 
            className={`h-full ${isMobile && mobileView !== 'editor' ? 'hidden' : 'block'}`}
          >
            <Editor value={latex} onChange={setLatex} />
          </div>
          
          {/* Editor/Preview Resizer */}
          {!isMobile && (
            <div 
              className="w-1 bg-transparent hover:bg-[var(--accent-teal)] cursor-col-resize z-10 transition-colors shrink-0 flex items-center justify-center group"
              onMouseDown={() => setActiveResizer('editor')}
            >
              <div className="w-px h-full bg-[var(--border)] group-hover:bg-transparent" />
              <div className="absolute w-1 h-8 bg-white/20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          )}

          <div 
            style={{ width: !isMobile ? `${100 - editorWidth}%` : '100%' }} 
            className={`h-full ${isMobile && mobileView !== 'preview' ? 'hidden' : 'block'}`}
          >
            <Preview html={html} />
          </div>
        </div>
      </main>

    </div>
  );
}
