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
    
    // Ensure all assets (especially fonts) are fully loaded
    await document.fonts.ready;
    
    // US Letter Metrics at 96 DPI
    const widthPx = 816; // 8.5in * 96
    const heightPx = 1056; // 11in * 96
    
    const canvas = await html2canvas(previewRef.current, {
      scale: 4, // Ultra-high resolution
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      width: widthPx,
      height: heightPx,
      windowWidth: widthPx,
      windowHeight: heightPx,
      onclone: (clonedDoc) => {
        const preview = clonedDoc.getElementById('resume-preview-root');
        if (preview) {
          // Force layout to be exactly what we expect in the PDF
          preview.style.transform = 'none';
          preview.style.boxShadow = 'none';
          preview.style.margin = '0';
          preview.style.position = 'static';
          preview.style.width = `${widthPx}px`;
          preview.style.height = `${heightPx}px`;
        }
        
        // Final cleanup of CSS that might interfere with rendering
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
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'letter'
    });
    
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    
    // Use the full page since the capture already includes margins
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'SLOW');
    pdf.save('resume.pdf');
  };

  return (
    <div className="h-full bg-[#1e1e1e] flex flex-col relative overflow-hidden">
      {/* Mini Toolbar */}
      <div className="h-8 bg-[#252525] border-b border-gray-800 flex items-center justify-between px-3 z-10 shadow-sm">
        <div className="flex items-center gap-2">
           <div className="flex items-center bg-[#333] rounded px-2 py-0.5 gap-2">
            <ZoomOut size={12} className="cursor-pointer text-gray-400 hover:text-white" onClick={() => setZoom(Math.max(50, zoom - 10))} />
            <span className="text-[10px] font-mono text-gray-300 w-8 text-center">{zoom}%</span>
            <ZoomIn size={12} className="cursor-pointer text-gray-400 hover:text-white" onClick={() => setZoom(Math.min(200, zoom + 10))} />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleDownload} className="text-gray-400 hover:text-white transition-colors" title="Download PDF">
            <Download size={14} />
          </button>
          <button onClick={() => window.print()} className="text-gray-400 hover:text-white transition-colors" title="Print">
            <Printer size={14} />
          </button>
          <button 
            onClick={() => {
              if (!document.fullscreenElement) {
                previewRef.current?.parentElement?.parentElement?.requestFullscreen().catch(err => console.log(err));
              } else {
                document.exitFullscreen();
              }
            }}
            className="text-gray-400 hover:text-white transition-colors"
            title="Toggle Fullscreen"
          >
            <Maximize size={14} />
          </button>
        </div>
      </div>

      {/* Paper Viewport */}
      <div className="flex-1 overflow-auto p-8 flex justify-center bg-[#121212] custom-scrollbar">
        <div className="relative transition-all duration-300 ease-out origin-top" style={{ transform: `scale(${zoom / 100})` }}>
          {/* Load LaTeX-style fonts */}
          <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/lmodern@1.0.0/dist/lmodern.css" />
          
          <div 
            ref={previewRef}
            id="resume-preview-root"
            className="w-[8.5in] min-h-[11in] transition-opacity duration-300"
            style={{ 
              backgroundColor: '#ffffff',
              color: '#000000',
              boxShadow: zoom > 0 ? '0 20px 50px rgba(0,0,0,0.5)' : 'none',
              height: 'fit-content',
              padding: '24px 34px 28px 34px',
              fontFamily: '"Latin Modern Roman", "Computer Modern", serif',
              fontSize: '11pt',
              lineHeight: '1.15',
              overflow: 'visible',
              boxSizing: 'border-box'
            }}
          >
            <style jsx global>{`
              .latex-preview-content { 
                width: 100%;
              }
              .latex-preview-content h1 { 
                font-size: 22pt; 
                font-weight: 700;
                text-align: center;
                text-transform: uppercase;
                font-variant: small-caps;
                margin: 0;
                line-height: 1;
                margin-top: 18px;
              }
              .latex-preview-content h2 { 
                font-size: 13.5pt; 
                font-weight: 700; 
                border-bottom: 1px solid #000; 
                margin-top: 10px; 
                margin-bottom: 5px; 
                padding-bottom: 3px;
                text-transform: uppercase;
                letter-spacing: 0.3px;
                width: 100%;
                display: block;
              }
              .latex-preview-content h3 { 
                font-size: 11pt; 
                font-weight: 700; 
                margin-top: 4px;
                margin-bottom: 2px;
              }
              .latex-preview-content p { 
                font-size: 9.5pt;
                line-height: 1.08;
                margin-top: 5px;
                margin-bottom: 0;
                text-align: justify;
              }
              .latex-preview-content a { 
                color: #000; 
                text-decoration: none;
              }
              .latex-preview-content ul {
                list-style: none;
                padding: 0;
                margin: 0;
              }
            `}</style>
            <div className="latex-preview-content" dangerouslySetInnerHTML={{ __html: html }} />
          </div>
        </div>
      </div>

      {/* Floating Download Action (Overleaf Style) */}
      <div className="absolute top-12 left-4 z-20">
        <button 
          onClick={handleDownload}
          className="bg-[#47a141] hover:bg-[#3d8b38] text-white px-3 py-1.5 rounded-sm flex items-center gap-2 text-xs font-bold shadow-lg transition-all"
        >
          <Download size={14} /> Download PDF
        </button>
      </div>
    </div>
  );
}
