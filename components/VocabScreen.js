'use client'
import { useState } from 'react'

export default function VocabScreen({ vocab }) {
  const [expanded, setExpanded] = useState(null)

  const diffTag = (d) => ({
    easy: { bg: '#CCFFE8', color: '#064E3B', label: 'Dễ' },
    medium: { bg: '#FFE5CC', color: '#92400E', label: 'TB' },
    hard: { bg: '#FFD6E7', color: '#9D174D', label: 'Khó' },
  }[d] || { bg: '#CCFFE8', color: '#064E3B', label: 'Dễ' })

  if (vocab.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '48px 20px', color: '#8B7396' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>📚</div>
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>Chưa có từ vựng</div>
        <div style={{ fontSize: 13 }}>Về trang chủ để tải nội dung hoặc chọn bài học mẫu!</div>
      </div>
    )
  }

  return (
    <div>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12
      }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: '#8B7396', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
          📖 Từ vựng bài học
        </div>
        <div style={{
          background: '#FFD6E7', color: '#9D174D', padding: '3px 10px',
          borderRadius: 12, fontSize: 12, fontWeight: 700
        }}>
          {vocab.length} từ
        </div>
      </div>

      {vocab.map((v, i) => {
        const tag = diffTag(v.difficulty)
        const isOpen = expanded === i
        return (
          <div
            key={i}
            onClick={() => setExpanded(isOpen ? null : i)}
            style={{
              background: 'white', borderRadius: 14, border: '1.5px solid #F0D6E8',
              marginBottom: 8, overflow: 'hidden', cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: isOpen ? '0 4px 16px rgba(255,107,157,0.12)' : 'none'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', padding: 14, gap: 12 }}>
              <div style={{
                fontFamily: 'Noto Sans SC, sans-serif', fontSize: 32, fontWeight: 700,
                minWidth: 50, textAlign: 'center', lineHeight: 1
              }}>{v.word}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, color: '#FF6B9D', fontWeight: 700, marginBottom: 2 }}>{v.pinyin}</div>
                <div style={{ fontSize: 14, color: '#2D1B33', fontWeight: 600 }}>{v.meaning_vi}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{
                  background: tag.bg, color: tag.color,
                  padding: '2px 8px', borderRadius: 10, fontSize: 10, fontWeight: 700
                }}>{tag.label}</span>
                <span style={{ color: '#8B7396', fontSize: 16, transition: 'transform 0.2s', transform: isOpen ? 'rotate(90deg)' : 'none' }}>›</span>
              </div>
            </div>

            {isOpen && (
              <div style={{
                padding: '0 14px 14px',
                borderTop: '1px solid #F0D6E8',
                animation: 'slideIn 0.2s ease'
              }}>
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: '#8B7396', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    📝 Ví dụ
                  </div>
                  <div style={{
                    fontFamily: 'Noto Sans SC, sans-serif', fontSize: 16,
                    color: '#2D1B33', fontWeight: 500, lineHeight: 1.6,
                    background: '#FFF0F6', borderRadius: 10, padding: '10px 12px'
                  }}>
                    {v.example}
                  </div>
                </div>
                <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <div style={{ background: '#F5F3FF', borderRadius: 10, padding: '6px 12px', fontSize: 12, fontWeight: 700, color: '#6B21A8' }}>
                    🔤 {v.pinyin}
                  </div>
                  <div style={{ background: '#F0FDF4', borderRadius: 10, padding: '6px 12px', fontSize: 12, fontWeight: 700, color: '#065F46' }}>
                    🇻🇳 {v.meaning_vi}
                  </div>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
