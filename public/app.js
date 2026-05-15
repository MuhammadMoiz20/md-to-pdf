const editor = document.getElementById('editor');
const preview = document.getElementById('preview');
const titleEl = document.getElementById('title');
const status = document.getElementById('status');
const downloadBtn = document.getElementById('downloadBtn');
const previewBtn = document.getElementById('previewBtn');
const sampleBtn = document.getElementById('sampleBtn');
const clearBtn = document.getElementById('clearBtn');

const SAMPLE = `# Project Brief

A clean, minimal **Markdown → PDF** tool.

## Features

- Live preview as you type
- One-click PDF download
- Syntax highlighting for code
- Tables, blockquotes, and lists

## Code

\`\`\`js
function greet(name) {
  return \`Hello, \${name}!\`;
}
console.log(greet('world'));
\`\`\`

## Table

| Feature       | Status |
|---------------|--------|
| Headings      | ✅     |
| Code blocks   | ✅     |
| Tables        | ✅     |
| Print styles  | ✅     |

> "Simplicity is the ultimate sophistication."

Visit [example.com](https://example.com) for more.
`;

const STORAGE_KEY = 'md-to-pdf:draft';

async function renderPreview() {
  try {
    setStatus('Rendering…');
    const res = await fetch('/api/preview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markdown: editor.value, title: titleEl.value }),
    });
    const html = await res.text();
    preview.srcdoc = html;
    setStatus('Up to date', 'ok');
  } catch (e) {
    setStatus('Preview failed', 'err');
  }
}

async function downloadPdf() {
  if (!editor.value.trim()) { setStatus('Nothing to render', 'err'); return; }
  setStatus('Generating PDF…');
  downloadBtn.disabled = true;
  try {
    const res = await fetch('/api/render', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markdown: editor.value, title: titleEl.value }),
    });
    if (!res.ok) throw new Error(await res.text());
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(titleEl.value || 'document').replace(/[^a-z0-9-_]+/gi, '_')}.pdf`;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
    setStatus('PDF downloaded', 'ok');
  } catch (e) {
    setStatus('Render failed', 'err');
  } finally {
    downloadBtn.disabled = false;
  }
}

function setStatus(text, kind) {
  status.textContent = text;
  status.className = 'status' + (kind ? ' ' + kind : '');
}

let timer;
editor.addEventListener('input', () => {
  localStorage.setItem(STORAGE_KEY, editor.value);
  clearTimeout(timer);
  timer = setTimeout(renderPreview, 350);
});
titleEl.addEventListener('input', () => clearTimeout(timer) || (timer = setTimeout(renderPreview, 350)));

downloadBtn.addEventListener('click', downloadPdf);
previewBtn.addEventListener('click', renderPreview);
sampleBtn.addEventListener('click', () => { editor.value = SAMPLE; renderPreview(); });
clearBtn.addEventListener('click', () => { editor.value = ''; renderPreview(); });

document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); downloadPdf(); }
});

const saved = localStorage.getItem(STORAGE_KEY);
editor.value = saved || SAMPLE;
renderPreview();
