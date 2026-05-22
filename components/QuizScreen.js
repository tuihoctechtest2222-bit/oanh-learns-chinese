'use client'
import { useState, useEffect } from 'react'
import { getRandomOptions } from '../lib/data'

const MODES = [
  { id: 'hanzi-vi', label: '汉字→Việt' },
  { id: 'vi-hanzi', label: 'Việt→汉字' },
  { id: 'sentence', label: 'Câu văn' },
  { id: 'flashcard', label: 'Flashcard' },
]

export default function QuizScreen({ vocab, onXP, onShowToast }) {
  const [mode, setMode] = useState('hanzi-vi')
  const [qIndex, setQIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [total, setTotal] = useState(0)
  const [selected, setSelected] = useState(null)
  const [options, setOptions] = useState([])
  const [flipped, setFlipped] = useState(false)
  const [fcIndex, setFcIndex] = useState(0)
  const [done, setDone] = useState(false)

  useEffect(() => { reset() }, [mode, vocab])
  useEffect(() => { if (vocab.length > 0 && !done && mode !== 'flashcard') buildOptions() }, [qIndex, mode, vocab])

  function reset() {
    setQIndex(0); setScore(0); setTotal(0)
    setSelected(null); setFlipped(false); setFcIndex(0); setDone(false)
  }

  function buildOptions() {
    if (vocab.length < 2) return
    const v = vocab[qIndex]
    const opts = getRandomOptions(v, vocab)
    setOptions(opts)
    setSelected(null)
  }

  function selectAnswer(opt) {
    if (selected !== null) return
    setSelected(opt.word)
    const correct = opt.word === vocab[qIndex].word
    if (correct) { setScore(s => s + 1); onXP(10) }
    setTotal(t => t + 1)
  }

  function nextQ() {
    if (qIndex + 1 >= vocab.length) { setDone(true) } else { setQIndex(i => i + 1) }
    setSelected(null)
  }

  function nextFC(knew) {
    if (knew) onXP(5)
    setFlipped(false)
    setTimeout(() => setFcIndex(i => (i + 1) % vocab.length), 100)
  }

  const pill = (m) => ({
    padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 700,
    cursor: 'pointer', border: mode === m.id ? 'none' : '2px solid #FFD6E7',
    background: mode === m.id ? '#FF6B9D' : 'white',
    color: mode === m.id ? 'white' : '#FF6B9D',
    transition: 'all 0.15s',
  })

  if (vocab.length === 0) return (
    <div style={{ textAlign: 'center', padding: '48px 20px', color: '#8B7396' }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>🧠</div>
      <div style={{ fontSize: 16, fontWeight: 700 }}>Cần có từ vựng trước</div>
      <div style={{ fontSize: 13, marginTop: 6 }}>Về trang chủ để chọn bài học!</div>
    </div>
  )

  return (
    <div>
      {/* Mode pills */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {MODES.map(m => (
          <div key={m.id} onClick={() => setMode(m.id)} style={pill(m)}>{m.label}</div>
        ))}
      </div>

      {/* Flashcard mode */}
      {mode === 'flashcard' && <FlashcardMode vocab={vocab} fcIndex={fcIndex} flipped={flipped} setFlipped={setFlipped} nextFC={nextFC} />}

      {/* MC Quiz modes */}
      {(mode === 'hanzi-vi' || mode === 'vi-hanzi') && !done && vocab.length >= 2 && (
        <MCQuiz
          vocab={vocab} qIndex={qIndex} mode={mode} options={options}
          selected={selected} score={score} total={total}
          onSelect={selectAnswer} onNext={nextQ}
        />
      )}

      {/* Sentence mode */}
      {mode === 'sentence' && !done && (
        <SentenceQuiz
          vocab={vocab} qIndex={qIndex} score={score} total={total}
          selected={selected} setSelected={setSelected}
          onCorrect={() => { setScore(s => s + 1); onXP(10) }}
          onTotal={() => setTotal(t => t + 1)}
          onNext={nextQ}
        />
      )}

      {/* Done */}
      {done && mode !== 'flashcard' && (
        <QuizDone score={score} total={total} onRestart={reset} onFlashcard={() => setMode('flashcard')} />
      )}
    </div>
  )
}

function ProgressBar({ current, total }) {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
      <div style={{ flex: 1, background: '#F0D6E8', borderRadius: 20, height: 10, overflow: 'hidden' }}>
        <div style={{ height: '100%', background: 'linear-gradient(90deg, #FF6B9D, #A78BFA)', borderRadius: 20, width: `${pct}%`, transition: 'width 0.4s' }} />
      </div>
      <div style={{ fontSize: 12, fontWeight: 700, color: '#8B7396', minWidth: 40, textAlign: 'right' }}>
        {current + 1}/{total}
      </div>
    </div>
  )
}

function MCQuiz({ vocab, qIndex, mode, options, selected, score, total, onSelect, onNext }) {
  const v = vocab[qIndex]
  const isCorrect = (opt) => opt.word === v.word
  const getStyle = (opt) => {
    if (selected === null) return {
      background: 'white', border: '2px solid #F0D6E8', color: '#2D1B33'
    }
    if (opt.word === v.word) return { background: '#D1FAE5', border: '2px solid #22C55E', color: '#065F46' }
    if (opt.word === selected) return { background: '#FEE2E2', border: '2px solid #FF6B6B', color: '#991B1B' }
    return { background: 'white', border: '2px solid #F0D6E8', color: '#2D1B33', opacity: 0.5 }
  }

  return (
    <div>
      <ProgressBar current={qIndex} total={vocab.length} />

      <div style={{
        background: 'linear-gradient(135deg, #FFE4F0, #FFF0D6)', borderRadius: 20,
        padding: '28px 20px', textAlign: 'center', marginBottom: 16
      }}>
        {mode === 'hanzi-vi' ? (
          <>
            <div style={{ fontFamily: 'Noto Sans SC, sans-serif', fontSize: 56, fontWeight: 700, lineHeight: 1 }}>{v.word}</div>
            <div style={{ fontSize: 14, color: '#FF6B9D', fontWeight: 700, marginTop: 6 }}>{v.pinyin}</div>
            <div style={{ fontSize: 12, color: '#8B7396', marginTop: 4 }}>Chọn nghĩa đúng bằng tiếng Việt</div>
          </>
        ) : (
          <>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#2D1B33' }}>{v.meaning_vi}</div>
            <div style={{ fontSize: 12, color: '#8B7396', marginTop: 6 }}>Chọn chữ Hán đúng</div>
          </>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
        {options.map((opt, i) => (
          <div
            key={i}
            onClick={() => onSelect(opt)}
            style={{
              ...getStyle(opt),
              borderRadius: 12, padding: '14px 10px', textAlign: 'center',
              fontFamily: 'Nunito, sans-serif', fontSize: 13, fontWeight: 700,
              cursor: selected ? 'default' : 'pointer', transition: 'all 0.15s',
            }}
          >
            {mode === 'hanzi-vi'
              ? opt.meaning_vi
              : <span style={{ fontFamily: 'Noto Sans SC, sans-serif' }}>{opt.word}</span>
            }
          </div>
        ))}
      </div>

      {selected !== null && (
        <div style={{ animation: 'slideIn 0.3s ease' }}>
          <div style={{
            borderRadius: 12, padding: '12px 16px', fontSize: 14, fontWeight: 700,
            display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10,
            background: selected === v.word ? '#D1FAE5' : '#FEE2E2',
            color: selected === v.word ? '#065F46' : '#991B1B'
          }}>
            {selected === v.word ? '🎉 Chính xác!' : `❌ Sai! Đáp án: ${mode === 'hanzi-vi' ? v.meaning_vi : v.word}`}
          </div>
          <button onClick={onNext} style={{
            background: '#FF6B9D', color: 'white', border: 'none', borderRadius: 12,
            padding: '12px 20px', fontFamily: 'Nunito, sans-serif', fontWeight: 800,
            fontSize: 14, cursor: 'pointer', width: '100%', boxShadow: '0 4px 12px rgba(255,107,157,0.35)'
          }}>
            Tiếp theo →
          </button>
        </div>
      )}
    </div>
  )
}

function SentenceQuiz({ vocab, qIndex, score, total, selected, setSelected, onCorrect, onTotal, onNext }) {
  const v = vocab[qIndex]
  const others = vocab.filter((_, i) => i !== qIndex).slice(0, 3)
  const [opts] = useState([...others.map(o => o.word), v.word].sort(() => Math.random() - 0.5))

  const getStyle = (opt) => {
    if (selected === null) return { background: 'white', border: '2px solid #F0D6E8' }
    if (opt === v.word) return { background: '#D1FAE5', border: '2px solid #22C55E' }
    if (opt === selected) return { background: '#FEE2E2', border: '2px solid #FF6B6B', opacity: 0.7 }
    return { background: 'white', border: '2px solid #F0D6E8', opacity: 0.5 }
  }

  function pick(opt) {
    if (selected) return
    setSelected(opt)
    if (opt === v.word) onCorrect()
    onTotal()
  }

  const sentence = v.example.replace(v.word, '___')

  return (
    <div>
      <ProgressBar current={qIndex} total={vocab.length} />
      <div style={{ fontSize: 13, fontWeight: 800, color: '#8B7396', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 8 }}>
        Điền từ đúng vào chỗ trống
      </div>
      <div style={{
        fontFamily: 'Noto Sans SC, sans-serif', fontSize: 19, fontWeight: 600,
        color: '#2D1B33', textAlign: 'center', lineHeight: 1.7,
        padding: 18, background: 'white', borderRadius: 14, border: '1.5px solid #F0D6E8',
        marginBottom: 6
      }}>
        {sentence}
      </div>
      <div style={{ fontSize: 12, color: '#8B7396', marginBottom: 12, textAlign: 'center' }}>
        Nghĩa: "{v.meaning_vi}"
      </div>
      {opts.map((opt, i) => (
        <button key={i} onClick={() => pick(opt)} style={{
          ...getStyle(opt),
          borderRadius: 12, padding: '12px 14px',
          fontFamily: 'Noto Sans SC, sans-serif', fontSize: 14, fontWeight: 600,
          color: '#2D1B33', cursor: selected ? 'default' : 'pointer',
          marginBottom: 8, width: '100%', textAlign: 'left', transition: 'all 0.15s'
        }}>
          {opt}
        </button>
      ))}
      {selected && (
        <div style={{ animation: 'slideIn 0.3s ease', marginTop: 4 }}>
          <div style={{
            borderRadius: 12, padding: '10px 14px', fontSize: 13, fontWeight: 700,
            background: selected === v.word ? '#D1FAE5' : '#FEE2E2',
            color: selected === v.word ? '#065F46' : '#991B1B', marginBottom: 10
          }}>
            {selected === v.word ? '🎉 Chính xác!' : `❌ Đáp án đúng: ${v.word}`}
          </div>
          <button onClick={onNext} style={{
            background: '#FF6B9D', color: 'white', border: 'none', borderRadius: 12,
            padding: '12px 20px', fontFamily: 'Nunito, sans-serif', fontWeight: 800,
            fontSize: 14, cursor: 'pointer', width: '100%', boxShadow: '0 4px 12px rgba(255,107,157,0.35)'
          }}>Tiếp theo →</button>
        </div>
      )}
    </div>
  )
}

function FlashcardMode({ vocab, fcIndex, flipped, setFlipped, nextFC }) {
  const v = vocab[fcIndex]
  const total = vocab.length

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <div style={{ flex: 1, background: '#F0D6E8', borderRadius: 20, height: 10, overflow: 'hidden' }}>
          <div style={{ height: '100%', background: 'linear-gradient(90deg, #FF6B9D, #A78BFA)', borderRadius: 20, width: `${Math.round((fcIndex / total) * 100)}%`, transition: 'width 0.4s' }} />
        </div>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#8B7396' }}>{fcIndex + 1}/{total}</div>
      </div>

      <div style={{ fontSize: 11, color: '#8B7396', textAlign: 'center', marginBottom: 8, fontWeight: 700 }}>
        👆 Nhấn thẻ để xem nghĩa
      </div>

      <div
        className="flashcard-wrap"
        style={{ height: 220, cursor: 'pointer', marginBottom: 16 }}
        onClick={() => setFlipped(!flipped)}
      >
        <div className={`flashcard-inner${flipped ? ' flipped' : ''}`} style={{ width: '100%', height: '100%' }}>
          {/* Front */}
          <div className="flashcard-face" style={{
            background: 'linear-gradient(135deg, #FFE4F0, #FFF0D6)',
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', padding: 24, border: '2px solid #F0D6E8'
          }}>
            <div style={{ fontFamily: 'Noto Sans SC, sans-serif', fontSize: 64, fontWeight: 700, lineHeight: 1, marginBottom: 10 }}>{v.word}</div>
            <div style={{ fontSize: 16, color: '#FF6B9D', fontWeight: 700 }}>{v.pinyin}</div>
          </div>
          {/* Back */}
          <div className="flashcard-face flashcard-back-face" style={{
            background: 'linear-gradient(135deg, #E0F2FE, #F0FDF4)',
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', padding: 24, border: '2px solid #DBEAFE'
          }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#2D1B33', marginBottom: 8 }}>{v.meaning_vi}</div>
            <div style={{ fontSize: 12, color: '#8B7396', textAlign: 'center' }}>{v.example}</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <button onClick={() => nextFC(false)} style={{
          flex: 1, background: '#FF6B6B', color: 'white', border: 'none',
          borderRadius: 12, padding: '12px 10px', fontFamily: 'Nunito, sans-serif',
          fontWeight: 800, fontSize: 14, cursor: 'pointer', boxShadow: '0 4px 12px rgba(255,107,107,0.3)'
        }}>😕 Chưa nhớ</button>
        <button onClick={() => nextFC(true)} style={{
          flex: 1, background: '#22C55E', color: 'white', border: 'none',
          borderRadius: 12, padding: '12px 10px', fontFamily: 'Nunito, sans-serif',
          fontWeight: 800, fontSize: 14, cursor: 'pointer', boxShadow: '0 4px 12px rgba(34,197,94,0.3)'
        }}>✅ Đã nhớ!</button>
      </div>
    </div>
  )
}

function QuizDone({ score, total, onRestart, onFlashcard }) {
  const pct = total > 0 ? Math.round((score / total) * 100) : 0
  const stars = pct >= 80 ? '⭐⭐⭐' : pct >= 60 ? '⭐⭐' : '⭐'

  return (
    <div style={{ animation: 'bounceIn 0.4s ease' }}>
      <div style={{
        textAlign: 'center', padding: 28,
        background: 'linear-gradient(135deg, #FFF0F6, #F5F3FF)',
        borderRadius: 20, marginBottom: 16
      }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: '#FF6B9D', lineHeight: 1 }}>{pct}%</div>
        <div style={{ fontSize: 14, color: '#8B7396', fontWeight: 600, marginTop: 4 }}>{score}/{total} câu đúng</div>
        <div style={{ fontSize: 28, marginTop: 8 }}>{stars}</div>
        <div style={{ marginTop: 8, fontSize: 13, color: '#8B7396' }}>
          {pct >= 80 ? 'Xuất sắc! 🎊' : pct >= 60 ? 'Tốt lắm! Cố lên nhé 💪' : 'Cần luyện thêm! 📚'}
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
        <div style={{ background: 'white', border: '1.5px solid #F0D6E8', borderRadius: 12, padding: 14, textAlign: 'center' }}>
          <div style={{ fontSize: 28, fontWeight: 900, color: '#22C55E' }}>{score}</div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#8B7396', marginTop: 2 }}>Câu đúng</div>
        </div>
        <div style={{ background: 'white', border: '1.5px solid #F0D6E8', borderRadius: 12, padding: 14, textAlign: 'center' }}>
          <div style={{ fontSize: 28, fontWeight: 900, color: '#FF6B6B' }}>{total - score}</div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#8B7396', marginTop: 2 }}>Câu sai</div>
        </div>
      </div>
      <button onClick={onRestart} style={{
        background: '#FF6B9D', color: 'white', border: 'none', borderRadius: 12,
        padding: '13px 20px', fontFamily: 'Nunito, sans-serif', fontWeight: 800,
        fontSize: 14, cursor: 'pointer', width: '100%', boxShadow: '0 4px 12px rgba(255,107,157,0.35)', marginBottom: 8
      }}>🔄 Làm lại</button>
      <button onClick={onFlashcard} style={{
        background: 'white', color: '#FF6B9D', border: '2px solid #FF6B9D',
        borderRadius: 12, padding: '12px 20px', fontFamily: 'Nunito, sans-serif',
        fontWeight: 800, fontSize: 14, cursor: 'pointer', width: '100%'
      }}>📇 Ôn flashcard</button>
    </div>
  )
}
