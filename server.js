const express = require('express');
const path = require('path');
const puppeteer = require('puppeteer');
const { renderHtml } = require('./render');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '5mb' }));
app.use(express.text({ type: 'text/markdown', limit: '5mb' }));
app.use(express.static(path.join(__dirname, 'public')));

let browserPromise = null;
function getBrowser() {
  if (!browserPromise) {
    browserPromise = puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
  }
  return browserPromise;
}

async function markdownToPdf(markdown, { title } = {}) {
  const html = renderHtml(markdown, { title });
  const browser = await getBrowser();
  const page = await browser.newPage();
  try {
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '18mm', right: '14mm', bottom: '18mm', left: '14mm' },
    });
    return Buffer.isBuffer(pdf) ? pdf : Buffer.from(pdf);
  } finally {
    await page.close();
  }
}

app.post('/api/render', async (req, res) => {
  try {
    let markdown = '';
    let title = 'Document';
    if (typeof req.body === 'string') {
      markdown = req.body;
    } else if (req.body && typeof req.body === 'object') {
      markdown = req.body.markdown || '';
      if (req.body.title) title = String(req.body.title);
    }
    if (!markdown.trim()) {
      return res.status(400).json({ error: 'markdown is required' });
    }
    const pdf = await markdownToPdf(markdown, { title });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${sanitize(title)}.pdf"`);
    res.send(pdf);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/preview', (req, res) => {
  const markdown = (req.body && req.body.markdown) || '';
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(renderHtml(markdown, { title: (req.body && req.body.title) || 'Preview' }));
});

app.get('/healthz', (_req, res) => res.json({ ok: true }));

function sanitize(name) {
  return String(name).replace(/[^a-z0-9-_]+/gi, '_').slice(0, 60) || 'document';
}

app.listen(PORT, () => {
  console.log(`md-to-pdf listening on http://localhost:${PORT}`);
});

process.on('SIGINT', async () => {
  if (browserPromise) {
    const b = await browserPromise;
    await b.close();
  }
  process.exit(0);
});
