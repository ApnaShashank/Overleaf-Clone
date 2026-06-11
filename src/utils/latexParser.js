import katex from 'katex';
import 'katex/dist/katex.min.css';

export function parseLatex(latex) {
  if (!latex) return '';

  let html = latex;

  // 1. Strip comments
  html = html.replace(/%.*$/gm, '');

  // 2. Metadata storage
  let docTitle = '';
  let docAuthor = '';
  let docDate = '';

  const titleMatch = html.match(/\\title\{([^}]*)\}/);
  if (titleMatch) docTitle = titleMatch[1];

  const authorMatch = html.match(/\\author\{([^}]*)\}/);
  if (authorMatch) docAuthor = authorMatch[1];

  const dateMatch = html.match(/\\date\{([^}]*)\}/);
  if (dateMatch) docDate = dateMatch[1];

  // Strip Preamble: Everything before \begin{document} shouldn't be rendered as text
  const docStart = html.indexOf('\\begin{document}');
  if (docStart !== -1) {
    html = html.substring(docStart + 16);
  }
  html = html.replace(/\\end\{document\}/g, '');

  // Pre-process code blocks before anything else touches them
  const codeBlocks = [];
  let codeCounter = 0;
  
  html = html.replace(/\\begin\{(verbatim|lstlisting)\}(?:\[[^\]]*\])?([\s\S]*?)\\end\{\1\}/g, (match, env, code) => {
    const placeholder = `___CODE_BLOCK_${codeCounter}___`;
    const escapedCode = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    codeBlocks.push(`<pre><code>${escapedCode}</code></pre>`);
    codeCounter++;
    return placeholder;
  });

  // Font sizes: wrap the content in spans with precise pt sizes
  const sizeMap = {
    'Huge': '22pt', 'huge': '20pt', 'LARGE': '18pt', 'Large': '16pt', 'large': '14pt',
    'normalsize': '11pt', 'small': '9.5pt', 'footnotesize': '8pt', 'scriptsize': '7pt', 'tiny': '6pt'
  };
  
  Object.keys(sizeMap).forEach(size => {
    // Exact mapping for body text
    const regex = new RegExp(`\\\\${size}\\s*(?:\\{([\\s\\S]*?)\\})?`, 'g');
    html = html.replace(regex, (match, p1) => {
      const fontSize = size === 'small' ? '9.5pt' : sizeMap[size];
      return p1 ? `<span style="font-size: ${fontSize}; line-height: 1.08;">${p1}</span>` : `<span style="font-size: ${fontSize}; line-height: 1.08;">`;
    });
  });

  // Small caps and bold series
  html = html.replace(/\\scshape\s*(?:\\{([\\s\\S]*?)\\})?/g, (match, p1) => p1 ? `<span style="font-variant: small-caps;">${p1}</span>` : `<span style="font-variant: small-caps;">`);
  html = html.replace(/\\bfseries\s*(?:\\{([\\s\\S]*?)\\})?/g, (match, p1) => p1 ? `<span style="font-weight: bold;">${p1}</span>` : `<span style="font-weight: bold;">`);

  // 3. Inline Formatting (run before links and environments to prevent nested brace regex failures)
  html = html.replace(/\\textbf\s*\{([^}]*)\}/g, '<strong>$1</strong>');
  html = html.replace(/\\textit\s*\{([^}]*)\}/g, '<em>$1</em>');
  html = html.replace(/\\underline\s*\{([^}]*)\}/g, '<u class="underline">$1</u>');

  // 4. Links & Icons
  html = html.replace(/\\href\s*\{([^}]*)\}\s*\{([^}]*)\}/g, '<a href="$1" style="color: #000; text-decoration: none;">$2</a>');
  
  const icons = {
    '\\\\faEnvelope': '<span style="display: inline-block; width: 14px; height: 11px; margin-right: 4px; vertical-align: -1px;"><svg viewBox="0 0 512 512" style="width:11px;height:11px;display:block;fill:currentColor;"><path d="M48 64C21.5 64 0 85.5 0 112c0 15.1 7.1 29.3 19.2 38.4L236.8 313.6c11.4 8.5 27 8.5 38.4 0L492.8 150.4c12.1-9.1 19.2-23.3 19.2-38.4c0-26.5-21.5-48-48-48H48zM0 176V384c0 35.3 28.7 64 64 64H448c35.3 0 64-28.7 64-64V176L294.4 339.2c-22.8 17.1-54 17.1-76.8 0L0 176z"/></svg></span>',
    '\\\\faLinkedin': '<span style="display: inline-block; width: 14px; height: 11px; margin-right: 4px; vertical-align: -1px;"><svg viewBox="0 0 448 512" style="width:11px;height:11px;display:block;fill:currentColor;"><path d="M416 32H31.9C14.3 32 0 46.5 0 64.3v383.4C0 465.5 14.3 480 31.9 480H416c17.6 0 32-14.5 32-32.3V64.3c0-17.8-14.4-32.3-32-32.3zM135.4 416H69V202.2h66.5V416zm-33.2-243c-21.3 0-38.5-17.3-38.5-38.5S80.9 96 102.2 96c21.2 0 38.5 17.3 38.5 38.5 0 21.3-17.2 38.5-38.5 38.5zm282.1 243h-66.4V312c0-24.8-.5-56.7-34.5-56.7-34.6 0-39.9 27-39.9 54.9V416h-66.4V202.2h63.7v29.2h.9c8.9-16.8 30.6-34.5 62.9-34.5 67.2 0 79.7 44.3 79.7 101.9V416z"/></svg></span>',
    '\\\\faGithub': '<span style="display: inline-block; width: 14px; height: 11px; margin-right: 4px; vertical-align: -1px;"><svg viewBox="0 0 496 512" style="width:11px;height:11px;display:block;fill:currentColor;"><path d="M165.9 397.4c0 2-2.3 3.6-5.2 3.6-3.3 .3-5.6-1.3-5.6-3.6 0-2 2.3-3.6 5.2-3.6 3-.3 5.6 1.3 5.6 3.6zm-31.1-4.5c-.7 2 1.3 4.3 4.3 4.9 2.6 1 5.6 0 6.2-2s-1.3-4.3-4.3-5.2c-2.6-.7-5.5 .3-6.2 2.3zm44.2-1.7c-2.9 .7-4.9 2.6-4.6 4.9 .3 2 2.9 3.3 5.9 2.6 2.9-.7 4.9-2.6 4.6-4.6-.3-1.9-3-3.2-5.9-2.9zM244.8 8C106.1 8 0 113.3 0 252c0 110.9 69.8 205.8 169.5 239.2 12.8 2.3 17.3-5.6 17.3-12.1 0-6.2-.3-40.4-.3-61.4 0 0-70 15-84.7-29.8 0 0-11.4-29.1-27.8-36.6 0 0-22.9-15.7 1.6-15.4 0 0 24.9 2 38.6 25.8 21.9 38.6 58.6 27.5 72.9 20.9 2.3-16 8.8-27.1 16-33.7-55.9-6.2-112.3-14.3-112.3-110.5 0-27.5 7.6-41.3 23.6-58.9-2.6-6.5-11.1-33.3 2.6-67.9 20.9-6.5 69 27 69 27 20-5.6 41.5-8.5 62.8-8.5s42.8 2.9 62.8 8.5c0 0 48.1-33.6 69-27 13.7 34.7 5.2 61.4 2.6 67.9 16 17.7 25.8 31.5 25.8 58.9 0 96.5-58.9 104.2-114.8 110.5 9.2 7.9 17 22.9 17 46.4 0 33.7-.3 75.4-.3 83.6 0 6.5 4.6 14.4 17.3 12.1C428.2 457.8 496 362.9 496 252 496 113.3 383.5 8 244.8 8zM97.2 352.9c-1.3 1-1 3.3 .7 5.2 1.6 1.6 3.9 2.3 5.2 1 1.3-1 1-3.3-.7-5.2-1.6-1.6-3.9-2.3-5.2-1zm-10.8-8.1c-.7 1.3 .3 2.9 2.3 3.9 1.6 1 3.6 .7 4.3-.7 .7-1.3-.3-2.9-2.3-3.9-2-.6-3.6-.3-4.3 .7zm32.4 35.6c-1.6 1.3-1 4.3 1.3 6.2 2.3 2.3 5.2 2.6 6.5 1 1.3-1.3 .7-4.3-1.3-6.2-2.2-2.3-5.2-2.6-6.5-1zm-11.4-14.7c-1.6 1-1.6 3.6 0 5.9 1.6 2.3 4.3 3.3 5.6 2.3 1.6-1.3 1.6-3.9 0-6.2-1.4-2.3-4-3.3-5.6-2z"/></svg></span>',
    '\\\\faGlobe': '<span style="display: inline-block; width: 14px; height: 11px; margin-right: 4px; vertical-align: -1px;"><svg viewBox="0 0 512 512" style="width:11px;height:11px;display:block;fill:currentColor;"><path d="M352 256c0 22.2-1.2 43.6-3.3 64H163.3c-2.2-20.4-3.3-41.8-3.3-64s1.2-43.6 3.3-64H348.7c2.2 20.4 3.3 41.8 3.3 64zm28.8-64H503.9c5.3 20.5 8.1 41.9 8.1 64s-2.8 43.5-8.1 64H380.8c2.1-20.6 3.2-42 3.2-64s-1.1-43.4-3.2-64zm112.6-32H376.7c-10-63.9-29.8-117.4-55.3-151.6c78.3 20.7 142 77.5 171.9 151.6zm-149.1 0H167.7c6.1-36.4 15.5-68.6 27-94.7c10.5-23.6 22.2-40.7 33.5-51.5C239.4 3.2 248.7 0 256 0s16.6 3.2 27.8 13.8c11.3 10.8 23 27.9 33.5 51.5c11.6 26 20.9 58.2 27 94.7zm-209 0H18.6C48.6 85.9 112.2 29.1 190.6 8.4C165.1 42.6 145.3 96.1 135.3 160zM8.1 192H131.2c-2.1 20.6-3.2 42-3.2 64s1.1 43.4 3.2 64H8.1C2.8 299.5 0 278.1 0 256s2.8-43.5 8.1-64zM194.7 446.6c-11.6-26-20.9-58.2-27-94.6H344.3c-6.1 36.4-15.5 68.6-27 94.6c-10.5 23.6-22.2 40.7-33.5 51.5C272.6 508.8 263.3 512 256 512s-16.6-3.2-27.8-13.8c-11.3-10.8-23-27.9-33.5-51.5zM135.3 352c10 63.9 29.8 117.4 55.3 151.6C112.2 482.9 48.6 426.1 18.6 352H135.3zm358.1 0c-30 74.1-93.6 130.9-171.9 151.6c25.5-34.2 45.2-87.7 55.3-151.6H493.4z"/></svg></span>'
  };
  Object.keys(icons).forEach(icon => {
    html = html.replace(new RegExp(icon, 'g'), icons[icon]);
  });
  html = html.replace(/\\fa[a-zA-Z0-9]+/g, '');

  html = html.replace(/\\\\/g, '<br/>');
  html = html.replace(/&/g, ' ');

  // 5. Environments & Custom Resume Macros
  // Center
  html = html.replace(/\\begin\{center\}([\s\S]*?)\\end\{center\}/g, '<div style="text-align: center; margin-bottom: 6px;">$1</div>');
  
  // Custom Resume Macros
  html = html.replace(/\\resumeItemListStart/g, '<div style="margin-top: 3px;">');
  html = html.replace(/\\resumeItemListEnd/g, '</div>');
  html = html.replace(/\\resumeSubHeadingListStart/g, '<div style="margin-top: 6px;">');
  html = html.replace(/\\resumeSubHeadingListEnd/g, '</div>');
  html = html.replace(/\\resumeItem\{([^}]*)\}/g, '<div style="position: relative; padding-left: 15px; margin-left: 14px; font-size: 9pt; line-height: 1.1; margin-top: 2px; margin-bottom: 2px;"><span style="position: absolute; left: 2px; top: 6px; width: 4px; height: 4px; background: #000; border-radius: 50%;"></span><div style="display: block; width: 100%;">$1</div></div>');
  
  html = html.replace(/\\resumeSubheading\s*\{([^}]*)\}\s*\{([^}]*)\}\s*\{([^}]*)\}\s*\{([^}]*)\}/g, 
    '<table style="width: 100%; border-collapse: collapse; margin-top: 4px;">' +
    '<tr>' +
      '<td style="text-align: left; font-weight: bold; font-size: 11pt; padding: 0;">$1</td>' +
      '<td style="text-align: right; font-weight: bold; font-size: 9pt; padding: 0; white-space: nowrap;">$2</td>' +
    '</tr>' +
    '<tr>' +
      '<td style="text-align: left; font-style: italic; font-size: 10.5pt; padding: 0;">$3</td>' +
      '<td style="text-align: right; font-size: 9pt; padding: 0; white-space: nowrap;">$4</td>' +
    '</tr>' +
    '</table>'
  );
  
  html = html.replace(/\\resumeProjectHeading\s*\{([^}]*)\}\s*\{([^}]*)\}/g, 
    '<table style="width: 100%; border-collapse: collapse; margin-top: 8px;">' +
    '<tr>' +
      '<td style="text-align: left; font-size: 12pt; padding: 0;">$1</td>' +
      '<td style="text-align: right; font-size: 10pt; font-weight: 600; padding: 0; white-space: nowrap;">$2</td>' +
    '</tr>' +
    '</table>'
  );

  // Standard Itemize/Enumerate
  const listProcessor = (match, opts, content) => {
    const noBullet = opts && opts.includes('label={}');
    const items = content.split('\\item').filter(i => i.trim());
    
    return `<ul class="latex-list">${items.map(item => `
      <li class="latex-list-item">
        ${noBullet ? '' : '<span class="latex-list-bullet">&ndash;</span>'}
        <div class="latex-list-content">${item.trim()}</div>
      </li>
    `).join('')}</ul>`;
  };
  
  html = html.replace(/\\begin\{itemize\}(?:\[([^\]]*)\])?([\s\S]*?)\\end\{itemize\}/g, listProcessor);
  html = html.replace(/\\begin\{enumerate\}(?:\[([^\]]*)\])?([\s\S]*?)\\end\{enumerate\}/g, listProcessor);

  // 4. Structural Commands
  html = html.replace(/\\maketitle/g, `
    <div style="text-align: center; margin-top: 10px; margin-bottom: 20px;">
      <h1 style="font-size: 24pt; font-weight: bold; margin-bottom: 6px;">${docTitle || ''}</h1>
      ${docAuthor ? `<div style="font-size: 11pt; margin-bottom: 4px; font-weight: 500;">${docAuthor}</div>` : ''}
      ${docDate ? `<div style="font-size: 10pt; color: #555;">${docDate}</div>` : ''}
    </div>
  `);

  html = html.replace(/\\section\*?\{([^}]*)\}/g, (match, p1) => {
    const id = p1.replace(/\s+/g, '-').toLowerCase();
    return `<h2 id="${id}">${p1}</h2><hr />`;
  });

  html = html.replace(/\\subsection\*?\{([^}]*)\}/g, (match, p1) => {
    const id = p1.replace(/\s+/g, '-').toLowerCase();
    return `<h3 id="${id}">${p1}</h3>`;
  });


  
  // Font sizes cleanup moved to top

  // 7. Math Rendering
  html = html.replace(/\$\$([\s\S]*?)\$\$/g, (match, p1) => {
    try {
      return `<div class="my-4 text-center">${katex.renderToString(p1, { displayMode: true, throwOnError: false })}</div>`;
    } catch (e) { return match; }
  });

  html = html.replace(/\\begin\{equation\}([\s\S]*?)\\end\{equation\}/g, (match, p1) => {
    try {
      return `<div class="my-4 text-center">${katex.renderToString(p1, { displayMode: true, throwOnError: false })}</div>`;
    } catch (e) { return match; }
  });

  html = html.replace(/\$([^$]*)\$/g, (match, p1) => {
    try {
      return katex.renderToString(p1, { displayMode: false, throwOnError: false });
    } catch (e) { return match; }
  });

  // 8. Handle explicit spacing to match ATS tight layout
  html = html.replace(/\\vspace\*?\{([^}]*)\}/g, (match, p1) => {
    const val = p1.trim();
    if (val.startsWith('-')) {
      return `<div style="margin-top: ${val}; margin-bottom: ${val};"></div>`;
    }
    return `<div style="height: ${val};"></div>`;
  });

  // 9. Cleanup known boilerplate commands (more aggressive)
  const boilerplate = [
    'documentclass', 'usepackage', 'addtolength', 'urlstyle', 'raggedbottom', 
    'raggedright', 'setlength', 'titleformat', 'pdfgentounicode', 'newcommand', 
    'renewcommand', 'hbox', 'vcenter', 'hypersetup', 'pagestyle',
    'thispagestyle', 'geometry', 'definecolor', 'titlespacing'
  ];
  
  boilerplate.forEach(cmd => {
    const regex = new RegExp(`\\\\${cmd}(?:\\[[^\\]]*\\])?(?:\\{[^}]*\\})?(?:\\{-?[\\d.]+[a-z]{2}\\})?`, 'g');
    html = html.replace(regex, '');
  });

  html = html.replace(/^-?[\d.]+(in|pt|cm|mm|em|ex|pc|bp|dd|cc|sp)\s*/gm, '');
  html = html.replace(/\[[a-z0-9,=\s]*\]/g, (match) => {
    if (match.includes('=') || match.includes('paper') || match.includes('pt')) return '';
    return match;
  });

  // Remove any leftover environments/commands but keep content
  html = html.replace(/\\begin\{[a-zA-Z*]+\}(?:\[[^\]]*\])?(?:\{[^}]*\})?/g, '');
  html = html.replace(/\\end\{[a-zA-Z*]+\}/g, '');

  // Process paragraphs
  html = html.split(/\n\s*\n/).map(p => {
    const trimmed = p.trim();
    if (!trimmed || trimmed === '\\') return '';
    if (trimmed.startsWith('<div') || trimmed.startsWith('<h') || trimmed.startsWith('<ul') || trimmed.startsWith('<ol') || trimmed.startsWith('<p') || trimmed.startsWith('<span') || trimmed.startsWith('<pre>') || trimmed.startsWith('___CODE_BLOCK_')) {
      return trimmed.replace(/[\r\n]+/g, ' ');
    }
    return `<p>${trimmed.replace(/[\r\n]+/g, ' ')}</p>`;
  }).join('\n');

  html = html.replace(/\\[a-zA-Z]+\{([^}]*)\}/g, '$1');
  html = html.replace(/\\[a-zA-Z]+/g, '');
  
  // Fix literal braces and other artifacts
  html = html.replace(/\{|\}/g, '');
  html = html.replace(/\\&/g, '&');
  html = html.replace(/~/g, '&nbsp;');
  html = html.replace(/\s*\|\s*/g, '<span style="margin: 0 6px;">|</span>');
  html = html.replace(/\\/g, ''); // Final slash cleanup

  // Restore code blocks
  codeBlocks.forEach((block, idx) => {
    html = html.replace(`___CODE_BLOCK_${idx}___`, block);
  });

  return html;
}
