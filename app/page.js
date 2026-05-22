'use client'
import { useState, useEffect, useCallback } from 'react'
import Header from '../components/Header'
import BottomNav from '../components/BottomNav'
import Toast from '../components/Toast'
import HomeScreen from '../components/HomeScreen'
import VocabScreen from '../components/VocabScreen'
import QuizScreen from '../components/QuizScreen'
import WriteScreen from '../components/WriteScreen'
import VoiceScreen from '../components/VoiceScreen'
import { SAMPLE_LESSONS } from '../lib/data'

export default function Page() {
  const [screen, setScreen] = useState('home')
  const [vocab, setVocab] = useState([])
  const [xp, setXp] = useState(0)
  const [streak, setStreak] = useState(1)
  const [toast, setToast] = useState({ msg: '', visible: false })
  const toastTimer = { current: null }

  // Load default lesson on start
  useEffect(() => {
    setVocab(SAMPLE_LESSONS[0].vocab)
  }, [])

  const showToast = useCallback((msg) => {
    setToast({ msg, visible: true })
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(t => ({ ...t, visible: false })), 2500)
  }, [])

  const addXP = useCallback((amount) => {
    setXp(prev => {
      const next = prev + amount
      if (Math.floor(prev / 100) < Math.floor(next / 100)) {
        setStreak(s => s + 1)
        setTimeout(() => showToast('🔥 Lên cấp! Chuỗi học tăng!'), 200)
      }
      return next
    })
  }, [showToast])

  const handleVocabLoaded = useCallback((newVocab) => {
    setVocab(newVocab)
    addXP(20)
  }, [addXP])

  const screens = {
    home: <HomeScreen onVocabLoaded={handleVocabLoaded} onShowToast={showToast} />,
    vocab: <VocabScreen vocab={vocab} />,
    quiz: <QuizScreen vocab={vocab} onXP={addXP} onShowToast={showToast} />,
    write: <WriteScreen vocab={vocab} onXP={addXP} onShowToast={showToast} />,
    voice: <VoiceScreen vocab={vocab} onXP={addXP} onShowToast={showToast} />,
  }

  return (
    <>
      <Toast message={toast.msg} visible={toast.visible} />

      <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FFF8FC' }}>
        <Header xp={xp} streak={streak} />

        <div style={{ padding: '16px 16px 90px' }}>
          {screens[screen]}
        </div>

        <BottomNav active={screen} onChange={setScreen} />
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100%{transform:scale(1)}50%{transform:scale(1.08)} }
        @keyframes slideIn { from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none} }
        @keyframes bounceIn { 0%{transform:scale(0.8);opacity:0}60%{transform:scale(1.05)}100%{transform:scale(1);opacity:1} }
      `}</style>
    </>
  )
}
