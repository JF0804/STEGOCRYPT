// ─────────────────────────────────────────────────────────────────────────────
// STEGOCRYPT — POST /api/decode
// Extracts and optionally decrypts hidden data from a stego image.
// ─────────────────────────────────────────────────────────────────────────────

const express    = require('express');
const path       = require('path');
const fs         = require('fs');
const { v4: uuidv4 } = require('uuid');

const { decodeUpload }            = require('../middleware/upload');
const { decodeData, payloadTypeName } = require('../core/steganography');
const { decrypt }                 = require('../core/encryption');

const router     = express.Router();
const OUTPUT_DIR = path.join(__dirname, '../../outputs');

if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

/**
 * POST /api/decode
 *
 * Form fields:
 *   stegoImage  (file)    — the stego image to decode
 *   password    (string)  — required if payload was encrypted
 *
 * Response (text):
 *   { success, payloadType, encrypted, text }
 *
 * Response (image/video):
 *   { success, payloadType, encrypted, downloadUrl, filename }
 */
router.post('/', decodeUpload, async (req, res) => {
  const uploadedFiles = [];

  try {
    // ── Validate stego image ────────────────────────────────────────────────
    if (!req.file) {
      return res.status(400).json({ error: 'Stego image is required.' });
    }

    const stegoPath = req.file.path;
    uploadedFiles.push(stegoPath);
    const password = req.body.password || '';

    // ── Extract raw payload from LSB ────────────────────────────────────────
    const { payloadType, encrypted, payload } = await decodeData(stegoPath);
    const typeName = payloadTypeName(payloadType);

    // ── Optionally decrypt ──────────────────────────────────────────────────
    let finalPayload = payload;
    if (encrypted) {
      if (!password) {
        return res.status(400).json({
          error: 'This image contains encrypted data. Please provide the password.',
        });
      }
      finalPayload = decrypt(payload, password);
    }

    // ── Handle by payload type ──────────────────────────────────────────────
    if (payloadType === 0) {
      // TEXT — return as UTF-8 string
      const text = finalPayload.toString('utf8');
      return res.json({
        success:     true,
        payloadType: typeName,
        encrypted,
        text,
      });

    } else {
      // IMAGE or VIDEO — save to outputs and return download URL
      const ext = payloadType === 1 ? 'png' : 'mp4';
      const outFilename = `decoded-${uuidv4()}.${ext}`;
      const outputPath  = path.join(OUTPUT_DIR, outFilename);

      fs.writeFileSync(outputPath, finalPayload);

      return res.json({
        success:     true,
        payloadType: typeName,
        encrypted,
        downloadUrl: `/outputs/${outFilename}`,
        filename:    outFilename,
      });
    }

  } catch (err) {
    console.error('[DECODE ERROR]', err.message);

    // Provide helpful error messages
    if (err.message.includes('Decryption failed')) {
      return res.status(400).json({ error: 'Wrong password — decryption failed.' });
    }
    if (err.message.includes('No hidden data')) {
      return res.status(400).json({ error: err.message });
    }
    return res.status(500).json({ error: err.message });

  } finally {
    // ── Clean up uploaded stego temp file ───────────────────────────────────
    for (const f of uploadedFiles) {
      try { fs.unlinkSync(f); } catch (_) {}
    }
  }
});

module.exports = router;
