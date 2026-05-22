'use client'

export default function Header({ xp, streak }) {
  const barPct = xp % 100

  return (
    <div style={{
      background: 'linear-gradient(135deg, #FFB3D1 0%, #FFD6B3 50%, #B3D9FF 100%)',
      padding: '20px 16px 16px',
      textAlign: 'center',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Decorative circles */}
      <div style={{
        position: 'absolute', top: -30, right: -30,
        width: 120, height: 120,
        background: 'rgba(255,255,255,0.3)', borderRadius: '50%'
      }} />
      <div style={{
        position: 'absolute', bottom: -20, left: -20,
        width: 80, height: 80,
        background: 'rgba(255,255,255,0.2)', borderRadius: '50%'
      }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ fontSize: 22, fontWeight: 900, color: '#6B21A8', letterSpacing: '-0.5px' }}>
          🌸 Oanh Nguyen Learns Chinese
        </div>
        <div style={{ fontSize: 12, color: '#9333EA', fontWeight: 600, marginTop: 2 }}>
          học tiếng Trung mỗi ngày · 每天学中文
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 12 }}>
          <div style={{
            background: 'rgba(255,255,255,0.8)', borderRadius: 20,
            padding: '4px 12px', fontSize: 12, fontWeight: 700, color: '#6B21A8',
            display: 'flex', alignItems: 'center', gap: 4
          }}>
            🔥 {streak} ngày
          </div>

          <div style={{
            background: 'rgba(255,255,255,0.5)', borderRadius: 20,
            height: 8, width: 120, overflow: 'hidden'
          }}>
            <div style={{
              height: '100%', background: '#6B21A8', borderRadius: 20,
              width: `${barPct}%`, transition: 'width 0.5s'
            }} />
          </div>

          <div style={{
            background: 'rgba(255,255,255,0.8)', borderRadius: 20,
            padding: '4px 12px', fontSize: 12, fontWeight: 700, color: '#6B21A8',
            display: 'flex', alignItems: 'center', gap: 4
          }}>
            ⭐ {xp} XP
          </div>
        </div>
      </div>
    </div>
  )
}
