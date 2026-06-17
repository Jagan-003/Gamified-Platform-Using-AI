'use client'

import { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

type Question = {
  roman: string
  options: string[]
  answer: string
}

// 🌧️ Pre-calculated raindrop positions to prevent Next.js errors while looking completely random!
const rainDrops = Array.from({ length: 30 }).map((_, i) => ({
  left: `${(i * 3.33) + (i % 3 === 0 ? 2 : -1)}%`,
  duration: `${0.4 + (i % 3) * 0.1}s`,
  delay: `${(i % 4) * 0.15}s`
}));

export default function PickWordGame() {

  const TOTAL_QUESTIONS = 3

  const [question, setQuestion] = useState<Question | null>(null)
  const [current, setCurrent] = useState(1)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0) // 🔥 Track player streak
  const [result, setResult] = useState<'correct' | 'wrong' | null>(null)
  const [finished, setFinished] = useState(false)

  const [bgMode, setBgMode] = useState<'sky' | 'smoke'>('sky')
  const [fallIndex, setFallIndex] = useState<number | null>(null)
  const [sunUp, setSunUp] = useState(false)
  const [timer, setTimer] = useState(20)

  /* ---------------- AUDIO REFS ---------------- */
  const thunderRef = useRef<HTMLAudioElement | null>(null)
  const popRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    if (typeof Audio !== "undefined") {
      if (!thunderRef.current) {
        thunderRef.current = new Audio('/thunder.mp3')
        thunderRef.current.volume = 0.4 
      }
      if (!popRef.current) {
        popRef.current = new Audio('/pop.mp3')
        popRef.current.volume = 0.8
      }
    }
  }, [])

  /* ---------------- SOUND CONTROLS ---------------- */
  const playPop = () => {
    if (popRef.current) {
      popRef.current.currentTime = 0
      popRef.current.play().catch(e => console.log("Pop blocked:", e))
    }
  }

  const playThunder = () => {
    if (thunderRef.current) {
      thunderRef.current.currentTime = 0
      thunderRef.current.play().catch(e => console.log("Thunder blocked:", e))
    }
  }

  const stopThunder = () => {
    if (thunderRef.current) {
      thunderRef.current.pause()
      thunderRef.current.currentTime = 0
    }
  }

  /* ---------------- LOAD QUESTION ---------------- */
  const loadQuestion = async () => {
    const res = await fetch('http://127.0.0.1:5000/api/pickword')
    const data = await res.json()

    setQuestion(data)
    setResult(null)
    setBgMode('sky')
    setFallIndex(null)
    setSunUp(false)
    setTimer(20)

    stopThunder() 
  }

  useEffect(() => {
    loadQuestion()
  }, [])

  /* ---------------- TIMER ---------------- */
  useEffect(() => {
    if (result || finished) return

    if (timer === 0) {
      handleWrongAuto()
      return
    }

    const t = setTimeout(() => {
      setTimer(t => t - 1)
    }, 1000)

    return () => clearTimeout(t)
  }, [timer, result, finished])

  /* ---------------- CHOOSE ---------------- */
  const choose = (opt: string, i: number) => {
    if (!question || result) return

    playPop()

    if (opt === question.answer) {
      setResult('correct')
      setScore(s => s + 1)
      setStreak(s => s + 1) // 🔥 Increase Streak
      setBgMode('sky') 
      setSunUp(false) 
      setFallIndex(i) 
      setTimeout(nextQuestion, 2200)
    } else {
      setResult('wrong')
      setStreak(0) // ❌ Reset Streak
      setBgMode('smoke')
      setSunUp(true) 
      const correctIndex = question.options.findIndex(o => o === question.answer)
      setFallIndex(correctIndex) 
      playThunder()
      setTimeout(nextQuestion, 2200)
    }
  }

  const handleWrongAuto = () => {
    if (!question) return

    setResult('wrong')
    setStreak(0) // ❌ Reset Streak
    setBgMode('smoke')
    setSunUp(true)
    const correctIndex = question.options.findIndex(o => o === question.answer)
    setFallIndex(correctIndex)
    playThunder()
    setTimeout(nextQuestion, 2200)
  }

  const nextQuestion = () => {
    if (current === TOTAL_QUESTIONS) {
      // 🚀 Apply 10x multiplier if they got all of them correct
      setScore(prevScore => prevScore === TOTAL_QUESTIONS ? prevScore * 10 : prevScore)
      setFinished(true)
    } else {
      setCurrent(c => c + 1)
      loadQuestion()
    }
  }

  const restartGame = () => {
    setCurrent(1)
    setScore(0)
    setStreak(0)
    setFinished(false)
    loadQuestion()
  }

  if (!question) return null

  const decorativeClouds = [1, 2, 3, 4, 5]

  return (
    <div className={`game-bg ${bgMode} relative overflow-hidden`}>

      {/* 🔥 TOP RIGHT STREAK DISPLAY 🔥 */}
      <AnimatePresence>
        {streak > 1 && (
          <motion.div
            initial={{ opacity: 0, x: 50, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 50, scale: 0.8 }}
            className="absolute top-14 right-12 z-300 bg-white/80 backdrop-blur-md px-7 py-2 rounded-full shadow-lg border-[2px] border-orange-400 flex items-center gap-3"
          >
            <span className="text-l animate-bounce">🔥</span>
            <span className="text-orange-400 font-black tracking-wider text-l uppercase">
              Streak: {streak}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BACKGROUND FLOATING CLOUDS */}
      {decorativeClouds.map((_, i) => (
        <motion.div
          key={`bg-cloud-${i}`}
          className="bg-cloud"
          initial={{ x: '-20vw' }}
          animate={{ x: '120vw' }}
          transition={{
            duration: 15 + i * 5,
            repeat: Infinity,
            ease: 'linear',
            delay: i * 2
          }}
          style={{
            top: `${15 + i * 12}%`,
            scale: 0.6 + Math.random() * 0.4,
            opacity: 0.7
          }}
        />
      ))}

 
      {bgMode === 'smoke' && <div className="thunder"></div>}

      {/* 🌧️ INDIVIDUAL RAIN DROPLETS */}
      {bgMode === 'smoke' && (
        <div className="rain-container">
          {rainDrops.map((drop, i) => (
            <div 
              key={`drop-${i}`} 
              className="drop" 
              style={{
                left: drop.left,
                animationDuration: drop.duration,
                animationDelay: drop.delay
              }}
            />
          ))}
        </div>
      )}

      {/* GLOWING SUN */}
      <motion.div
        animate={sunUp ? { y: -200, opacity: 0 } : { y: 0, opacity: 1 }}
        transition={{ duration: 1 }}
        className="sun-cartoon"
      >
        <div className="sun-face">
          <div className="sun-eyes">
            <div className="eye"><div className="pupil"></div></div>
            <div className="eye"><div className="pupil"></div></div>
          </div>
        </div>
        <div className="sun-text">
          {question.roman}
        </div>
      </motion.div>

      {/* TIMER */}
      <div className="timer">{timer}s</div>

      {/* CLOUD OPTIONS */}
      <div className="cloud-area">
        {question.options.map((opt, i) => {
          const randomX = Math.random() * 40 - 20

          return (
            <motion.div
              key={`${current}-${i}`}
              onClick={() => choose(opt, i)}
              initial={{ y: -50, opacity: 0 }}
              animate={
                fallIndex === i
                  ? { y: '50vh', opacity: 1 } 
                  : { x: [0, randomX, -randomX, 0], y: 0, opacity: 1 }
              }
              transition={
                fallIndex === i
                  ? { duration: 1.2, ease: "easeIn" } 
                  : { y: { duration: 0.5 }, x: { duration: 6, repeat: Infinity } } 
              }
              whileHover={{ scale: 1.15 }}
              className="cloud"
            >
              {opt}
            </motion.div>
          )
        })}
      </div>

      {/* EXACT GRASS IMAGE FLOOR */}
      <div className="grass-floor"></div>

      {/* SCORE DISPLAY */}
      <div className="score-btn flex items-center justify-center">
        <span>மதிப்பெண் : {score}</span>
      </div>

      {/* OVERLAY AND FINISH CARD */}
      <AnimatePresence>
        {finished && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay z-[100]"
          >
            <motion.div
              initial={{ scale: 0.5, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              className="finish-card flex flex-col items-center text-center"
            >
              <h2 className="text-3xl font-bold mb-4 text-[#7f5112]">Game Finished!</h2>
              
              <p className="text-xl font-semibold mb-2">Total Score : {score}</p>
              
              {/* Special Bonus Message if they hit the 3-streak */}
              {streak === TOTAL_QUESTIONS && (
                <p className="text-green-600 font-bold mb-4 text-lg bg-green-100 px-4 py-2 rounded-lg border border-green-300">
                  Perfect 3 Streak! 10x Bonus Applied! 
                </p>
              )}

              <button onClick={restartGame} className="restart-btn mt-4">
                Play Again 🔄
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  )
}