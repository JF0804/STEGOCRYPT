import { useState } from 'react';
import { Lock, Unlock } from 'lucide-react';
import ImageDropzone   from './ImageDropzone';
import PayloadSelector from './PayloadSelector';
import PasswordInput   from './PasswordInput';
import ResultCard      from './ResultCard';
import { useStego }    from '../hooks/useStego';

const inputStyle = {
  width: '100%', background: 'var(--elevated)',
  border: '1px solid var(--border)', borderRadius: 8,
  color: 'var(--text)', padding: '10px 12px',
  fontSize: 13, fontFamily: 'Inter, sans-serif',
  outline: 'none', resize: 'vertical',
  boxSizing: 'border-box', lineHeight: 1.6,
  minHeight: 100, transition: 'border-color 0.15s',
};

const labelStyle = {
  display: 'block', fontSize: 12, fontWeight: 500,
  color: 'var(--text-2)', marginBottom: 8,
};

export default function EncodePanel() {
  const [coverImage,    setCoverImage]    = useState(null);
  const [payloadType,   setPayloadType]   = useState('text');
  const [textPayload,   setTextPayload]   = useState('');
  const [payloadFile,   setPayloadFile]   = useState(null);
  const [password,      setPassword]      = useState('');
  const [useEncryption, setUseEncryption] = useState(false);

  const { encodeState, encode, resetEncode } = useStego();

  const payloadAccept = payloadType === 'image'
    ? { 'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'] }
    : { 'video/*': ['.mp4', '.webm', '.mov'] };

  const handleEncode = () => encode({
    coverImage,
    payloadType,
    textPayload: payloadType === 'text' ? textPayload : undefined,
    payloadFile: payloadType !== 'text' ? payloadFile : undefined,
    password: useEncryption ? password : '',
    useEncryption,
  });

  const handleReset = () => {
    setCoverImage(null); setTextPayload(''); setPayloadFile(null);
    setPassword(''); setUseEncryption(false); setPayloadType('text');
    resetEncode();
  };

  const canSubmit = !encodeState.loading && coverImage && (
    payloadType === 'text' ? textPayload.trim() : payloadFile
  ) && (!useEncryption || password);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

      {/* Cover image */}
      <div>
        <label style={labelStyle}>Cover image</label>
        <ImageDropzone
          file={coverImage}
          onFile={setCoverImage}
          onClear={() => { setCoverImage(null); resetEncode(); }}
          label="Click or drag an image here"
          sublabel="PNG, JPEG, WebP · max 100 MB"
          preview
        />
      </div>

      {/* What to hide */}
      <PayloadSelector value={payloadType} onChange={t => { setPayloadType(t); setPayloadFile(null); setTextPayload(''); }} />

      {/* Payload input */}
      {payloadType === 'text' ? (
        <div>
          <label style={labelStyle}>Secret message</label>
          <textarea
            style={inputStyle}
            placeholder="Type your message… emojis work too 🔐"
            value={textPayload}
            onChange={e => setTextPayload(e.target.value)}
            onFocus={e => e.target.style.borderColor = 'var(--border-focus)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'}
          />
          <span style={{ fontSize: 11, color: 'var(--text-3)', float: 'right', marginTop: 4 }}>
            {new TextEncoder().encode(textPayload).length} bytes
          </span>
        </div>
      ) : (
        <div>
          <label style={labelStyle}>{payloadType === 'image' ? 'Secret image' : 'Secret video'}</label>
          <ImageDropzone
            file={payloadFile}
            onFile={setPayloadFile}
            onClear={() => setPayloadFile(null)}
            accept={payloadAccept}
            label={`Click or drag your ${payloadType} here`}
            sublabel={payloadType === 'video' ? 'MP4, WebM · keep under 500 KB' : 'PNG, JPEG, GIF, WebP'}
            preview={payloadType === 'image'}
          />
        </div>
      )}

      {/* Encryption toggle */}
      <div style={{
        padding: '14px 16px',
        background: 'var(--elevated)',
        border: '1px solid var(--border)',
        borderRadius: 10,
        display: 'flex', flexDirection: 'column', gap: 14,
      }}>
        <div
          onClick={() => setUseEncryption(e => !e)}
          style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
        >
          {/* Toggle */}
          <div style={{
            width: 36, height: 20, borderRadius: 10,
            background: useEncryption ? 'var(--accent)' : 'var(--border)',
            position: 'relative', flexShrink: 0,
            transition: 'background 0.2s',
          }}>
            <div style={{
              width: 14, height: 14, borderRadius: '50%',
              background: 'white', position: 'absolute',
              top: 3, left: useEncryption ? 19 : 3,
              transition: 'left 0.2s',
              boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
            }} />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 6 }}>
              {useEncryption ? <Lock size={13} /> : <Unlock size={13} color="var(--text-3)" />}
              AES-256 encryption
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 1 }}>
              {useEncryption ? 'Payload will be encrypted before hiding' : 'Enable to password-protect'}
            </div>
          </div>
        </div>

        {useEncryption && (
          <PasswordInput
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Set a strong password"
            label="Encryption password"
          />
        )}
      </div>

      {/* Error */}
      {encodeState.error && (
        <div style={{
          padding: '10px 14px', borderRadius: 8,
          background: 'rgba(239,68,68,0.08)',
          border: '1px solid rgba(239,68,68,0.2)',
          fontSize: 13, color: 'var(--red)',
        }}>
          {encodeState.error}
        </div>
      )}

      {/* Button */}
      {!encodeState.result && (
        <button
          onClick={handleEncode}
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
          {encodeState.loading ? (
            <>
              <span style={{
                width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)',
                borderTopColor: 'white', borderRadius: '50%',
                display: 'inline-block', animation: 'spin 0.7s linear infinite',
              }} />
              Encoding…
            </>
          ) : 'Encode'}
        </button>
      )}

      {/* Loading bar */}
      {encodeState.loading && (
        <div style={{ height: 2, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
          <div style={{
            height: '100%', width: `${encodeState.progress || 20}%`,
            background: 'var(--accent)', borderRadius: 2,
            transition: 'width 0.3s ease',
          }} />
        </div>
      )}

      {/* Result */}
      {encodeState.result && (
        <ResultCard mode="encode" result={encodeState.result} onReset={handleReset} />
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
