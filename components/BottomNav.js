'use client'

const TABS = [
  { id: 'home', icon: '🏠', label: 'Trang chủ' },
  { id: 'vocab', icon: '📖', label: 'Từ vựng' },
  { id: 'quiz', icon: '🧠', label: 'Quiz' },
  { id: 'write', icon: '✍️', label: 'Viết' },
  { id: 'voice', icon: '🎤', label: 'Phát âm' },
]

export default function BottomNav({ active, onChange }) {
  return (
    <div style={{
      position: 'fixed', bottom: 0, left: 0, right: 0,
      background: 'white',
      borderTop: '1.5px solid #F0D6E8',
      display: 'flex',
      zIndex: 100,
      boxShadow: '0 -4px 20px rgba(255,107,157,0.1)',
      maxWidth: 480,
      margin: '0 auto',
    }}>
      {TABS.map(tab => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '8px 4px',
            border: 'none',
            background: 'none',
            fontFamily: 'Nunito, sans-serif',
            fontSize: 10,
            fontWeight: 700,
            color: active === tab.id ? '#FF6B9D' : '#8B7396',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          <div style={{
            fontSize: 20,
            marginBottom: 2,
            transform: active === tab.id ? 'scale(1.15)' : 'scale(1)',
            transition: 'transform 0.2s'
          }}>
            {tab.icon}
          </div>
          {tab.label}
        </button>
      ))}
    </div>
  )
}
