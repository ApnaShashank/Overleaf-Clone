'use client';

import React from 'react';
import { FileText, Folder, List, Settings, Search, ChevronDown, Plus, Upload } from 'lucide-react';

export default function Sidebar({ sections = [], onSectionClick }) {
  return (
    <div className="w-64 h-full bg-[#1a1a1a] border-r border-gray-800 flex flex-col select-none shrink-0">
      {/* ... search and actions ... */}
      <div className="p-3 space-y-3">
        <div className="flex items-center gap-2 bg-[#252525] px-2 py-1.5 rounded border border-gray-700">
          <Search size={14} className="text-gray-500" />
          <input 
            type="text" 
            placeholder="Search files..." 
            className="bg-transparent text-xs outline-none w-full text-gray-300"
          />
        </div>
        <div className="flex items-center gap-1 justify-between">
          <button className="flex-1 flex items-center justify-center gap-1.5 bg-[#252525] hover:bg-[#333] py-1 rounded text-[10px] uppercase font-bold text-gray-400 border border-gray-700">
            <Plus size={12} /> New File
          </button>
          <label htmlFor="fileUpload" className="flex-1 flex items-center justify-center gap-1.5 bg-[#252525] hover:bg-[#333] py-1 rounded text-[10px] uppercase font-bold text-gray-400 border border-gray-700 cursor-pointer">
            <Upload size={12} /> Upload
          </label>
        </div>
      </div>

      {/* File Tree */}
      <div className="flex-1 overflow-auto py-2">
        <div className="px-4 py-1 flex items-center gap-2 text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
          <ChevronDown size={12} /> File Tree
        </div>
        <div className="space-y-0.5 px-2">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-[#2c2c2c] rounded text-sm text-white cursor-pointer">
            <FileText size={16} className="text-green-500" />
            main.tex
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 hover:bg-[#252525] rounded text-sm text-gray-400 cursor-pointer">
            <FileText size={16} className="text-blue-500" />
            references.bib
          </div>
        </div>

        {/* Outline */}
        <div className="mt-8">
          <div className="px-4 py-1 flex items-center gap-2 text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
            <List size={12} /> Outline
          </div>
          <div className="space-y-1 px-4 text-xs text-gray-400">
            {sections.length > 0 ? (
              sections.map((section, idx) => (
                <div 
                  key={idx} 
                  className="hover:text-white cursor-pointer py-1 truncate transition-colors" 
                  title={section}
                  onClick={() => onSectionClick && onSectionClick(section)}
                >
                  {section}
                </div>
              ))
            ) : (
              <div className="italic text-gray-600 py-1">No sections found</div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Settings */}
      <div className="p-3 border-t border-gray-800 flex items-center justify-between text-gray-500">
        <Settings size={18} className="cursor-pointer hover:text-white" />
        <span className="text-[10px] font-mono">LINT: OK</span>
      </div>
    </div>
  );
}
