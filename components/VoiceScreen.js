'use client'
import { useState } from 'react'

export default function VoiceScreen({ vocab, onXP, onShowToast }) {
  const [wordIndex, setWordIndex] = useState(0)
  const [recording, setRecording] = useState(false)
  const [result, setResult] = useState(null)
  const recognitionRef = { current: null }

  const v = vocab[wordIndex]

  function nextWord() {
    setWordIndex(i => (i + 1) % vocab.length)
    setResult(null)
  }

  function randomWord() {
    setWordIndex(Math.floor(Math.random() * vocab.length))
    setResult(null)
  }

  function startRecording() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { onShowToast('⚠️ Trình duyệt chưa hỗ trợ nhận giọng nói'); return }

    const rec = new SR()
    rec.lang = 'zh-CN'
    rec.continuous = false
    rec.interimResults = false
    recognitionRef.current = rec

    rec.onstart = () => setRecording(true)

    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript
      const confidence = Math.round(e.results[0][0].confidence * 100)
      setRecording(false)
      analyzeResult(transcript, confidence)
    }

    rec.onerror = () => {
      setRecording(false)
      onShowToast('❌ Không nhận được giọng nói. Thử lại!')
    }

    rec.onend = () => setRecording(false)
    rec.start()
  }

  function stopRecording() {
    if (recognitionRef.current) recognitionRef.current.stop()
    setRecording(false)
  }

  function analyzeResult(transcript, confidence) {
    const isCorrect = transcript.includes(v.word) || v.word.includes(transcript) || transcript === v.word
    const score = Math.min(isCorrect ? Math.max(confidence, 72) : Math.max(confidence - 15, 35), 100)
    const finalScore = Math.round(score)

    if (finalScore >= 70) onXP(15)
    else onXP(5)

    const feedback =
      finalScore >= 90 ? { msg: 'Phát âm hoàn hảo! 🏆', color: '#065F46', bg: '#D1FAE5' } :
      finalScore >= 75 ? { msg: 'Rất tốt! Tiếp tục luyện 🎉', color: '#065F46', bg: '#D1FAE5' } :
      finalScore >= 55 ? { msg: 'Khá ổn! Chú ý thanh điệu 💪', color: '#92400E', bg: '#FEF3C7' } :
      { msg: 'Cần luyện thêm. Nghe lại nhé! 📚', color: '#991B1B', bg: '#FEE2E2' }

    const toneHints = {
      'ā á ǎ à': '1️⃣ Cao đều · 2️⃣ Lên cao · 3️⃣ Xuống rồi lên · 4️⃣ Xuống mạnh',
    }

    setResult({ transcript, score: finalScore, isCorrect, feedback })
  }

  const circumference = 2 * Math.PI * 36

  if (vocab.length === 0) return (
    <div style={{ textAlign: 'center', padding: '48px 20px', color: '#8B7396' }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>🎤</div>
      <div style={{ fontSize: 16, fontWeight: 700 }}>Cần có từ vựng trước</div>
      <div style={{ fontSize: 13, marginTop: 6 }}>Về trang chủ để chọn bài học!</div>
    </div>
  )

  const dashOffset = result ? circumference - (result.score / 100) * circumference : circumference
  const ringColor = result
    ? result.score >= 70 ? '#22C55E' : result.score >= 50 ? '#F59E0B' : '#EF4444'
    : '#FF6B9D'

  return (
    <div>
      <div style={{ fontSize: 13, fontWeight: 800, color: '#8B7396', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 12 }}>
        🎤 Luyện phát âm
      </div>

      {/* Word display */}
      <div style={{
        background: 'linear-gradient(135deg, #F5F3FF, #FDF2F8)',
        borderRadius: 20, padding: '28px 20px', textAlign: 'center',
        marginBottom: 16, border: '2px solid #EDE9FE'
      }}>
        <div style={{ fontFamily: 'Noto Sans SC, sans-serif', fontSize: 56, fontWeight: 700, lineHeight: 1 }}>{v.word}</div>
        <div style={{ fontSize: 18, color: '#FF6B9D', fontWeight: 700, marginTop: 8 }}>{v.pinyin}</div>
        <div style={{ fontSize: 13, color: '#8B7396', marginTop: 4 }}>{v.meaning_vi}</div>
        <div style={{ fontSize: 12, color: '#8B7396', marginTop: 8, fontFamily: 'Noto Sans SC, sans-serif' }}>
          {v.example}
        </div>
      </div>

      {/* Mic */}
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <div style={{ fontSize: 13, color: '#8B7396', marginBottom: 10, fontWeight: 700 }}>
          {recording ? '🔴 Đang ghi âm... Đọc to từ này!' : '🎙️ Nhấn mic để đọc'}
        </div>
        <button
          onClick={recording ? stopRecording : startRecording}
          style={{
            width: 72, height: 72, borderRadius: '50%', border: 'none',
            background: recording ? '#FF6B6B' : '#FF6B9D',
            color: 'white', fontSize: 28, cursor: 'pointer',
            margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: recording ? '0 4px 20px rgba(255,107,107,0.5)' : '0 4px 20px rgba(255,107,157,0.4)',
            animation: recording ? 'pulse 1s infinite' : 'none',
            transition: 'all 0.2s',
          }}
        >
          {recording ? '⏹' : '🎤'}
        </button>
      </div>

      {/* Result */}
      {result && (
        <div style={{ animation: 'slideIn 0.3s ease' }}>
          <div style={{
            background: 'white', borderRadius: 16, border: '1.5px solid #F0D6E8',
            padding: 16, marginBottom: 12
          }}>
            <div style={{ textAlign: 'center', marginBottom: 12 }}>
              <div style={{ position: 'relative', width: 100, height: 100, margin: '0 auto' }}>
                <svg width="100" height="100" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="50" cy="50" r="36" fill="none" stroke="#F0D6E8" strokeWidth="8" />
                  <circle cx="50" cy="50" r="36" fill="none" stroke={ringColor} strokeWidth="8"
                    strokeDasharray={circumference} strokeDashoffset={dashOffset}
                    strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.8s ease' }}
                  />
                </svg>
                <div style={{
                  position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: 22, fontWeight: 900, color: ringColor
                }}>
                  {result.score}
                </div>
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: result.feedback.color, marginTop: 4 }}>
                {result.feedback.msg}
              </div>
            </div>

            <div style={{
              background: result.feedback.bg, borderRadius: 10, padding: '10px 12px',
              fontSize: 12, color: result.feedback.color
            }}>
              🎙️ Bạn nói: <strong>{result.transcript}</strong><br />
              🎯 Mục tiêu: <strong>{v.word} ({v.pinyin})</strong>
            </div>

            {!result.isCorrect && (
              <div style={{ marginTop: 8, fontSize: 12, color: '#8B7396' }}>
                💡 Gợi ý: Hãy nghe lại và chú ý thanh điệu!
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setResult(null)} style={{
              flex: 1, background: 'white', color: '#FF6B9D', border: '2px solid #FF6B9D',
              borderRadius: 12, padding: '11px 10px', fontFamily: 'Nunito, sans-serif',
              fontWeight: 800, fontSize: 13, cursor: 'pointer'
            }}>🔄 Thử lại</button>
            <button onClick={nextWord} style={{
              flex: 1, background: '#FF6B9D', color: 'white', border: 'none',
              borderRadius: 12, padding: '11px 10px', fontFamily: 'Nunito, sans-serif',
              fontWeight: 800, fontSize: 13, cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(255,107,157,0.35)'
            }}>Từ tiếp →</button>
          </div>
        </div>
      )}

      {!result && (
        <button onClick={randomWord} style={{
          background: 'white', color: '#8B7396', border: '2px solid #F0D6E8',
          borderRadius: 12, padding: '11px 20px', fontFamily: 'Nunito, sans-serif',
          fontWeight: 800, fontSize: 13, cursor: 'pointer', width: '100%', marginBottom: 14
        }}>🔀 Từ ngẫu nhiên</button>
      )}

      {/* Tone tips */}
      <div style={{ background: '#F5F3FF', borderRadius: 14, padding: '14px 16px', marginTop: 8 }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: '#6B21A8', marginBottom: 8 }}>💡 4 Thanh điệu tiếng Trung</div>
        {[
          { num: '1️⃣', tone: 'Thanh 1 (ā)', desc: 'Cao đều, kéo dài', color: '#6B21A8' },
          { num: '2️⃣', tone: 'Thanh 2 (á)', desc: 'Lên cao dần', color: '#2563EB' },
          { num: '3️⃣', tone: 'Thanh 3 (ǎ)', desc: 'Xuống rồi lên', color: '#065F46' },
          { num: '4️⃣', tone: 'Thanh 4 (à)', desc: 'Xuống mạnh, nhanh', color: '#991B1B' },
        ].map(t => (
          <div key={t.num} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span>{t.num}</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: t.color }}>{t.tone}</span>
            <span style={{ fontSize: 11, color: '#8B7396' }}>· {t.desc}</span>
          </div>
        ))}
      </div>

      <div style={{ fontSize: 11, color: '#8B7396', textAlign: 'center', marginTop: 10 }}>
        * Tính năng nhận giọng nói hoạt động tốt nhất trên Chrome
      </div>
    </div>
  )
}
