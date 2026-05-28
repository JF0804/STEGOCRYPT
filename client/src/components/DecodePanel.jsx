import { useState } from 'react';
import ImageDropzone from './ImageDropzone';
import PasswordInput from './PasswordInput';
import ResultCard    from './ResultCard';
import { useStego }  from '../hooks/useStego';

const labelStyle = {
  display: 'block', fontSize: 12, fontWeight: 500,
  color: 'var(--text-2)', marginBottom: 8,
};

export default function DecodePanel() {
  const [stegoImage, setStegoImage] = useState(null);
  const [password,   setPassword]   = useState('');

  const { decodeState, decode, resetDecode } = useStego();

  const handleDecode = () => decode(stegoImage, password);

  const handleReset = () => {
    setStegoImage(null);
    setPassword('');
    resetDecode();
  };

  const canSubmit = stegoImage && !decodeState.loading;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

      {/* Stego image */}
      <div>
        <label style={labelStyle}>Stego image</label>
        <ImageDropzone
          file={stegoImage}
          onFile={f => { setStegoImage(f); resetDecode(); }}
          onClear={() => { setStegoImage(null); resetDecode(); }}
          label="Drop the stego image here"
          sublabel="The PNG image with hidden content"
          preview
        />
      </div>

      {/* Password */}
      <PasswordInput
        value={password}
        onChange={e => setPassword(e.target.value)}
        placeholder="Leave empty if not encrypted"
        label="Password (if encrypted)"
      />

      {/* Error */}
      {decodeState.error && (
        <div style={{
          padding: '10px 14px', borderRadius: 8,
          background: 'rgba(239,68,68,0.08)',
          border: '1px solid rgba(239,68,68,0.2)',
          fontSize: 13, color: 'var(--red)',
        }}>
          {decodeState.error}
        </div>
      )}

      {/* Button */}
      {!decodeState.result && (
        <button
          onClick={handleDecode}
          disabled={!canSubmit}
          style={{
            width: '100%', padding: '12px 0',
            borderRadius: 8, border: 'none',
            background: canSubmit ? 'var(--accent)' : 'var(--elevated)',
            color: canSubmit ? 'white' : 'var(--text-3)',
            fontSize: 13, fontWeight: 600,
            fontFamily: 'Inter, sans-serif',
            cursor: canSubmit ? 'pointer' : 'not-allowed',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            transition: 'opacity 0.15s',
            border: canSubmit ? 'none' : '1px solid var(--border)',
          }}
          onMouseEnter={e => { if (canSubmit) e.currentTarget.style.opacity = '0.9'; }}
          onMouseLeave={e => e.currentTarget.style.opacity = '1'}
        >
          {decodeState.loading ? (
            <>
              <span style={{
                width: 14, height: 14,
                border: '2px solid rgba(255,255,255,0.3)',
                borderTopColor: 'white', borderRadius: '50%',
                display: 'inline-block',
                animation: 'spin 0.7s linear infinite',
              }} />
              Decoding…
            </>
          ) : 'Decode'}
        </button>
      )}

      {/* Result */}
      {decodeState.result && (
        <ResultCard mode="decode" result={decodeState.result} onReset={handleReset} />
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
