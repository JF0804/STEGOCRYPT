# 🔐 STEGOCRYPT

> Hide secrets inside images using **LSB Steganography** + **AES-256 Encryption**

STEGOCRYPT lets you hide text (including emojis), images, and videos inside ordinary PNG images — completely invisible to the naked eye. All hidden data can optionally be encrypted with AES-256 and protected by a password.

---

## ✨ Features

| Feature | Details |
|---|---|
| **LSB Steganography** | Modifies the least significant bit of each RGB channel |
| **AES-256-CBC Encryption** | PBKDF2 key derivation · 100,000 iterations · SHA-256 |
| **Password Protection** | Encrypted payloads require the correct password to decode |
| **Multi-payload Support** | Hide text/emojis, images (PNG/JPEG), or short videos (MP4) |
| **Self-describing Format** | Magic header stores type, length, and encryption flag |
| **Dark UI** | Glassmorphism dark theme · Framer Motion animations |

---

## 📁 Folder Structure

```
STEGOCRYPT/
├── client/          # React.js + Vite + Tailwind CSS frontend
│   └── src/
│       ├── components/   # Header, EncodePanel, DecodePanel, etc.
│       ├── hooks/        # useStego.js
│       └── utils/        # api.js (axios)
└── server/          # Node.js + Express backend
    └── src/
        ├── core/         # steganography.js, encryption.js
        ├── middleware/   # upload.js (multer)
        └── routes/       # encode.js, decode.js
```

---

## 🚀 Getting Started

### 1. Install dependencies

```bash
# Backend
cd server && npm install

# Frontend
cd ../client && npm install
```

### 2. Start the backend

```bash
cd server
npm run dev
# Runs on http://localhost:3001
```

### 3. Start the frontend

```bash
cd client
npm run dev
# Opens at http://localhost:5173
```

---

## 📡 API Reference

### `POST /api/encode`

| Field | Type | Description |
|---|---|---|
| `coverImage` | File | Cover/carrier image (PNG, JPEG, WebP) |
| `payloadType` | string | `"text"` \| `"image"` \| `"video"` |
| `textPayload` | string | Text content (when payloadType=text) |
| `payloadFile` | File | Image or video file (when payloadType≠text) |
| `useEncryption` | string | `"true"` \| `"false"` |
| `password` | string | Required when useEncryption=true |

**Response:**
```json
{
  "success": true,
  "downloadUrl": "/outputs/stego-uuid.png",
  "filename": "stego-uuid.png",
  "capacity": 750000,
  "used": 42,
  "dimensions": "1920×1080"
}
```

### `POST /api/decode`

| Field | Type | Description |
|---|---|---|
| `stegoImage` | File | The stego PNG image |
| `password` | string | Password if content is encrypted |

**Response (text):**
```json
{ "success": true, "payloadType": "text", "encrypted": true, "text": "Hello 👋" }
```

**Response (image/video):**
```json
{ "success": true, "payloadType": "image", "encrypted": false, "downloadUrl": "/outputs/decoded-uuid.png" }
```

---

## 🧬 LSB Header Format

The first 10 bytes of hidden data describe the payload:

```
[4 bytes] Magic:       "STGC"
[1 byte]  PayloadType: 0=text, 1=image, 2=video
[1 byte]  Encrypted:   0=no, 1=yes
[4 bytes] Length:      payload size (UInt32BE)
```

Each byte is stored across 8 consecutive pixel channels (R, G, B), using only the LSB of each channel. This makes the visual change imperceptible.

---

## ⚠️ Limitations

- **Cover image must be PNG** (or auto-converted from JPEG/WebP). JPEG compression destroys LSB data.
- **Capacity** = `floor(width × height × 3 / 8)` bytes. A 1920×1080 cover = ~750 KB payload.
- Videos must be small enough to fit in the cover image capacity.
- Output temp files are auto-deleted after 10 minutes.

---

## 🛡️ Security Notes

- AES-256-CBC with PBKDF2 (100,000 iterations, SHA-256)
- Salt (16 bytes) and IV (16 bytes) prepended to ciphertext
- Wrong password returns an error (authentication failure)
- Files are never stored permanently on the server
