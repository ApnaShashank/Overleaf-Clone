'use client';

import React from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { StreamLanguage } from '@codemirror/language';
import { stex } from '@codemirror/legacy-modes/mode/stex';
import { vscodeDark } from '@uiw/codemirror-theme-vscode';

export default function Editor({ value, onChange }) {
  return (
    <div className="h-full border-r border-gray-800 bg-[#1e1e1e] overflow-hidden flex flex-col">
      <div className="h-10 bg-[#252525] border-b border-gray-800 flex items-center px-4">
        <span className="text-gray-400 text-xs font-mono">main.tex</span>
      </div>
      <div className="flex-1 overflow-auto">
        <CodeMirror
          value={value}
          height="100%"
          theme={vscodeDark}
          extensions={[StreamLanguage.define(stex)]}
          onChange={(val) => onChange(val)}
          className="text-sm font-mono"
        />
      </div>
    </div>
  );
}
