import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { X } from 'lucide-react';

export default function ImageDropzone({ file, onFile, onClear, accept, label, sublabel, preview = true, maxSize = 100 * 1024 * 1024 }) {
  const onDrop = useCallback(accepted => { if (accepted[0]) onFile(accepted[0]); }, [onFile]);

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop, accept, maxSize, multiple: false,
  });

  const previewUrl = file && preview && file.type.startsWith('image/') ? URL.createObjectURL(file) : null;

  if (file) {
    return (
      <div style={{
        border: '1px solid var(--border)',
        borderRadius: 10,
        overflow: 'hidden',
        background: 'var(--elevated)',
      }}>
        {previewUrl && (
          <div style={{ position: 'relative', maxHeight: 160, overflow: 'hidden' }}>
            <img src={previewUrl} alt="" style={{ width: '100%', height: 160, objectFit: 'cover', display: 'block' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 60%)' }} />
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontWeight: 500, color: 'var(--text)', fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {file.name}
            </p>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>
              {(file.size / 1024).toFixed(1)} KB
            </p>
          </div>
          <button
            onClick={e => { e.stopPropagation(); onClear(); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', padding: 4, borderRadius: 6, display: 'flex', lineHeight: 0 }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--red)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
          >
            <X size={15} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        {...getRootProps()}
        style={{
          border: `1.5px dashed ${isDragActive ? 'var(--accent)' : 'var(--border)'}`,
          borderRadius: 10,
          padding: '28px 20px',
          textAlign: 'center',
          cursor: 'pointer',
          background: isDragActive ? 'var(--accent-dim)' : 'transparent',
          transition: 'all 0.15s ease',
        }}
        onMouseEnter={e => { if (!isDragActive) e.currentTarget.style.borderColor = 'var(--border-focus)'; }}
        onMouseLeave={e => { if (!isDragActive) e.currentTarget.style.borderColor = 'var(--border)'; }}
      >
        <input {...getInputProps()} />
        <div style={{ fontSize: 22, marginBottom: 8 }}>
          {isDragActive ? '📂' : '⬆️'}
        </div>
        <p style={{ margin: 0, fontWeight: 500, color: 'var(--text)', fontSize: 13 }}>
          {isDragActive ? 'Drop to upload' : label}
        </p>
        <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--text-3)' }}>{sublabel}</p>
      </div>
      {fileRejections[0] && (
        <p style={{ margin: '6px 0 0', fontSize: 12, color: 'var(--red)' }}>
          {fileRejections[0].errors[0]?.message}
        </p>
      )}
    </div>
  );
}
