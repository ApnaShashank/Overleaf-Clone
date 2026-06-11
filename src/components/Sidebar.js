'use client';

import React from 'react';
import { FileText, List, Search, ChevronDown, Plus, Upload, X } from 'lucide-react';

export default function Sidebar({ sections = [], onSectionClick, onClose, width = 240 }) {
  return (
    <div 
      className="h-full bg-[var(--sidebar)] border-r border-[var(--border)] flex flex-col select-none shrink-0 transition-all"
      style={{ width: `${width}px` }}
    >
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-[var(--border)]">
        <span className="font-bold text-zinc-100">Outline</span>
        <button onClick={onClose} className="p-1 hover:bg-white/10 rounded transition-colors text-zinc-400 hover:text-white">
          <X size={20} />
        </button>
      </div>

      <div className="p-4 space-y-4">
        <div className="flex items-center gap-2 bg-white/5 px-3 py-2 rounded-lg border border-white/5 focus-within:border-[var(--accent-teal)] transition-all">
          <Search size={14} className="text-gray-500" />
          <input 
            type="text" 
            placeholder="Search..." 
            className="bg-transparent text-xs outline-none w-full text-gray-300 placeholder:text-gray-600"
          />
        </div>
        
        <div className="flex gap-2">
           <button className="flex-1 flex items-center justify-center gap-2 bg-[var(--primary)] hover:bg-[var(--primary-light)] hover:-translate-y-0.5 py-2 rounded-lg text-[10px] font-bold text-zinc-950 transition-all duration-300 shadow-md hover:shadow-[0_0_15px_rgba(248,202,165,0.4)]">
            <Plus size={14} /> NEW
          </button>
          <label htmlFor="fileUpload" className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 hover:-translate-y-0.5 py-2 rounded-lg text-[10px] font-bold text-zinc-300 border border-white/5 cursor-pointer transition-all duration-300">
            <Upload size={14} /> IMPORT
          </label>
        </div>
      </div>

      {/* File Tree - Simplified */}
      <div className="flex-1 overflow-auto px-2">
        <div className="px-3 py-2 flex items-center gap-2 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
          <ChevronDown size={12} /> Project Files
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-3 px-4 py-2 bg-white/5 border-l-2 border-[var(--primary)] text-sm text-zinc-200 cursor-pointer group hover:bg-white/10 transition-colors">
            <FileText size={16} className="text-[var(--primary)] group-hover:scale-110 transition-transform" />
            <span className="font-medium">main.tex</span>
          </div>
        </div>

        {/* Outline */}
        <div className="mt-8">
          <div className="px-3 py-2 flex items-center gap-2 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
            <List size={12} /> Outline
          </div>
          <div className="space-y-1 px-1">
            {sections.length > 0 ? (
              sections.map((section, idx) => (
                <div 
                  key={idx} 
                  className="px-4 py-1.5 hover:bg-white/5 hover:text-[var(--primary)] text-zinc-400 cursor-pointer text-xs truncate transition-colors rounded-md animate-slide-in" 
                  style={{ animationDelay: `${idx * 0.05}s`, opacity: 0 }}
                  title={section}
                  onClick={() => onSectionClick && onSectionClick(section)}
                >
                  {section}
                </div>
              ))
            ) : (
              <div className="px-4 py-2 italic text-gray-600 text-[11px]">No sections found</div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
