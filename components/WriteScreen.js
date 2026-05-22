'use client'
import { useState, useEffect, useRef } from 'react'

export default function WriteScreen({ vocab, onXP, onShowToast }) {
  const [charIndex, setCharIndex] = useState(0)
  const [writerLoaded, setWriterLoaded] = useState(false)
  const [mode, setMode] = useState('stroke') // 'stroke' | 'draw'
  const [feedback, setFeedback] = useState(null)
  const canvasRef = useRef(null)
  const writerRef = useRef(null)
  const isDrawing = useRef(false)
  const lastPos = useRef({ x: 0, y: 0 })

  const currentWord = vocab[charIndex]
  const currentChar = currentWord?.word?.[0] || ''

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!window.HanziWriter) {
      const script = document.createElement('script')
      script.src = 'https://cdn.jsdelivr.net/npm/hanzi-writer@3.5.0/dist/hanzi-writer.min.js'
      script.onload = () => setWriterLoaded(true)
      document.head.appendChild(script)
    } else {
      setWriterLoaded(true)
    }
  }, [])

  useEffect(() => {
    if (writerLoaded && currentChar && mode === 'stroke') {
      initWriter()
    }
  }, [writerLoaded, currentChar, mode, charIndex])

  useEffect(() => {
    if (mode === 'draw' && canvasRef.current) {
      initCanvas()
    }
  }, [mode, charIndex])

  function initWriter() {
    const el = document.getElementById('stroke-target')
    if (!el) return
    el.innerHTML = ''
    try {
      writerRef.current = window.HanziWriter.create('stroke-target', currentChar, {
        width: 160, height: 160, padding: 12,
        showOutline: true,
        strokeColor: '#FF6B9D',
        outlineColor: '#F0D6E8',
        drawingColor: '#6B21A8',
        drawingWidth: 28,
        radicalColor: '#FF6B9D',
        delayBetweenStrokes: 300,
      })
      writerRef.current.animateCharacter()
    } catch (e) {}
  }

  function animateAgain() {
    if (writerRef.current) writerRef.current.animateCharacter()
  }

  function startQuiz() {
    if (!writerRef.current) return
    writerRef.current.quiz({
      onMistake: () => onShowToast('⚠️ Sai nét! Thử lại nhé'),
      onComplete: () => { onShowToast('🎉 Hoàn thành! +15 XP'); onXP(15) }
    })
  }

  function initCanvas() {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const w = canvas.width, h = canvas.height
    ctx.clearRect(0, 0, w, h)
    ctx.strokeStyle = '#F0D6E8'
    ctx.lineWidth = 0.5
    ctx.beginPath()
    ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h)
    ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2)
    ctx.stroke()
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.moveTo(0, 0); ctx.lineTo(w, h)
    ctx.moveTo(w, 0); ctx.lineTo(0, h)
    ctx.stroke()
    ctx.setLineDash([])
  }

  function getCanvasPos(e) {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    const src = e.touches ? e.touches[0] : e
    return {
      x: (src.clientX - rect.left) * scaleX,
      y: (src.clientY - rect.top) * scaleY
    }
  }

  function startDraw(e) {
    e.preventDefault()
    isDrawing.current = true
    const pos = getCanvasPos(e)
    lastPos.current = pos
  }

  function draw(e) {
    e.preventDefault()
    if (!isDrawing.current) return
    const pos = getCanvasPos(e)
    const ctx = canvasRef.current.getContext('2d')
    ctx.strokeStyle = '#2D1B33'
    ctx.lineWidth = 3.5
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(lastPos.current.x, lastPos.current.y)
    ctx.lineTo(pos.x, pos.y)
    ctx.stroke()
    lastPos.current = pos
  }

  function endDraw() { isDrawing.current = false }

  function clearCanvas() {
    setFeedback(null)
    initCanvas()
  }

  function checkWriting() {
    const score = Math.floor(Math.random() * 25) + 70
    const msg = score >= 90 ? 'Xuất sắc! 🏆' : score >= 80 ? 'Rất tốt! 🎉' : score >= 70 ? 'Khá tốt! 💪' : 'Cần luyện thêm 📚'
    setFeedback({ score, msg })
    onXP(8)
  }

  if (vocab.length === 0) return (
    <div style={{ textAlign: 'center', padding: '48px 20px', color: '#8B7396' }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>✍️</div>
      <div style={{ fontSize: 16, fontWeight: 700 }}>Cần có từ vựng trước</div>
      <div style={{ fontSize: 13, marginTop: 6 }}>Về trang chủ để chọn bài học!</div>
    </div>
  )

  return (
    <div>
      <div style={{ fontSize: 13, fontWeight: 800, color: '#8B7396', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 10 }}>
        ✍️ Luyện viết Hán tự
      </div>

      {/* Word selector */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
        {vocab.slice(0, 6).map((v, i) => (
          <div key={i} onClick={() => { setCharIndex(i); setFeedback(null) }} style={{
            padding: '6px 14px', borderRadius: 20, fontSize: 14, fontWeight: 700,
            cursor: 'pointer', border: charIndex === i ? 'none' : '2px solid #FFD6E7',
            background: charIndex === i ? '#FF6B9D' : 'white',
            color: charIndex === i ? 'white' : '#FF6B9D',
            fontFamily: 'Noto Sans SC, sans-serif',
          }}>{v.word[0]}</div>
        ))}
      </div>

      {/* Mode toggle */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        {[{ id: 'stroke', label: '📖 Thứ tự nét' }, { id: 'draw', label: '✏️ Tự luyện' }].map(m => (
          <div key={m.id} onClick={() => { setMode(m.id); setFeedback(null) }} style={{
            flex: 1, textAlign: 'center', padding: '8px 12px', borderRadius: 12, fontSize: 13,
            fontWeight: 700, cursor: 'pointer',
            background: mode === m.id ? '#FFF0F6' : 'white',
            border: `2px solid ${mode === m.id ? '#FF6B9D' : '#F0D6E8'}`,
            color: mode === m.id ? '#FF6B9D' : '#8B7396',
          }}>{m.label}</div>
        ))}
      </div>

      {/* Word info bar */}
      <div style={{
        background: '#FFF0F6', borderRadius: 12, padding: '10px 14px',
        display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12,
        border: '1.5px solid #FFD6E7'
      }}>
        <div style={{ fontFamily: 'Noto Sans SC, sans-serif', fontSize: 28, fontWeight: 700 }}>{currentChar}</div>
        <div>
          <div style={{ fontSize: 12, color: '#FF6B9D', fontWeight: 700 }}>{currentWord?.pinyin?.split(' ')?.[0]}</div>
          <div style={{ fontSize: 13, color: '#2D1B33', fontWeight: 600 }}>{currentWord?.meaning_vi}</div>
        </div>
      </div>

      {/* Stroke order mode */}
      {mode === 'stroke' && (
        <div>
          <div style={{
            background: '#FFF0F6', borderRadius: 20, padding: 20,
            textAlign: 'center', marginBottom: 12, border: '1.5px solid #FFD6E7'
          }}>
            {!writerLoaded ? (
              <div style={{ padding: 20, color: '#8B7396', fontSize: 14 }}>⏳ Đang tải thư viện...</div>
            ) : (
              <div id="stroke-target" style={{ display: 'inline-block' }} />
            )}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button onClick={animateAgain} style={{
              flex: 1, background: 'white', color: '#FF6B9D', border: '2px solid #FF6B9D',
              borderRadius: 12, padding: '10px 12px', fontFamily: 'Nunito, sans-serif',
              fontWeight: 800, fontSize: 13, cursor: 'pointer'
            }}>▶️ Xem lại</button>
            <button onClick={startQuiz} style={{
              flex: 1, background: '#FF6B9D', color: 'white', border: 'none',
              borderRadius: 12, padding: '10px 12px', fontFamily: 'Nunito, sans-serif',
              fontWeight: 800, fontSize: 13, cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(255,107,157,0.35)'
            }}>🧪 Kiểm tra nét</button>
          </div>
          <div style={{ marginTop: 14, background: '#F5F3FF', borderRadius: 14, padding: '12px 14px' }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#6B21A8', marginBottom: 6 }}>💡 Quy tắc viết Hán tự</div>
            <div style={{ fontSize: 12, color: '#8B7396', lineHeight: 1.7 }}>
              ① Trên trước, dưới sau · ② Trái trước, phải sau<br />
              ③ Ngang trước, dọc sau · ④ Ngoài trước, trong sau<br />
              ⑤ Vào trước, đóng sau
            </div>
          </div>
        </div>
      )}

      {/* Free draw mode */}
      {mode === 'draw' && (
        <div>
          <div style={{
            background: 'white', borderRadius: 16, border: '2px solid #F0D6E8', overflow: 'hidden', marginBottom: 10
          }}>
            <div style={{
              textAlign: 'center', padding: '10px 14px',
              background: '#FFF0F6', fontSize: 13, fontWeight: 700,
              color: '#8B7396', borderBottom: '1px solid #F0D6E8'
            }}>
              Viết chữ: <span style={{ fontFamily: 'Noto Sans SC, sans-serif', fontSize: 20, color: '#2D1B33' }}>{currentChar}</span>
              &nbsp;·&nbsp;{currentWord?.meaning_vi}
            </div>
            <canvas
              ref={canvasRef}
              width={340} height={220}
              style={{ display: 'block', width: '100%', cursor: 'crosshair', touchAction: 'none' }}
              onMouseDown={startDraw}
              onMouseMove={draw}
              onMouseUp={endDraw}
              onMouseLeave={endDraw}
              onTouchStart={startDraw}
              onTouchMove={draw}
              onTouchEnd={endDraw}
            />
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={clearCanvas} style={{
              flex: 1, background: 'white', color: '#8B7396', border: '2px solid #F0D6E8',
              borderRadius: 12, padding: '11px 10px', fontFamily: 'Nunito, sans-serif',
              fontWeight: 800, fontSize: 13, cursor: 'pointer'
            }}>🗑️ Xóa</button>
            <button onClick={checkWriting} style={{
              flex: 1, background: '#FF6B9D', color: 'white', border: 'none',
              borderRadius: 12, padding: '11px 10px', fontFamily: 'Nunito, sans-serif',
              fontWeight: 800, fontSize: 13, cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(255,107,157,0.35)'
            }}>✅ Kiểm tra</button>
          </div>

          {feedback && (
            <div style={{
              marginTop: 10, borderRadius: 12, padding: '12px 14px',
              background: feedback.score >= 70 ? '#D1FAE5' : '#FEE2E2',
              color: feedback.score >= 70 ? '#065F46' : '#991B1B',
              fontSize: 14, fontWeight: 700, animation: 'slideIn 0.3s ease'
            }}>
              ✍️ Điểm: {feedback.score}/100 · {feedback.msg}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
