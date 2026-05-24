'use client';

import React from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { StreamLanguage } from '@codemirror/language';
import { stex } from '@codemirror/legacy-modes/mode/stex';
import { vscodeDark } from '@uiw/codemirror-theme-vscode';

export default function Editor({ value, onChange }) {
  return (
    <div className="h-full border-r border-[var(--border)] bg-[var(--background)] overflow-hidden flex flex-col">
      <div className="h-10 glass-panel border-b border-[var(--border)] flex items-center px-4 justify-between z-10 relative">
        <span className="text-zinc-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] animate-pulse"></div> Editor — main.tex</span>
        <div className="flex gap-1.5">
          <div className="w-2 h-2 rounded-full bg-white/10"></div>
          <div className="w-2 h-2 rounded-full bg-white/10"></div>
          <div className="w-2 h-2 rounded-full bg-white/10"></div>
        </div>
      </div>
      <div className="flex-1 overflow-hidden h-full">
        <CodeMirror
          value={value}
          height="100%"
          theme={vscodeDark}
          extensions={[StreamLanguage.define(stex)]}
          onChange={(val) => onChange(val)}
          className="text-sm font-mono selection:bg-[var(--primary)]/50 h-full"
        />
      </div>
    </div>
  );
}
