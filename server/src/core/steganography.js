// ─────────────────────────────────────────────────────────────────────────────
// STEGOCRYPT — Core LSB Steganography Engine (Jimp-based, pure JS)
//
// Binary Header Format (10 bytes stored at the start of pixel data):
//
//   Bytes 0–3  : Magic "STGC"       — identifies a STEGOCRYPT image
//   Byte  4    : Payload type       — 0=text, 1=image, 2=video
//   Byte  5    : Encrypted flag     — 0=plain, 1=AES-256
//   Bytes 6–9  : Payload length     — UInt32BE (bytes)
//
// LSB encoding: each secret byte is split into 8 bits; each bit replaces the
// LSB of one pixel channel (R, G, or B → stored in alpha-stripped RGBA as
// channels 0,1,2 of each pixel; channel 3 = alpha, left untouched).
//
// Jimp pixels are stored as RGBA (4 bytes/pixel) in a flat Buffer.
// Capacity = floor(width × height × 3 / 8) bytes  (only R, G, B used)
// ─────────────────────────────────────────────────────────────────────────────

const Jimp = require('jimp');
const path  = require('path');

const MAGIC        = Buffer.from('STGC');
const HEADER_BYTES = 10; // magic(4) + type(1) + encrypted(1) + length(4)

// ── Bit helpers ───────────────────────────────────────────────────────────────

/** Convert a Buffer to an array of bits (MSB first per byte). */
function bufferToBits(buf) {
  const bits = [];
  for (const byte of buf) {
    for (let i = 7; i >= 0; i--) {
      bits.push((byte >> i) & 1);
    }
  }
  return bits;
}

/** Convert an array of bits back to a Buffer (MSB first per byte). */
function bitsToBuffer(bits) {
  const bytes = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) {
      byte = (byte << 1) | (bits[i + j] || 0);
    }
    bytes.push(byte);
  }
  return Buffer.from(bytes);
}

// ── Header helpers ────────────────────────────────────────────────────────────

function buildHeader(payloadType, encrypted, payloadLength) {
  const header = Buffer.alloc(HEADER_BYTES);
  MAGIC.copy(header, 0);
  header.writeUInt8(payloadType, 4);
  header.writeUInt8(encrypted ? 1 : 0, 5);
  header.writeUInt32BE(payloadLength, 6);
  return header;
}

function parseHeader(headerBuf) {
  const magic = headerBuf.subarray(0, 4).toString('ascii');
  if (magic !== 'STGC') return { valid: false };
  return {
    valid:         true,
    payloadType:   headerBuf.readUInt8(4),
    encrypted:     headerBuf.readUInt8(5) === 1,
    payloadLength: headerBuf.readUInt32BE(6),
  };
}

// ── Pixel channel accessor (Jimp RGBA buffer) ─────────────────────────────────
// Jimp stores pixels as RGBA — 4 bytes per pixel.
// We map bit index i → pixel index p = floor(i/3), channel c = i%3 (0=R,1=G,2=B)

function getBitFromPixelBuffer(buf, bitIndex) {
  const pixelIndex   = Math.floor(bitIndex / 3);
  const channelIndex = bitIndex % 3; // 0=R, 1=G, 2=B
  const byteOffset   = pixelIndex * 4 + channelIndex;
  return buf[byteOffset] & 1;
}

function setBitInPixelBuffer(buf, bitIndex, bit) {
  const pixelIndex   = Math.floor(bitIndex / 3);
  const channelIndex = bitIndex % 3;
  const byteOffset   = pixelIndex * 4 + channelIndex;
  buf[byteOffset] = (buf[byteOffset] & 0xFE) | bit;
}

/** Maximum bytes we can hide in an image of given dimensions. */
function getCapacity(width, height) {
  return Math.floor((width * height * 3) / 8);
}

