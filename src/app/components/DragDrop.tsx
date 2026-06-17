'use client'

import { useEffect, useState } from 'react'
import confetti from 'canvas-confetti'

type Question = {
  answer: string
  parts: string[]
}

export default function DragDropGame() {
  const [q, setQ] = useState<Question | null>(null)
  const [placed, setPlaced] = useState<string[]>([])
  const [used, setUsed] = useState<number[]>([])
  const [result, setResult] = useState<'correct' | 'wrong' | null>(null)

  const [score, setScore] = useState(0)
  const [count, setCount] = useState(1)
  const [time, setTime] = useState(15)
  
  // NEW: State to track the auto-advance countdown
  const [autoNextTime, setAutoNextTime] = useState(5)
  
  const [showModal, setShowModal] = useState(false)

  const load = async () => {
    try {
      const res = await fetch('http://127.0.0.1:5000/api/dragword')
      if (!res.ok) throw new Error('Failed to load question')

      const data = await res.json()
      if (!data.answer || !data.parts) throw new Error('Invalid data')

      setQ(data)
      setPlaced([])
      setUsed([])
      setResult(null)
      setTime(15)
      setAutoNextTime(5) // Reset auto-advance timer for new question
    } catch (err) {
      console.error(err)
      alert('சொல் ஏற்ற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.')
    }
  }

  useEffect(() => {
    load()
  }, [])

  // 15-Second Question Timer logic
  useEffect(() => {
    if (!q || result) return

    const timer = setInterval(() => {
      setTime(t => {
        if (t <= 1) {
          clearInterval(timer)
          setResult('wrong')
          
          // Play wrong sound when time runs out
          const audio = new Audio('/No Sound.mp3')
          audio.play().catch(e => console.log('Audio error:', e))
          return 0
        }
        return t - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [q, result])

  // UPDATED: Live Countdown for Auto-advance after a wrong answer
  useEffect(() => {
    if (result === 'wrong') {
      setAutoNextTime(5) // Start countdown from 5 (change to 8 if you prefer)
      
      const autoAdvanceTimer = setInterval(() => {
        setAutoNextTime(prev => {
          if (prev <= 1) {
            clearInterval(autoAdvanceTimer)
            if (count < 3) {
              next()
            } else {
              setShowModal(true)
            }
            return 0
          }
          return prev - 1
        })
      }, 1000) // Ticks every 1 second
      
      // If the user manually clicks 'Retry', it clears the interval
      return () => clearInterval(autoAdvanceTimer)
    }
  }, [result, count])

  /* ---------------- PLACE LETTER ---------------- */
  const place = (part: string, i: number) => {
    if (result) return
    setPlaced(p => [...p, part])
    setUsed(u => [...u, i])
  }

  /* ---------------- REMOVE LETTER ---------------- */
  const remove = (i: number) => {
    if (result === 'correct') return
    const p = [...placed]
    const u = [...used]
    p.splice(i, 1)
    u.splice(i, 1)
    setPlaced(p)
    setUsed(u)
  }

  /* ---------------- CHECK ANSWER (AUDIO & AUTO-ADVANCE LOGIC) ---------------- */
  const check = () => {
    if (!q) return
    if (placed.join('') === q.answer) {
      
      // Add 1 point per correct answer so max score is 3.
      setScore(s => s + 1) 
      setResult('correct')
      
      // 1. Load correct sound
      const audio = new Audio('/Yes Sound.mp3')
      
      // 2. Play sound, AND trigger confetti exactly when sound starts!
      audio.play().then(() => {
        confetti({
          particleCount: 200,
          spread: 120,
          origin: { y: 0.6 },
        })
      }).catch(e => console.log('Audio error:', e))

      // 3. Wait for the audio to completely finish, THEN move on!
      audio.onended = () => {
        if (count < 3) {
          next()
        } else {
          setShowModal(true)
        }
      }

    } else {
      setResult('wrong')
      
      // Play wrong sound
      const audio = new Audio('/No Sound.mp3')
      audio.play().catch(e => console.log('Audio error:', e))
    }
  }

  /* ---------------- NEXT QUESTION ---------------- */
  const next = () => {
    if (count === 3) return
    setCount(c => c + 1)
    load()
  }

  /* ---------------- RETRY ---------------- */
  const retry = () => {
    setPlaced([])
    setUsed([])
    setResult(null)
    setTime(15)
  }

  /* ---------------- PLAY AGAIN ---------------- */
  const playAgain = () => {
    setCount(1)
    setScore(0)
    setShowModal(false)
    load()
  }

  // Save Score Logic
  useEffect(() => {
    if (count === 3 && result) {
      const storedUser = localStorage.getItem("user")

      if (!storedUser) {
        console.log("User not found in localStorage")
        return
      }

      const user = JSON.parse(storedUser)

      fetch("http://127.0.0.1:5000/api/save_score", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username: user.username,
          game: "DragDrop",
          score: score
        })
      })
      .then(res => res.json())
      .then(data => console.log("Score saved:", data))
      .catch(err => console.error("Save error:", err))
    }
  }, [count, result, score])

  if (!q) {
    return (
      <div className="min-h-screen bg-sky-200 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-xl text-center font-bold text-2xl animate-pulse text-blue-600">
          Loading game...
        </div>
      </div>
    )
  }

  return (
    <div 
      className="relative min-h-screen overflow-hidden px-4 pt-40 pb-5 bg-sky-200"
      style={{
        backgroundImage: "url('/bg.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'bottom'
      }}
    >
      
     {/* --- FLOATING LEVEL (TOP LEFT) --- */}
      <div className="absolute top-4 left-4 z-50">
        <span className="bg-blue-100 px-4 py-2 rounded-full shadow-md font-extrabold text-blue-800 text-sm sm:text-base border-2 border-blue-200 block">
          ⭐ கேள்வி {count}/3
        </span>
      </div>

      {/* --- FLOATING SCORE (TOP RIGHT) --- */}
      <div className="absolute top-4 right-4 z-40">
        <span className="bg-yellow-100 text-yellow-700 px-4 py-2 rounded-full shadow-md font-extrabold text-sm sm:text-base border-2 border-yellow-200 block">
          🏆 மதிப்பெண்: {score}
        </span>
      </div>

      {/* Clouds */}
      <div className="absolute top-16 left-10 w-40 h-16 bg-white rounded-full opacity-80 blur-sm z-0"></div>
      <div className="absolute top-24 left-24 w-32 h-16 bg-white rounded-full opacity-80 blur-sm z-0"></div>
      
      {/* --- EXTERNAL RESULTS (POPPED OUT L/R ANIMALS AND CLOUDS) --- */}
      <div className="fixed inset-0 pointer-events-none z-10 flex items-center justify-center pt-40">
          <div className="relative w-full h-[60vh] max-w-7xl">
            {/* CORRECT RESULT DISPLAY */}
            <div className={`absolute inset-0 transition-all duration-500 flex items-center justify-between ${result === 'correct' ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`}>
                {/* Left Monkey + Cloud */}
                <div className="absolute left-10 md:left-20 top-1/2 -translate-y-1/2 text-center flex flex-col items-center">
                    <div className="relative mb-2">
                        <div className="w-16 h-16 bg-white rounded-full absolute -bottom-6 -right-6 blur-sm opacity-50 z-[-1]"></div>
                        <div className="bg-white text-purple-800 font-bold px-6 py-3 rounded-2xl shadow-lg border-2 border-purple-100 whitespace-nowrap text-xl">
                            சரியான பதில்!
                        </div>
                    </div>
                    <img src="/tiger.png" alt="Correct Left" className="w-48 md:w-56" />
                </div>
                {/* Right Monkey + Cloud */}
                <div className="absolute right-10 md:right-20 top-1/2 -translate-y-1/2 text-center flex flex-col items-center">
                    <div className="relative mb-2">
                        <div className="w-16 h-16 bg-white rounded-full absolute -bottom-6 -left-6 blur-sm opacity-50 z-[-1]"></div>
                        <div className="bg-white text-purple-800 font-bold px-6 py-3 rounded-2xl shadow-lg border-2 border-purple-100 whitespace-nowrap text-xl">
                            சரியான பதில்!
                        </div>
                    </div>
                    <img src="/tiger.png" alt="Correct Right" className="w-48 md:w-56 transform -scale-x-100" />
                </div>
            </div>

            {/* WRONG RESULT DISPLAY */}
            <div className={`absolute inset-0 transition-all duration-500 flex items-center justify-between ${result === 'wrong' ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`}>
                {/* Left Lion + Cloud */}
                <div className="absolute left-10 md:left-20 top-1/2 -translate-y-1/2 text-center flex flex-col items-center">
                    <div className="relative mb-2">
                        <div className="w-16 h-16 bg-white rounded-full absolute -bottom-6 -right-6 blur-sm opacity-50 z-[-1]"></div>
                        <div className="bg-white text-red-600 font-bold px-6 py-3 rounded-2xl shadow-lg border-2 border-red-100 whitespace-nowrap text-xl">
                            தவறு
                        </div>
                    </div>
                    <img src="/elephant-1.png" alt="Wrong Left" className="w-48 md:w-56" />
                </div>
                {/* Right Lion + Cloud */}
                <div className="absolute right-10 md:right-20 top-1/2 -translate-y-1/2 text-center flex flex-col items-center">
                    <div className="relative mb-2">
                        <div className="w-16 h-16 bg-white rounded-full absolute -bottom-6 -left-6 blur-sm opacity-50 z-[-1]"></div>
                        <div className="bg-white text-red-600 font-bold px-6 py-3 rounded-2xl shadow-lg border-2 border-red-100 whitespace-nowrap text-xl">
                            தவறு
                        </div>
                    </div>
                    <img src="/elephant-1.png" alt="Wrong Right" className="w-48 md:w-56 transform -scale-x-100" />
                </div>
            </div>
          </div>
      </div>
      
      {/* --- MAIN GAME CARD WRAPPER --- */}
      <div className="flex justify-center z-20 relative pt-8">
        <div className="max-w-xl w-full text-black">
          
          {/* WHITE CARD CONTENT - Stable fixed size areas */}
          <div className="bg-white/95 backdrop-blur-sm p-8 rounded-[2.5rem] border-b-8 border-r-8 border-blue-200 shadow-2xl space-y-6 relative z-10">

            {/* VISUAL TIMER */}
            <div className="relative pt-2">
               <div className="flex justify-between text-sm font-bold text-gray-500 mb-1">
                  <span>Time Left</span>
                  <span className={time <= 5 ? 'text-red-500 animate-bounce' : ''}>⏳ {time}s</span>
               </div>
               <div className="w-full bg-gray-200 h-6 rounded-full overflow-hidden border-2 border-gray-100 shadow-inner">
                  <div 
                    className={`h-full transition-all duration-1000 rounded-full ${time > 7 ? 'bg-green-400' : time > 3 ? 'bg-yellow-400' : 'bg-red-500'}`}
                    style={{ width: `${(time / 15) * 100}%` }}
                  ></div>
               </div>
            </div>

            {/* QUESTION TEXT */}
            <div className="bg-purple-100 text-purple-800 border-4 border-purple-200 rounded-2xl py-4 text-center text-2xl font-black shadow-sm">
              🧩 எழுத்துகளை இணைக்கவும்!
            </div>

            {/* ANSWER BOXES (The Drop Zone) - Fixed Height to prevent resizing */}
            <div className="flex justify-center gap-3 min-h-[5rem]">
              {q.parts.map((_, i) => (
                <button
                  key={i}
                  onClick={() => placed[i] && remove(i)}
                  className="w-16 h-16 sm:w-20 sm:h-20 border-4 border-dashed border-gray-300 rounded-2xl text-3xl font-black flex items-center justify-center text-blue-600 bg-gray-50 hover:bg-red-50 transition transform hover:scale-105 shadow-inner"
                >
                  {placed[i] || '?'}
                </button>
              ))}
            </div>

            {/* DRAGGABLE OPTIONS (The Letters) - Fixed Height to prevent resizing */}
            <div className="flex justify-center gap-3 flex-wrap min-h-[5rem]">
              {q.parts.map((p, i) => (
                <button
                  key={i}
                  disabled={used.includes(i)}
                  onClick={() => place(p, i)}
                  className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-b from-orange-400 to-orange-500 rounded-2xl border-b-4 border-orange-600 text-white text-3xl font-black disabled:opacity-30 disabled:transform-none disabled:border-b-0 hover:-translate-y-1 hover:border-b-8 transition-all active:translate-y-2 active:border-b-0 shadow-lg"
                >
                  {p}
                </button>
              ))}
            </div>

            {/* FIXED HEIGHT BUTTON CONTAINER TO PREVENT CARD RESIZING */}
            <div className="h-16 mt-4 flex items-center justify-center w-full relative">
              
              {/* CHECK BUTTON (Only shows if fully placed & no result yet) */}
              {placed.length === q.parts.length && !result && (
                <button
                  onClick={check}
                  className="w-full h-full bg-gradient-to-r from-green-400 to-green-600 border-b-4 border-green-700 text-white rounded-2xl text-2xl font-black hover:-translate-y-1 hover:shadow-xl transition-all active:translate-y-2 active:border-b-0"
                >
                  சரிபார்க்க
                </button>
              )}

              {/* RETRY BUTTON (Only shows if wrong, now Centered) */}
              {result === 'wrong' && (
                <div className="absolute inset-0 flex flex-col justify-center gap-2">
                  <button
                    onClick={retry}
                    className="w-full h-full bg-gradient-to-r from-yellow-400 to-yellow-500 border-b-4 border-yellow-600 text-yellow-900 rounded-2xl text-2xl font-black hover:-translate-y-1 hover:shadow-xl transition-all active:translate-y-2 active:border-b-0"
                  >
                    🔁 மீண்டும் முயற்சிசெய்
                  </button>
                  {/* UPDATED: Dynamic countdown text */}
                  <p className="text-xs text-gray-500 text-center font-bold">
                    விளையாட்டு {autoNextTime} வினாடிகளில் தொடரும்...
                  </p>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* --- SEPARATE GAME OVER MODAL CARD --- */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl text-center max-w-sm w-full relative">
            
            {/* Close / Cancel Button */}
            <button 
              onClick={() => setShowModal(false)} 
              className="absolute top-5 right-6 text-gray-400 hover:text-red-500 text-2xl font-bold transition-colors"
            >
              ✕
            </button>

            <div className="text-6xl mb-4">🏆</div>
            <h2 className="text-3xl font-black text-purple-700 mb-2">Game Over!</h2>
            <p className="text-2xl font-bold mb-8 text-gray-700">
              இறுதி மதிப்பெண்: <br/>
              <span className="text-blue-600 text-4xl block mt-2">{score} / 3</span>
            </p>
            
            {/* Play Again Button */}
            <button 
              onClick={playAgain} 
              className="w-full bg-gradient-to-r from-blue-500 to-blue-600 border-b-4 border-blue-800 text-white py-4 rounded-2xl text-2xl font-black hover:-translate-y-1 hover:shadow-xl transition-all active:translate-y-2 active:border-b-0"
            >
              🔄 Play Again
            </button>
          </div>
        </div>
      )}

    </div>
  )
}