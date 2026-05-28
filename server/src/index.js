// ─────────────────────────────────────────────────────────────────────────────
// STEGOCRYPT — Express Server Entry Point
// ─────────────────────────────────────────────────────────────────────────────

require('dotenv').config();

const express = require('express');
const cors    = require('cors');
const path    = require('path');
const fs      = require('fs');

const encodeRouter = require('./routes/encode');
const decodeRouter = require('./routes/decode');

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Ensure output directory exists ───────────────────────────────────────────
const OUTPUT_DIR = path.join(__dirname, '../outputs');
if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

// ── Middleware ────────────────────────────────────────────────────────────────
const allowedOrigins = process.env.FRONTEND_URL
  ? [process.env.FRONTEND_URL, 'http://localhost:5173']
  : ['http://localhost:5173', 'http://127.0.0.1:5173'];

app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST'],
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Static file serving for output images/videos ─────────────────────────────
// Files are served at /outputs/<filename> and auto-deleted after 10 minutes
app.use('/outputs', (req, res, next) => {
  const filePath = path.join(OUTPUT_DIR, path.basename(req.path));

  // Schedule deletion 10 minutes after first download
  if (fs.existsSync(filePath)) {
    setTimeout(() => {
      try { fs.unlinkSync(filePath); } catch (_) {}
    }, 10 * 60 * 1000);
  }

  next();
}, express.static(OUTPUT_DIR));

// ── API Routes ────────────────────────────────────────────────────────────────
app.use('/api/encode', encodeRouter);
app.use('/api/decode', decodeRouter);

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'STEGOCRYPT API', version: '1.0.0' });
});

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('[GLOBAL ERROR]', err);
  res.status(500).json({ error: err.message || 'Internal server error.' });
});

// ── Start server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🔐 STEGOCRYPT API running at http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health\n`);
});