// ─────────────────────────────────────────────────────────────────────────────
// ENCODE
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Hide a binary payload inside a PNG using LSB steganography.
 *
 * @param {string} coverImagePath  - Input cover image path
 * @param {Buffer} payload         - Secret data to hide
 * @param {number} payloadType     - 0=text, 1=image, 2=video
 * @param {boolean} encrypted      - Whether payload is already AES-encrypted
 * @param {string} outputPath      - Output PNG path
 * @returns {Promise<{ outputPath, capacity, used, dimensions }>}
 */
async function encodeData(coverImagePath, payload, payloadType, encrypted, outputPath) {
  // 1. Load cover image with Jimp (auto-detects JPEG/PNG/etc.)
  const image  = await Jimp.read(coverImagePath);
  const width  = image.getWidth();
  const height = image.getHeight();
  const capacity = getCapacity(width, height);

  // 2. Build header + full data to embed
  const header = buildHeader(payloadType, encrypted, payload.length);
  const toHide = Buffer.concat([header, payload]);

  if (toHide.length > capacity) {
    throw new Error(
      `Payload too large! This cover image can hold ${capacity} bytes ` +
      `but you need ${toHide.length} bytes (including ${HEADER_BYTES}-byte header). ` +
      `Please use a larger cover image or a smaller payload.`
    );
  }

  // 3. Convert payload to bits
  const bits = bufferToBits(toHide);

  // 4. Get Jimp's raw pixel buffer and embed bits
  // image.bitmap.data is a Buffer of length width*height*4 (RGBA)
  const pixelBuf = image.bitmap.data;

  for (let i = 0; i < bits.length; i++) {
    setBitInPixelBuffer(pixelBuf, i, bits[i]);
  }

  // 5. Save as lossless PNG (Jimp.MIME_PNG)
  await image.writeAsync(outputPath);

  return {
    outputPath,
    capacity,
    used:       toHide.length,
    dimensions: `${width}×${height}`,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// DECODE
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Extract hidden payload from a stego PNG.
 *
 * @param {string} stegoImagePath
 * @returns {Promise<{ payloadType, encrypted, payload: Buffer }>}
 */
async function decodeData(stegoImagePath) {
  // 1. Load stego image
  const image    = await Jimp.read(stegoImagePath);
  const width    = image.getWidth();
  const height   = image.getHeight();
  const pixelBuf = image.bitmap.data;
  const capacity = getCapacity(width, height);

  // 2. Extract header bits (10 bytes × 8 bits = 80 bits)
  const headerBitCount = HEADER_BYTES * 8;
  const headerBits     = [];
  for (let i = 0; i < headerBitCount; i++) {
    headerBits.push(getBitFromPixelBuffer(pixelBuf, i));
  }

  // 3. Parse header
  const headerBuf = bitsToBuffer(headerBits);
  const header    = parseHeader(headerBuf);

  if (!header.valid) {
    throw new Error(
      'No hidden data found in this image (magic bytes not present). ' +
      'Make sure this image was encoded with STEGOCRYPT.'
    );
  }

  const { payloadType, encrypted, payloadLength } = header;

  if (payloadLength === 0) {
    throw new Error('Hidden payload has zero length — image may be corrupted.');
  }
  if (payloadLength > capacity - HEADER_BYTES) {
    throw new Error('Reported payload length exceeds image capacity — image may be corrupted.');
  }

  // 4. Extract payload bits
  const payloadBitStart = headerBitCount;
  const payloadBitCount = payloadLength * 8;
  const payloadBits     = [];

  for (let i = 0; i < payloadBitCount; i++) {
    payloadBits.push(getBitFromPixelBuffer(pixelBuf, payloadBitStart + i));
  }

  const payload = bitsToBuffer(payloadBits);

  return { payloadType, encrypted, payload };
}

/** Human-readable payload type name */
function payloadTypeName(typeId) {
  return ['text', 'image', 'video'][typeId] ?? 'unknown';
}

module.exports = { encodeData, decodeData, getCapacity, payloadTypeName };
