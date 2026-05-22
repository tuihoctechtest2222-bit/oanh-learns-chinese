'use client'
import { useState, useRef } from 'react'
import { SAMPLE_LESSONS } from '../lib/data'

export default function HomeScreen({ onVocabLoaded, onShowToast }) {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingMsg, setLoadingMsg] = useState('')
  const [previewUrl, setPreviewUrl] = useState(null)
  const [extracted, setExtracted] = useState([])
  const fileRef = useRef()

  const btn = {
    background: '#FF6B9D', color: 'white', border: 'none',
    borderRadius: 12, padding: '12px 20px',
    fontFamily: 'Nunito, sans-serif', fontWeight: 800, fontSize: 14,
    cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6,
    boxShadow: '0 4px 12px rgba(255,107,157,0.35)', width: '100%',
    justifyContent: 'center', marginTop: 8,
  }

  async function processText() {
    if (!text.trim()) { onShowToast('⚠️ Vui lòng nhập văn bản tiếng Trung!'); return }
    setLoading(true)
    setLoadingMsg('AI đang phân tích văn bản...')
    try {
      const res = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'text', text }),
      })
      const data = await res.json()
      if (data.vocab) { handleVocabResult(data.vocab) }
      else { onShowToast('❌ ' + (data.error || 'Lỗi AI')); setLoading(false) }
    } catch { onShowToast('❌ Lỗi kết nối'); setLoading(false) }
  }

  async function handleFile(file) {
    if (!file) return
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
      const reader = new FileReader()
      reader.onload = async (ev) => {
        const base64 = ev.target.result.split(',')[1]
        setLoading(true)
        setLoadingMsg('AI đang đọc hình ảnh...')
        try {
          const res = await fetch('/api/extract', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'image', imageBase64: base64, mimeType: file.type }),
          })
          const data = await res.json()
          if (data.vocab) { handleVocabResult(data.vocab) }
          else { onShowToast('❌ ' + (data.error || 'Không tìm thấy chữ Trung')); setLoading(false) }
        } catch { onShowToast('❌ Lỗi kết nối'); setLoading(false) }
      }
      reader.readAsDataURL(file)
    } else if (file.type === 'text/plain') {
      const content = await file.text()
      setText(content)
      onShowToast('✅ Đã đọc file text!')
    } else if (file.type.startsWith('audio/') || file.type.startsWith('video/')) {
      onShowToast('⚠️ Audio/Video: Hãy dán transcript vào ô text bên dưới')
    } else {
      onShowToast('⚠️ Định dạng file chưa được hỗ trợ')
    }
  }

  function handleVocabResult(vocab) {
    setExtracted(vocab)
    setLoading(false)
    onVocabLoaded(vocab)
    onShowToast(`✅ Đã trích xuất ${vocab.length} từ vựng!`)
  }

  function loadSample(lesson) {
    onVocabLoaded(lesson.vocab)
    onShowToast(`✅ Đã tải: ${lesson.title}`)
  }

  const diffTag = (d) => ({
    easy: { bg: '#CCFFE8', color: '#064E3B', label: 'Dễ' },
    medium: { bg: '#FFE5CC', color: '#92400E', label: 'TB' },
    hard: { bg: '#FFD6E7', color: '#9D174D', label: 'Khó' },
  }[d] || { bg: '#CCFFE8', color: '#064E3B', label: 'Dễ' })

  return (
    <div>
      {/* Upload area */}
      <div style={{ fontSize: 13, fontWeight: 800, color: '#8B7396', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 10 }}>
        📥 Tải nội dung lên
      </div>

      <div
        onClick={() => fileRef.current?.click()}
        style={{
          border: '2.5px dashed #FF6B9D', borderRadius: 20, padding: '28px 16px',
          textAlign: 'center', background: '#FFF0F6', cursor: 'pointer',
          transition: 'all 0.2s', position: 'relative',
        }}
      >
        <input
          ref={fileRef} type="file" style={{ display: 'none' }}
          accept="image/*,audio/*,video/*,.txt"
          onChange={e => handleFile(e.target.files[0])}
        />
        <div style={{ fontSize: 44, marginBottom: 8 }}>📤</div>
        <div style={{ fontSize: 15, fontWeight: 800, color: '#FF6B9D' }}>Tải ảnh, audio, video, hoặc text</div>
        <div style={{ fontSize: 12, color: '#8B7396', marginTop: 4 }}>AI sẽ tự trích xuất từ vựng tiếng Trung</div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 10 }}>
          {['🖼️ Hình ảnh', '🎵 Audio', '🎬 Video', '📝 Text'].map(t => (
            <div key={t} style={{
              background: 'white', border: '1.5px solid #F0D6E8', borderRadius: 20,
              padding: '4px 10px', fontSize: 11, fontWeight: 700, color: '#8B7396'
            }}>{t}</div>
          ))}
        </div>
      </div>

      {previewUrl && (
        <img src={previewUrl} alt="preview" style={{
          width: '100%', borderRadius: 12, marginTop: 10,
          maxHeight: 160, objectFit: 'cover'
        }} />
      )}

      {/* Text input */}
      <div style={{
        background: 'white', border: '1.5px solid #F0D6E8',
        borderRadius: 20, marginTop: 12, overflow: 'hidden'
      }}>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder={'Hoặc dán văn bản tiếng Trung vào đây...\n例如: 今天天气很好，我想去公园玩。'}
          style={{
            width: '100%', padding: 14, border: 'none', outline: 'none',
            fontFamily: 'Nunito, sans-serif', fontSize: 14, resize: 'none',
            background: 'transparent', color: '#2D1B33', minHeight: 90,
          }}
        />
        <div style={{
          padding: '8px 14px', borderTop: '1px solid #F0D6E8',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center'
        }}>
          <span style={{ fontSize: 11, color: '#8B7396' }}>✨ AI sẽ tự phân tích và tạo bài học</span>
          <button onClick={processText} style={{
            background: '#FF6B9D', color: 'white', border: 'none',
            borderRadius: 10, padding: '8px 14px', fontSize: 12,
            fontFamily: 'Nunito, sans-serif', fontWeight: 800, cursor: 'pointer'
          }}>Phân tích →</button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '24px 16px' }}>
          <div style={{
            width: 40, height: 40, border: '4px solid #FFD6E7',
            borderTopColor: '#FF6B9D', borderRadius: '50%',
            animation: 'spin 0.8s linear infinite', margin: '0 auto 10px'
          }} />
          <div style={{ fontSize: 14, fontWeight: 700, color: '#8B7396' }}>{loadingMsg}</div>
        </div>
      )}

      {/* Extracted vocab preview */}
      {extracted.length > 0 && !loading && (
        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: '#8B7396', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 8 }}>
            ✅ Từ vựng đã trích xuất
          </div>
          {extracted.slice(0, 4).map((v, i) => {
            const tag = diffTag(v.difficulty)
            return (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', padding: 12,
                background: 'white', borderRadius: 12, border: '1.5px solid #F0D6E8',
                marginBottom: 8, gap: 12
              }}>
                <div style={{ fontFamily: 'Noto Sans SC, sans-serif', fontSize: 30, fontWeight: 700, minWidth: 44, textAlign: 'center' }}>{v.word}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, color: '#FF6B9D', fontWeight: 700 }}>{v.pinyin}</div>
                  <div style={{ fontSize: 13, color: '#2D1B33', fontWeight: 600 }}>{v.meaning_vi}</div>
                </div>
                <span style={{ background: tag.bg, color: tag.color, padding: '2px 8px', borderRadius: 10, fontSize: 10, fontWeight: 700 }}>{tag.label}</span>
              </div>
            )
          })}
          {extracted.length > 4 && (
            <div style={{ textAlign: 'center', fontSize: 12, color: '#8B7396', padding: '4px 0' }}>+{extracted.length - 4} từ nữa...</div>
          )}
          <button onClick={() => onShowToast('📖 Xem trong tab Từ vựng!')} style={btn}>
            🎯 Bắt đầu học ngay!
          </button>
        </div>
      )}

      {/* Sample lessons */}
      <div style={{ marginTop: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: '#8B7396', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 10 }}>
          📚 Bài học mẫu
        </div>
        {SAMPLE_LESSONS.map((lesson) => (
          <div
            key={lesson.id}
            onClick={() => loadSample(lesson)}
            style={{
              display: 'flex', alignItems: 'center', padding: 14,
              background: lesson.color, borderRadius: 14, border: `1.5px solid ${lesson.color}`,
              marginBottom: 8, gap: 12, cursor: 'pointer', transition: 'all 0.2s'
            }}
          >
            <div style={{ fontSize: 28 }}>{lesson.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 800, fontSize: 15 }}>{lesson.title}</div>
              <div style={{ fontSize: 12, color: '#8B7396' }}>{lesson.vocab.length} từ vựng · Nhấn để học</div>
            </div>
            <div style={{ color: '#8B7396', fontSize: 20 }}>›</div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div style={{ textAlign: 'center', padding: '20px 16px 8px', fontSize: 11, color: '#8B7396', borderTop: '1px solid #F0D6E8', marginTop: 16 }}>
        Made with 💖 for Oanh Nguyen ·{' '}
        <a href="mailto:tuihoctech.test.2222@gmail.com" style={{ color: '#FF6B9D', textDecoration: 'none', fontWeight: 700 }}>
          tuihoctech.test.2222@gmail.com
        </a>
      </div>
    </div>
  )
}
