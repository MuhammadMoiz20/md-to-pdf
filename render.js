const MarkdownIt = require('markdown-it');
const anchor = require('markdown-it-anchor');
const hljs = require('highlight.js');

const md = new MarkdownIt({
  html: false,
  linkify: true,
  typographer: true,
  breaks: false,
  highlight(str, lang) {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return `<pre class="hljs"><code>${hljs.highlight(str, { language: lang, ignoreIllegals: true }).value}</code></pre>`;
      } catch (_) {}
    }
    return `<pre class="hljs"><code>${md.utils.escapeHtml(str)}</code></pre>`;
  },
}).use(anchor, { permalink: false });

const baseCss = `
:root {
  --fg: #1f2328;
  --muted: #59636e;
  --accent: #0969da;
  --border: #d1d9e0;
  --bg-soft: #f6f8fa;
  --code-bg: #f6f8fa;
}
* { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  color: var(--fg);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, "Noto Sans", sans-serif;
  font-size: 11pt;
  line-height: 1.65;
  background: #fff;
}
.page {
  max-width: 760px;
  margin: 0 auto;
  padding: 36px 44px;
}
h1, h2, h3, h4, h5, h6 {
  font-weight: 650;
  line-height: 1.25;
  margin: 1.6em 0 0.6em;
  letter-spacing: -0.01em;
}
h1 { font-size: 2em; border-bottom: 1px solid var(--border); padding-bottom: 0.3em; margin-top: 0; }
h2 { font-size: 1.5em; border-bottom: 1px solid var(--border); padding-bottom: 0.25em; }
h3 { font-size: 1.2em; }
h4 { font-size: 1.05em; }
h5, h6 { font-size: 1em; color: var(--muted); }
p { margin: 0.6em 0 1em; }
a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }
strong { font-weight: 650; }
ul, ol { padding-left: 1.7em; margin: 0.4em 0 1em; }
li { margin: 0.25em 0; }
blockquote {
  margin: 1em 0;
  padding: 0.2em 1em;
  color: var(--muted);
  border-left: 4px solid var(--border);
  background: var(--bg-soft);
  border-radius: 0 6px 6px 0;
}
hr { border: none; border-top: 1px solid var(--border); margin: 2em 0; }
table {
  border-collapse: collapse;
  width: 100%;
  margin: 1em 0;
  font-size: 0.95em;
}
th, td { border: 1px solid var(--border); padding: 6px 12px; text-align: left; }
th { background: var(--bg-soft); font-weight: 650; }
tr:nth-child(2n) td { background: #fafbfc; }
code {
  font-family: "SF Mono", "Menlo", "Consolas", "Liberation Mono", monospace;
  font-size: 0.88em;
  background: var(--code-bg);
  padding: 0.15em 0.4em;
  border-radius: 4px;
}
pre {
  background: var(--code-bg);
  padding: 14px 16px;
  border-radius: 8px;
  overflow-x: auto;
  font-size: 0.85em;
  line-height: 1.55;
  border: 1px solid var(--border);
}
pre code { background: transparent; padding: 0; font-size: inherit; }
img { max-width: 100%; height: auto; border-radius: 6px; }
kbd {
  background: #fff;
  border: 1px solid var(--border);
  border-bottom-width: 2px;
  border-radius: 4px;
  padding: 1px 5px;
  font-family: monospace;
  font-size: 0.85em;
}
/* highlight.js github-ish */
.hljs-keyword, .hljs-selector-tag, .hljs-built_in { color: #cf222e; }
.hljs-string, .hljs-attr { color: #0a3069; }
.hljs-comment { color: #6e7781; font-style: italic; }
.hljs-number, .hljs-literal { color: #0550ae; }
.hljs-title, .hljs-function .hljs-title, .hljs-section { color: #8250df; }
.hljs-variable, .hljs-template-variable { color: #953800; }
.hljs-tag, .hljs-name { color: #116329; }

@page { size: A4; margin: 18mm 14mm; }
@media print {
  .page { padding: 0; max-width: none; }
  pre, blockquote, table { page-break-inside: avoid; }
  h1, h2, h3 { page-break-after: avoid; }
}
`;

function renderHtml(markdown, { title = 'Document' } = {}) {
  const body = md.render(markdown || '');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${escapeHtml(title)}</title>
<style>${baseCss}</style>
</head>
<body><div class="page">${body}</div></body>
</html>`;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

module.exports = { renderHtml };
