// ─────────────────────────────────────────────────────────────────────────────
// STEGOCRYPT — POST /api/encode
// Hides a payload (text / image / video) inside a cover image using LSB.
// Optionally encrypts with AES-256.
// ─────────────────────────────────────────────────────────────────────────────

const express    = require('express');
const path       = require('path');
const fs         = require('fs');
const { v4: uuidv4 } = require('uuid');

const { encodeUpload }                    = require('../middleware/upload');
const { encodeData, getCapacity }         = require('../core/steganography');
const { encrypt }                         = require('../core/encryption');

const router     = express.Router();
const OUTPUT_DIR = path.join(__dirname, '../../outputs');

// Ensure output directory exists
if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

// Payload type IDs
const TYPE_TEXT  = 0;
const TYPE_IMAGE = 1;
const TYPE_VIDEO = 2;

/**
 * POST /api/encode
 *
 * Form fields:
 *   coverImage   (file)    — the cover image (PNG/JPEG/WebP)
 *   payloadType  (string)  — "text" | "image" | "video"
 *   textPayload  (string)  — required when payloadType=text
 *   payloadFile  (file)    — required when payloadType=image|video
 *   password     (string)  — optional; if provided, payload is AES-256 encrypted
 *   useEncryption (string) — "true" | "false"
 *
 * Response:
 *   { success, downloadUrl, filename, capacity, used, dimensions }
 */
router.post('/', encodeUpload, async (req, res) => {
  const uploadedFiles = [];

  try {
    // ── Validate cover image ────────────────────────────────────────────────
    if (!req.files?.coverImage?.[0]) {
      return res.status(400).json({ error: 'Cover image is required.' });
    }

    const coverFile    = req.files.coverImage[0];
    const coverPath    = coverFile.path;
    uploadedFiles.push(coverPath);

    // ── Determine payload ───────────────────────────────────────────────────
    const payloadTypeStr = (req.body.payloadType || 'text').toLowerCase();
    const useEncryption  = req.body.useEncryption === 'true';
    const password       = req.body.password || '';

    if (useEncryption && !password) {
      return res.status(400).json({ error: 'A password is required when encryption is enabled.' });
    }

    let payloadBuffer;
    let payloadTypeId;

    if (payloadTypeStr === 'text') {
      // Text / emoji payload — encode as UTF-8 bytes
      const text = req.body.textPayload || '';
      if (!text.trim()) {
        return res.status(400).json({ error: 'Text payload is empty.' });
      }
      payloadBuffer = Buffer.from(text, 'utf8');
      payloadTypeId = TYPE_TEXT;

    } else if (payloadTypeStr === 'image') {
      if (!req.files?.payloadFile?.[0]) {
        return res.status(400).json({ error: 'Payload image file is required.' });
      }
      const payloadFile = req.files.payloadFile[0];
      uploadedFiles.push(payloadFile.path);
      payloadBuffer = fs.readFileSync(payloadFile.path);
      payloadTypeId = TYPE_IMAGE;

    } else if (payloadTypeStr === 'video') {
      if (!req.files?.payloadFile?.[0]) {
        return res.status(400).json({ error: 'Payload video file is required.' });
      }
      const payloadFile = req.files.payloadFile[0];
      uploadedFiles.push(payloadFile.path);
      payloadBuffer = fs.readFileSync(payloadFile.path);
      payloadTypeId = TYPE_VIDEO;

    } else {
      return res.status(400).json({ error: `Unknown payloadType: "${payloadTypeStr}"` });
    }

    // ── Optionally encrypt payload ──────────────────────────────────────────
    let finalPayload = payloadBuffer;
    if (useEncryption) {
      finalPayload = encrypt(payloadBuffer, password);
    }

    // ── Generate output filename ────────────────────────────────────────────
    const outFilename = `stego-${uuidv4()}.png`;
    const outputPath  = path.join(OUTPUT_DIR, outFilename);

    // ── Run LSB steganography ───────────────────────────────────────────────
    const result = await encodeData(
      coverPath,
      finalPayload,
      payloadTypeId,
      useEncryption,
      outputPath
    );

    // ── Return download URL ─────────────────────────────────────────────────
    return res.json({
      success:     true,
      downloadUrl: `/outputs/${outFilename}`,
      filename:    outFilename,
      capacity:    result.capacity,
      used:        result.used,
      dimensions:  result.dimensions,
    });

  } catch (err) {
    console.error('[ENCODE ERROR]', err.message);
    return res.status(500).json({ error: err.message });

  } finally {
    // ── Clean up uploaded temp files ────────────────────────────────────────
    for (const f of uploadedFiles) {
      try { fs.unlinkSync(f); } catch (_) {}
    }
  }
});

module.exports = router;
