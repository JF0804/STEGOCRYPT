import { useState } from 'react';
import { Download, Copy, Check } from 'lucide-react';

const S = {
  row: { display: 'flex', flexDirection: 'column', gap: 12 },
  label: { display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-2)', marginBottom: 8 },
};

export default function ResultCard({ mode, result, onReset }) {
  const [copied, setCopied] = useState(false);
  if (!result) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(result.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const usedPct = result.capacity ? Math.round((result.used / result.capacity) * 100) : 0;

  return (
    <div style={{ marginTop: 20 }}>
      {/* Divider */}
      <div style={{ borderTop: '1px solid var(--border)', marginBottom: 20 }} />

      <div style={S.row}>
        {/* Status row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 8, height: 8, borderRadius: '50%',
              background: 'var(--green)',
              boxShadow: '0 0 8px var(--green)',
            }} />
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>
              {mode === 'encode' ? 'Encoded successfully' : 'Decoded successfully'}
            </span>
          </div>
          <button
            onClick={onReset}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: 12, color: 'var(--text-3)',
              fontFamily: 'Inter, sans-serif',
              padding: '2px 6px', borderRadius: 4,
            }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--text-2)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
          >
            Reset
          </button>
        </div>

        {/* ── ENCODE: stats + download ─────────────────────────── */}
        {mode === 'encode' && result.downloadUrl && (
          <>
            {/* Stats */}
            <div style={{ display: 'flex', gap: 8 }}>
              {[
                { label: 'Capacity used', value: `${usedPct}%` },
                { label: 'Hidden data',   value: `${result.used?.toLocaleString()} B` },
                { label: 'Dimensions',    value: result.dimensions },
              ].map(s => (
                <div key={s.label} style={{
                  flex: 1, padding: '10px 12px',
                  background: 'var(--elevated)',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                }}>
                  <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 3, fontWeight: 500 }}>{s.label}</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', fontFamily: 'monospace' }}>{s.value}</div>
                </div>
              ))}
            </div>

            {/* Capacity bar */}
            <div style={{ height: 3, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{
                height: '100%', width: `${usedPct}%`,
                background: usedPct > 80 ? 'var(--red)' : 'var(--accent)',
                borderRadius: 2, transition: 'width 0.5s ease',
              }} />
            </div>

            {/* Download */}
            <a
              href={result.downloadUrl}
              download={result.filename || 'stego.png'}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                gap: 8, padding: '11px 0', borderRadius: 8,
                background: 'var(--accent)', color: 'white',
                textDecoration: 'none', fontWeight: 600, fontSize: 13,
                fontFamily: 'Inter, sans-serif',
                transition: 'opacity 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
            >
              <Download size={14} /> Download stego image
            </a>
          </>
        )}

        {/* ── DECODE: text ────────────────────────────────────── */}
        {mode === 'decode' && result.payloadType === 'text' && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <label style={S.label}>Hidden message</label>
              <button
                onClick={handleCopy}
                style={{
                  display: 'flex', alignItems: 'center', gap: 4,
                  background: 'none', border: '1px solid var(--border)',
                  borderRadius: 6, padding: '3px 10px', cursor: 'pointer',
                  fontSize: 11, fontWeight: 500, fontFamily: 'Inter, sans-serif',
                  color: copied ? 'var(--green)' : 'var(--text-2)',
                  transition: 'all 0.15s',
                }}
              >
                {copied ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
              </button>
            </div>
            <div style={{
              background: 'var(--elevated)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              padding: '12px 14px',
              fontSize: 13,
              lineHeight: 1.7,
              color: 'var(--text)',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              maxHeight: 200,
              overflowY: 'auto',
            }}>
              {result.text}
            </div>
          </div>
        )}

        {/* ── DECODE: image ───────────────────────────────────── */}
        {mode === 'decode' && result.payloadType === 'image' && result.downloadUrl && (
          <div>
            <label style={S.label}>Hidden image</label>
            <img
              src={result.downloadUrl}
              alt="Decoded"
              style={{ width: '100%', borderRadius: 8, border: '1px solid var(--border)', maxHeight: 220, objectFit: 'contain', display: 'block' }}
            />
            <a href={result.downloadUrl} download={result.filename}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                gap: 8, padding: '11px 0', borderRadius: 8, marginTop: 10,
                background: 'var(--elevated)', border: '1px solid var(--border)',
                color: 'var(--text)', textDecoration: 'none',
                fontWeight: 600, fontSize: 13, fontFamily: 'Inter, sans-serif',
              }}
            ><Download size={14} /> Download</a>
          </div>
        )}

        {/* ── DECODE: video ───────────────────────────────────── */}
        {mode === 'decode' && result.payloadType === 'video' && result.downloadUrl && (
          <div>
            <label style={S.label}>Hidden video</label>
            <video src={result.downloadUrl} controls
              style={{ width: '100%', borderRadius: 8, border: '1px solid var(--border)', maxHeight: 220, display: 'block' }}
            />
            <a href={result.downloadUrl} download={result.filename}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                gap: 8, padding: '11px 0', borderRadius: 8, marginTop: 10,
                background: 'var(--elevated)', border: '1px solid var(--border)',
                color: 'var(--text)', textDecoration: 'none',
                fontWeight: 600, fontSize: 13, fontFamily: 'Inter, sans-serif',
              }}
            ><Download size={14} /> Download</a>
          </div>
        )}
      </div>
    </div>
  );
}
