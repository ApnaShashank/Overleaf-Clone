'use client';

import React, { useRef, useState } from 'react';
import { Download, ZoomIn, ZoomOut, Maximize, Printer } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function Preview({ html }) {
  const previewRef = useRef(null);
  const [zoom, setZoom] = useState(100);

  const handleDownload = async () => {
    if (!previewRef.current) return;
    await document.fonts.ready;
    const widthPx = 816;
    
    const canvas = await html2canvas(previewRef.current, {
      scale: 3, 
      useCORS: true,
      allowTaint: false,
      backgroundColor: '#ffffff',
      logging: false,
      width: widthPx,
      windowWidth: widthPx,
      onclone: (clonedDoc) => {
        const preview = clonedDoc.getElementById('resume-preview-root');
        if (preview) {
          preview.style.transform = 'none';
          preview.style.boxShadow = 'none';
          preview.style.margin = '0';
          preview.style.position = 'static';
          preview.style.width = `${widthPx}px`;
          preview.style.height = 'auto'; // Capture full length of the content
          
          // Reset the container constraints in the cloned DOM to prevent horizontal wrapping
          const parent = preview.parentElement;
          if (parent) {
            parent.style.width = `${widthPx}px`;
            parent.style.height = 'auto';
            parent.style.minHeight = '0';
            parent.style.transform = 'none';
          }
        }
        const styleTags = Array.from(clonedDoc.getElementsByTagName('style'));
        styleTags.forEach(tag => {
          if (tag.textContent) {
            const cleanedContent = tag.textContent.replace(/[^{}]*\{[^{}]*(lab|oklch)\([^}]*\)[^{}]*\}/g, '');
            tag.textContent = cleanedContent;
          }
        });
      }
    });
    
    const imgData = canvas.toDataURL('image/png', 1.0);
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
    const pdfWidth = pdf.internal.pageSize.getWidth();
    // Calculate aspect ratio height to prevent squishing
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    
    let heightLeft = pdfHeight;
    let position = 0;
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight, undefined, 'FAST');
    heightLeft -= pageHeight;
    
    // Fix: changed >= 0 to > 1 to avoid extra blank page split due to float precision
    while (heightLeft > 1) {
      position = heightLeft - pdfHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight, undefined, 'FAST');
      heightLeft -= pageHeight;
    }
    
    pdf.save('latex_document.pdf');
  };

  const handleWheel = (e) => {
    if (e.ctrlKey) {
      e.preventDefault();
      if (e.deltaY < 0) {
        setZoom(prev => Math.min(200, prev + 5));
      } else {
        setZoom(prev => Math.max(50, prev - 5));
      }
    }
  };

  return (
    <div className="h-full bg-[var(--background)] flex flex-col relative overflow-hidden">
      {/* Preview Toolbar */}
      <div className="h-10 glass-panel border-b border-[var(--border)] flex items-center justify-between px-4 z-10 shadow-md relative">
        <div className="flex items-center gap-4">
          <span className="text-zinc-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div> Output — PDF View</span>
          <div className="flex items-center bg-white/5 rounded-full px-3 py-1 gap-3 border border-white/5">
            <ZoomOut size={14} className="cursor-pointer text-gray-500 hover:text-[var(--accent-teal)] transition-colors" onClick={() => setZoom(Math.max(50, zoom - 10))} />
            <span className="text-[10px] font-bold text-gray-400 w-10 text-center">{zoom}%</span>
            <ZoomIn size={14} className="cursor-pointer text-gray-500 hover:text-[var(--accent-teal)] transition-colors" onClick={() => setZoom(Math.min(200, zoom + 10))} />
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={handleDownload} 
            className="flex items-center gap-2 bg-[var(--primary)] hover:bg-[var(--primary-light)] text-zinc-950 px-4 py-1 rounded-full text-[10px] font-bold transition-all duration-300 shadow-md hover:shadow-[0_0_15px_rgba(248,202,165,0.4)] active:scale-95 hover:-translate-y-0.5"
          >
            <Download size={14} /> EXPORT PDF
          </button>
          <div className="h-4 w-px bg-[var(--border)]"></div>
          <button onClick={() => window.print()} className="text-gray-500 hover:text-white transition-colors">
            <Printer size={16} />
          </button>
          <button 
            onClick={() => {
              if (!document.fullscreenElement) {
                previewRef.current?.parentElement?.parentElement?.requestFullscreen().catch(err => console.log(err));
              } else {
                document.exitFullscreen();
              }
            }}
            className="text-gray-500 hover:text-white transition-colors"
          >
            <Maximize size={16} />
          </button>
        </div>
      </div>

      {/* Paper Viewport */}
      <div 
        className="flex-1 overflow-auto p-4 md:p-8 bg-[var(--background)] custom-scrollbar"
        onWheel={handleWheel}
      >
        <div 
          className="mx-auto transition-all duration-300 ease-out origin-top" 
          style={{ 
            width: `calc(8.5in * ${zoom / 100})`,
            minHeight: `calc(11in * ${zoom / 100})`,
          }}
        >
          <div 
            ref={previewRef}
            id="resume-preview-root"
            className="w-[8.5in] min-h-[11in] origin-top-left"
            style={{ 
              backgroundColor: '#ffffff',
              color: '#000000',
              boxShadow: zoom > 0 ? '0 10px 40px rgba(0,0,0,0.4)' : 'none',
              height: 'fit-content',
              padding: '0.3in 0.4in', // Matched tight LaTeX margins (0.3in top/bottom, 0.4in sides)
              fontFamily: '"IBM Plex Sans", "Inter", -apple-system, sans-serif',
              fontSize: '10pt', // Base size 10pt (matches Overleaf body font)
              lineHeight: '1.35',
              overflow: 'visible',
              boxSizing: 'border-box',
              transform: `scale(${zoom / 100})`,
            }}
          >
            <style jsx global>{`
              .latex-preview-content { width: 100%; }
              .latex-preview-content h1 { 
                font-size: 24pt; 
                font-weight: 700; 
                text-align: center; 
                text-transform: uppercase; 
                font-variant: small-caps; 
                margin: 0; 
                line-height: 1.2; 
                margin-top: 5px; 
                margin-bottom: 4px;
                font-family: KaTeX_Main, "Latin Modern Roman", "Computer Modern", Georgia, serif !important;
              }
              /* Apply serif font to small-caps sections (like name headings) */
              .latex-preview-content span[style*="font-variant: small-caps"] {
                font-family: KaTeX_Main, "Latin Modern Roman", "Computer Modern", Georgia, serif !important;
              }
              .latex-preview-content h2 { 
                font-size: 11pt; /* Overleaf 11.95pt matches base 11pt, which is scaled relative to 10pt */
                font-weight: 700; 
                margin-top: 14px; 
                margin-bottom: 0px; 
                text-transform: uppercase; 
                letter-spacing: 0.5px; 
                width: 100%; 
                display: block; 
              }
              .latex-preview-content hr { 
                display: block !important; 
                border: none; 
                border-top: 1.5px solid #000; 
                margin-top: 3px; 
                margin-bottom: 6px; 
              }
              .latex-preview-content h3 { font-size: 11pt; font-weight: 700; margin-top: 6px; margin-bottom: 2px; }
              .latex-preview-content p { font-size: 10pt; line-height: 1.35; margin-top: 0; margin-bottom: 6px; text-align: left; }
              .latex-preview-content a { color: #000; text-decoration: none; }
              .latex-preview-content ul { list-style: none; padding: 0; margin: 0; }
              .latex-preview-content ul.latex-list {
                list-style: none;
                padding-left: 0;
                margin-top: 4px;
                margin-bottom: 4px;
              }
              .latex-preview-content li.latex-list-item {
                display: flex;
                align-items: flex-start;
                margin-bottom: 2px;
              }
              .latex-preview-content span.latex-list-bullet {
                flex-shrink: 0;
                font-size: 10pt;
                line-height: 1.35;
                margin-right: 8px;
                display: inline-block;
              }
              .latex-preview-content div.latex-list-content {
                font-size: 10pt;
                line-height: 1.35;
                text-align: left;
              }
              .latex-preview-content pre { 
                background-color: #f6f8fa; 
                border-radius: 6px; 
                padding: 12px; 
                overflow-x: auto; 
                margin-top: 10px; 
                margin-bottom: 10px;
                font-family: ui-monospace, SFMono-Regular, SF Mono, Menlo, Consolas, Liberation Mono, monospace;
                font-size: 8.5pt;
                line-height: 1.45;
                border: 1px solid #e1e4e8;
              }
              .latex-preview-content code {
                font-family: ui-monospace, SFMono-Regular, SF Mono, Menlo, Consolas, Liberation Mono, monospace;
                background-color: rgba(175, 184, 193, 0.2);
                border-radius: 3px;
                padding: 0.2em 0.4em;
                font-size: 85%;
              }
              .latex-preview-content pre code {
                background-color: transparent;
                padding: 0;
                font-size: 100%;
              }
            `}</style>
            <div className="latex-preview-content" dangerouslySetInnerHTML={{ __html: html }} />
          </div>
        </div>
      </div>
    </div>
  );
}

