// ─────────────────────────────────────────────────────────────────────────────
// STEGOCRYPT — AES-256-CBC Encryption Module
// Uses PBKDF2 for key derivation from password + salt
// ─────────────────────────────────────────────────────────────────────────────

const crypto = require('crypto');

const ALGORITHM   = 'aes-256-cbc';
const KEY_LEN     = 32;   // 256 bits
const IV_LEN      = 16;   // 128 bits
const SALT_LEN    = 16;   // 128 bits
const ITERATIONS  = 100000;
const DIGEST      = 'sha256';

/**
 * Derive a 256-bit AES key from a password + salt using PBKDF2.
 * @param {string} password - User-supplied password
 * @param {Buffer} salt     - 16-byte random salt
 * @returns {Buffer}        - 32-byte derived key
 */
function deriveKey(password, salt) {
  return crypto.pbkdf2Sync(password, salt, ITERATIONS, KEY_LEN, DIGEST);
}

/**
 * Encrypt a Buffer using AES-256-CBC.
 * Output format: [16-byte salt][16-byte IV][ciphertext]
 *
 * @param {Buffer} data       - Raw data to encrypt
 * @param {string} password   - User-supplied password
 * @returns {Buffer}          - Encrypted buffer (salt + IV + ciphertext)
 */
function encrypt(data, password) {
  const salt   = crypto.randomBytes(SALT_LEN);
  const iv     = crypto.randomBytes(IV_LEN);
  const key    = deriveKey(password, salt);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([cipher.update(data), cipher.final()]);

  // Prepend salt and IV so they can be recovered during decryption
  return Buffer.concat([salt, iv, encrypted]);
}

/**
 * Decrypt a Buffer that was encrypted with the encrypt() function above.
 * Expects format: [16-byte salt][16-byte IV][ciphertext]
 *
 * @param {Buffer} data       - Encrypted buffer
 * @param {string} password   - User-supplied password
 * @returns {Buffer}          - Decrypted raw data
 */
function decrypt(data, password) {
  // Extract salt, IV, and ciphertext from the buffer
  const salt       = data.subarray(0, SALT_LEN);
  const iv         = data.subarray(SALT_LEN, SALT_LEN + IV_LEN);
  const ciphertext = data.subarray(SALT_LEN + IV_LEN);

  const key      = deriveKey(password, salt);
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);

  try {
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  } catch (err) {
    throw new Error('Decryption failed — wrong password or corrupted data.');
  }
}

module.exports = { encrypt, decrypt };
