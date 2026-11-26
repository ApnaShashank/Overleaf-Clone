# Overleaf-Clone — LaTeX Editor in the Browser (Next.js)

A clone-style recreation of Overleaf, the online LaTeX editor, built with Next.js and React (package name: `overleaf-next`). It pairs a CodeMirror-based code editor — with LaTeX language support and a VS Code-style theme — with document tooling that uses KaTeX for maths rendering and jsPDF/html2canvas for PDF export.

## What it does

- CodeMirror 6 editor in the browser (`@uiw/react-codemirror`) with a VS Code theme
- LaTeX editing support via CodeMirror's legacy modes / language packages
- Maths rendering with KaTeX
- PDF generation/export tooling with jsPDF and html2canvas
- Lucide icons throughout the UI

## Tech stack

- Next.js 16 + React 19
- CodeMirror 6 (`codemirror`, `@codemirror/state`, `@codemirror/view`, `@codemirror/language`, `@codemirror/legacy-modes`)
- KaTeX
- jsPDF + html2canvas
- Tailwind CSS 4 (via `@tailwindcss/postcss`)
- Lucide React
- ESLint (Next.js config)

## How to run

```bash
git clone https://github.com/ApnaShashank/Overleaf-Clone.git
cd Overleaf-Clone
npm install
npm run dev
```

Open http://localhost:3000 in your browser. Other scripts:

```bash
npm run build  # production build
npm start      # run the production build
npm run lint   # lint
```

## Project structure

- `src/` — application source (Next.js app)
- `public/` — static assets
- `next.config.mjs`, `jsconfig.json`, `postcss.config.mjs`, `eslint.config.mjs` — project configuration
- `vercel.json` — Vercel deployment configuration

## Author

**Shashank Gupta** — [GitHub](https://github.com/ApnaShashank) · [Portfolio](https://shashankqoder.vercel.app)
