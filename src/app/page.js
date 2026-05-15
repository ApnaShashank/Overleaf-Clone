'use client';

import React, { useState, useEffect } from 'react';
import Editor from '@/components/Editor';
import Preview from '@/components/Preview';
import Sidebar from '@/components/Sidebar';
import { parseLatex } from '@/utils/latexParser';
import { Share2, Menu, Play, History, Settings, ChevronRight, HelpCircle, Upload } from 'lucide-react';

const initialLatex = `\\documentclass{article}
\\begin{document}

% Start writing your LaTeX document here

\\end{document}`;

export default function Home() {
  const [latex, setLatex] = useState(initialLatex);
  const [html, setHtml] = useState('');
  const [sections, setSections] = useState([]);
  const [isCompiling, setIsCompiling] = useState(false);
  const [editorWidth, setEditorWidth] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('overleaf_clone_latex');
    if (saved) setLatex(saved);
  }, []);

  // Auto-save to localStorage
  useEffect(() => {
    localStorage.setItem('overleaf_clone_latex', latex);
  }, [latex]);

  const compile = () => {
    setIsCompiling(true);
    setTimeout(() => {
      // Extract sections for outline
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
    }, 500); // Debounce
    return () => clearTimeout(timer);
  }, [latex]);

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    // Calculate new width percentage. Sidebar is 256px wide.
    const newWidth = ((e.clientX - 256) / (window.innerWidth - 256)) * 100; 
    if (newWidth > 20 && newWidth < 80) {
      setEditorWidth(newWidth);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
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
  }, [isDragging]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setLatex(event.target.result);
      };
      reader.readAsText(file);
    }
  };

  const handleSectionClick = (section) => {
    const id = section.replace(/\s+/g, '-').toLowerCase();
    const element = document.getElementById(id);
    if (element) {
      // Scroll smoothly with a little offset
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div 
      className="flex flex-col h-screen overflow-hidden bg-[#0e0e0e] text-white"
      style={{ cursor: isDragging ? 'col-resize' : 'default' }}
    >
      {/* ... hidden file input ... */}
      <input 
        type="file" 
        id="fileUpload" 
        accept=".tex" 
        className="hidden" 
        onChange={handleFileUpload}
      />
      
      {/* Top Header */}
      <header className="h-12 border-b border-gray-800 flex items-center justify-between px-4 bg-[#1a1a1a]">
        {/* ... header content ... */}
        <div className="flex items-center gap-4">
          <div className="w-7 h-7 bg-[#47a141] rounded-sm flex items-center justify-center font-bold italic text-white text-lg cursor-pointer" onClick={() => window.location.reload()}>O</div>
          <div className="flex items-center gap-1 text-sm font-medium text-gray-300">
            <span className="hover:text-white cursor-pointer transition-colors">Projects</span>
            <ChevronRight size={14} className="text-gray-600" />
            <span className="text-white">shashank_resume</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <label htmlFor="fileUpload" className="flex items-center gap-2 bg-[#252525] hover:bg-[#333] border border-gray-700 px-3 py-1.5 rounded-sm text-sm font-medium text-gray-300 cursor-pointer transition-all">
            <Upload size={14} /> Upload .tex
          </label>
          <button className="flex items-center gap-2 bg-[#47a141] hover:bg-[#3d8b38] px-3 py-1.5 rounded-sm text-sm font-medium transition-colors">
            <Share2 size={16} /> Share
          </button>
          <div className="w-8 h-8 rounded-full bg-gray-700 overflow-hidden border border-gray-600">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Brijesh" alt="User" />
          </div>
        </div>
      </header>

      {/* Toolbar */}
      <div className="h-10 border-b border-gray-800 flex items-center px-4 bg-[#1a1a1a] justify-between">
        <div className="flex items-center gap-4 text-xs font-medium text-gray-400">
          <span className="flex items-center gap-1 cursor-pointer hover:text-white"><Menu size={14} /> Menu</span>
          <div className="w-px h-4 bg-gray-700 mx-2"></div>
          <span className="cursor-pointer hover:text-white">File</span>
          <span className="cursor-pointer hover:text-white">Edit</span>
          <span className="cursor-pointer hover:text-white">View</span>
          <span className="cursor-pointer hover:text-white">Format</span>
        </div>
        <div className="flex items-center gap-4">
           <button 
            onClick={compile}
            className={`flex items-center gap-2 ${isCompiling ? 'bg-blue-600' : 'bg-[#47a141]'} px-4 py-1 rounded-sm text-xs font-bold uppercase transition-all shadow-sm`}
          >
            {isCompiling ? 'Compiling...' : <><Play size={14} fill="currentColor" /> Recompile</>}
          </button>
          <div className="flex items-center gap-3 text-gray-500">
            <History size={16} className="cursor-pointer hover:text-white" />
            <Settings size={16} className="cursor-pointer hover:text-white" />
            <HelpCircle size={16} className="cursor-pointer hover:text-white" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        <Sidebar sections={sections} onSectionClick={handleSectionClick} />
        <div className="flex-1 flex overflow-hidden">
          <div style={{ width: `${editorWidth}%` }} className="h-full">
            <Editor value={latex} onChange={setLatex} />
          </div>
          
          {/* Draggable Resizer */}
          <div 
            className="w-1.5 bg-gray-800 hover:bg-[#47a141] cursor-col-resize z-10 transition-colors shrink-0"
            onMouseDown={() => setIsDragging(true)}
          />

          <div style={{ width: `${100 - editorWidth}%` }} className="h-full">
            <Preview html={html} />
          </div>
        </div>
      </main>

      {/* Bottom Status Bar */}
      <footer className="h-6 bg-[#007acc] flex items-center px-4 justify-between text-[10px] font-medium uppercase tracking-wider">
        <div className="flex items-center gap-4">
          <span>LaTeX MODE</span>
          <span>UTF-8</span>
          <span>Ln 1, Col 1</span>
        </div>
        <div>
          {isCompiling ? 'Updating preview...' : 'Document is up to date'}
        </div>
      </footer>
    </div>
  );
}
