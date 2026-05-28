import { useState } from 'react';
import EncodePanel from './components/EncodePanel';
import DecodePanel from './components/DecodePanel';

export default function App() {
  const [tab, setTab] = useState('encode');

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '48px 16px 80px' }}>

      {/* ── Logo ─────────────────────────────────────────────────── */}
      <div style={{ marginBottom: 40, textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16,
          }}>🔐</div>
          <span style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.02em' }}>
            Stego<span style={{ color: 'var(--accent)' }}>Crypt</span>
          </span>
        </div>
        <p style={{ color: 'var(--text-2)', fontSize: 13, margin: 0 }}>
          Hide files inside images using LSB steganography
        </p>
      </div>

      {/* ── Card ─────────────────────────────────────────────────── */}
      <div style={{
        width: '100%',
        maxWidth: 520,
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        overflow: 'hidden',
      }}>

        {/* Tab bar */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg)',
        }}>
          {[
            { id: 'encode', label: 'Encode' },
            { id: 'decode', label: 'Decode' },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                flex: 1,
                padding: '14px 0',
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                fontSize: 13,
                fontWeight: 600,
                fontFamily: 'Inter, sans-serif',
                color: tab === t.id ? 'var(--text)' : 'var(--text-3)',
                borderBottom: tab === t.id ? '2px solid var(--accent)' : '2px solid transparent',
                marginBottom: -1,
                transition: 'color 0.15s, border-color 0.15s',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Panel */}
        <div style={{ padding: 24 }}>
          {tab === 'encode' ? <EncodePanel /> : <DecodePanel />}
        </div>
      </div>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <p style={{ marginTop: 32, fontSize: 12, color: 'var(--text-3)', textAlign: 'center' }}>
        AES-256 encrypted · Data never stored · Runs locally
      </p>
    </div>
  );
}
