const TYPES = [
  { id: 'text',  icon: '✏️', label: 'Text' },
  { id: 'image', icon: '🖼️', label: 'Image' },
  { id: 'video', icon: '🎬', label: 'Video' },
];

export default function PayloadSelector({ value, onChange }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-2)', marginBottom: 8 }}>
        What to hide
      </label>
      <div style={{ display: 'flex', gap: 6 }}>
        {TYPES.map(t => {
          const active = value === t.id;
          return (
            <button
              key={t.id}
              onClick={() => onChange(t.id)}
              style={{
                flex: 1,
                padding: '10px 8px',
                border: active ? '1px solid var(--accent-border)' : '1px solid var(--border)',
                borderRadius: 8,
                background: active ? 'var(--accent-dim)' : 'var(--elevated)',
                cursor: 'pointer',
                fontFamily: 'Inter, sans-serif',
                fontSize: 13,
                fontWeight: active ? 600 : 400,
                color: active ? 'var(--text)' : 'var(--text-2)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                transition: 'all 0.15s ease',
              }}
            >
              <span style={{ fontSize: 18 }}>{t.icon}</span>
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
