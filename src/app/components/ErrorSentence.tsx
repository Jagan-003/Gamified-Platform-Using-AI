'use client'

import { useEffect, useState } from 'react'

type Question = {
  sentence: string
  wrong_word: string
  correct_word: string
}

export default function ErrorSpotGame() {
  const [q, setQ] = useState<Question | null>(null)
  const [result, setResult] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [questionCount, setQuestionCount] = useState(1)
  const [timeLeft, setTimeLeft] = useState(20)
  const [gameOver, setGameOver] = useState(false)
  const [saved, setSaved] = useState(false) 
  
  // New state for the pop-up countdown
  const [nextCountdown, setNextCountdown] = useState<number | null>(null)

  const load = async () => {
    setQ(null); 
    setResult(null);
    setNextCountdown(null);
    try {
      const res = await fetch("http://127.0.0.1:5000/api/errorword")
      const data = await res.json()
      setQ(data)
      setTimeLeft(20)
    } catch (error) {
      console.error("Failed to load question:", error);
    }
  }

  useEffect(() => {
    load()
  }, [])

  // Main Game Timer
  useEffect(() => {
    if (gameOver || result || !q) return;

    if (timeLeft === 0) {
      setResult(`⏰ நேரம் முடிந்தது! சரியான சொல்: ${q?.correct_word}`)
      setNextCountdown(5) 
      return
    }

    const timer = setTimeout(() => {
      setTimeLeft(timeLeft - 1)
    }, 1000)

    return () => clearTimeout(timer)
  }, [timeLeft, gameOver, result, q])

  // Next Question Countdown Timer
  useEffect(() => {
    if (nextCountdown !== null && nextCountdown > 0) {
      const timer = setTimeout(() => setNextCountdown(nextCountdown - 1), 1000)
      return () => clearTimeout(timer)
    } else if (nextCountdown === 0) {
      handleNextQuestion()
    }
  }, [nextCountdown])

  const handleNextQuestion = () => {
    if (questionCount >= 3) {
      setGameOver(true)
    } else {
      setQuestionCount(questionCount + 1)
      load()
    }
  }

  const check = (word: string) => {
    if (result) return; 

    if (word === q?.wrong_word) {
      setResult(`✅ சரி! சரியான சொல்: ${q?.correct_word}`)
      setScore(score + 1)
    } else {
      setResult(`❌ தவறு — ${q?.wrong_word} ❗ சரியான சொல்: ${q?.correct_word}`)
    }
    
    // Trigger the pop-up and countdown
    setNextCountdown(3)
  }

  // Save Score Logic
  useEffect(() => {
    if (gameOver && !saved) {
      const storedUser = localStorage.getItem("user")

      if (!storedUser) {
        console.log("User not found in localStorage")
        setSaved(true) 
        return
      }

      const user = JSON.parse(storedUser)
      
      // Calculate final score with 10x multiplier if they get all 3 right
      const finalScore = score === 3 ? score * 10 : score;

      fetch("http://127.0.0.1:5000/api/save_score", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username: user.username,
          game: "ErrorSpot",
          score: finalScore
        })
      })
        .then(res => res.json())
        .then(data => {
          console.log("Score saved:", data)
          setSaved(true)
        })
        .catch(err => {
          console.error("Save error:", err);
          setSaved(true); 
        })
    }
  }, [gameOver, score, saved])


  // --- 1. Loading State ---
  if (!q && !gameOver) {
    return (
      <div className="min-h-screen flex items-start justify-center pt-32 pb-12 px-4 bg-[#9ce3f9]">
        <div className="bg-white/90 p-10 rounded-3xl text-center mt-10 border-4 border-[#2c3e50]">
          <p className="text-2xl font-black animate-pulse text-[#2c3e50]">வார்த்தையை தேடுகிறது...</p>
        </div>
      </div>
    )
  }

  // --- 2. Game Over State ---
  if (gameOver) {
    const finalScore = score === 3 ? score * 10 : score;

    return (
      <div className="min-h-screen flex items-start justify-center pt-32 pb-12 px-4 bg-[#9ce3f9] relative">
        <div className="bg-[#2c3e50] p-10 rounded-[40px] text-center space-y-6 w-full max-w-lg border-b-[8px] border-[#ffca28] mt-10 relative">
          <h2 className="text-5xl font-black text-white mb-4">
            🎉 முடிந்தது!
          </h2>
          <div className="bg-white/10 p-6 rounded-2xl flex flex-col items-center justify-center">
            <p className="text-2xl text-blue-200 font-bold mb-2">உங்கள் மதிப்பெண்</p>
            <p className="text-6xl font-black text-[#ffca28]">{finalScore}</p>
            
            {/* Multiplier Bonus Message */}
            {score === 3 && (
              <div className="bg-orange-500 text-white rounded-full px-5 py-2 mt-4 animate-bounce font-bold border-2 border-orange-200 shadow-lg">
                🔥 3 சரியான பதில்கள்! (10x Bonus) 🔥
              </div>
            )}
          </div>
          <button
            onClick={() => {
              setScore(0)
              setQuestionCount(1)
              setGameOver(false)
              setSaved(false)
              load()
            }}
            className="w-full bg-red-600 hover:bg-red-700 transition-colors text-white text-2xl font-black px-6 py-5 rounded-2xl mt-4"
          >
            மீண்டும் விளையாடு
          </button>
        </div>
      </div>
    )
  }

  const words = q.sentence.split(" ")

  return (
    <div className="min-h-screen font-sans bg-[#9ce3f9] pt-28 pb-12 px-4 overflow-hidden relative">
      
      {/* TOP RIGHT STREAK COUNTER */}
      <div className="absolute top-4 right-4 md:top-8 md:right-8 bg-white border-4 border-orange-400 rounded-full px-4 md:px-6 py-2 shadow-md flex items-center gap-2 z-50">
        <span className="text-2xl animate-pulse">🔥</span>
        <span className="text-xl md:text-2xl font-black text-orange-500">{score}</span>
      </div>

      {/* POP-UP RESULT CARD OVERLAY */}
      {result && nextCountdown !== null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 transition-opacity">
          <div className={`transform scale-100 animate-[bounce_0.5s_ease-out] max-w-md w-full rounded-3xl p-8 border-4 text-center ${
            result.startsWith('✅') ? 'bg-green-100 border-green-600' : 
            result.startsWith('⏰') ? 'bg-yellow-100 border-yellow-500' : 
            'bg-red-100 border-red-600'
          }`}>
            
            <p className={`text-2xl font-black mb-8 leading-snug ${
              result.startsWith('✅') ? 'text-green-800' : 
              result.startsWith('⏰') ? 'text-yellow-800' : 
              'text-red-800'
            }`}>
              {result}
            </p>

            <div className="bg-white/80 p-4 rounded-2xl border-2 border-black/10 inline-block">
              <p className="text-gray-700 font-bold text-lg animate-pulse flex items-center justify-center gap-2">
                அடுத்த கேள்விக்குச் செல்ல: 
                <span className="text-indigo-600 font-black text-3xl">{nextCountdown}s</span>
              </p>
            </div>

          </div>
        </div>
      )}

      {/* HEADER BANNER */}
      <div className="max-w-10xl mx-auto w-full mb-8 relative">
        <div className="bg-red-600 rounded-full py-2 px-6 text-center mx-auto w-11/12 md:w-3/4 border-2 border-red-600 flex justify-center items-center relative z-20">
          <h1 className="text-xl md:text-2xl font-black text-white tracking-wider" style={{ WebkitTextStroke: '1px #fde047' }}>
            பிழையான வாக்கியத்தை கண்டுபிடியுங்கள்
          </h1>
        </div>
      </div>

      {/* MAIN GAME AREA - Increased max-w and adjusted gap to make the card bigger */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center md:items-end justify-center gap-6 relative z-10 px-4">
        
        {/* LEFT: DARK BLUE BOARD (Made wider: md:w-3/4) */}
        <div className="w-full md:w-3/4 bg-[#2b3a55] rounded-3xl relative overflow-hidden border-[6px] border-[#1f2a3f]">
          
          {/* Top Info Bar (Timer & Question Count) */}
          <div className="flex justify-between items-center bg-black/20 p-4 px-6 text-white font-bold text-lg mb-4">
             <div className={`flex items-center gap-2 ${timeLeft <= 3 ? 'text-red-400 animate-pulse' : 'text-yellow-300'}`}>
                <span className="text-2xl">⏳</span>
                <span>{timeLeft}s</span>
             </div>
             <div className="text-gray-300 bg-white/10 px-4 py-1 rounded-full text-sm uppercase tracking-widest">
               கேள்வி {questionCount} / 3
             </div>
             {/* Space previously holding score now intentionally left blank to balance header */}
             <div className="w-16"></div>
          </div>

          {/* Sentence Area - Made taller (min-h-[400px]) */}
          <div className="p-8 md:p-14 pb-20 text-center min-h-[400px] flex flex-col items-center justify-center relative">
            <h2 className="text-3xl md:text-5xl text-white font-bold leading-tight">
              {words.map((word, i) => (
                <span
                  key={i}
                  onClick={() => check(word)}
                  className={`cursor-pointer inline-block mx-[6px] my-2 transition-all duration-200 px-3 py-2 rounded-xl ${
                    result ? 'pointer-events-none opacity-50' : 'hover:text-[#ffca28] hover:-translate-y-2 hover:bg-white/10'
                  }`}
                >
                  {word}
                </span>
              ))}
            </h2>

            {/* Glowing Lightbulb */}
            {!result && (
              <div className="absolute bottom-10 text-5xl animate-[bounce_2s_infinite] opacity-90">
                💡
              </div>
            )}
          </div>

          {/* Yellow Bottom Border with Pink Dot */}
          <div className="h-6 bg-[#ffca28] w-full absolute bottom-0 flex justify-center items-center">
            <div className="w-4 h-4 bg-pink-500 rounded-full"></div>
          </div>
        </div>

        {/* RIGHT: CHARACTER & SPEECH BUBBLE */}
        <div className="w-full md:w-1/4 flex flex-col items-center relative mt-8 md:mt-0">
          
          {/* Speech Bubble */}
          <div className="bg-white rounded-[35px] p-5 relative mb-8 border-2 border-gray-200 z-10 w-full md:w-11/12 text-center transform hover:scale-105 transition-transform duration-300">
            <p className="text-[#2b3a55] font-black text-xl md:text-2xl leading-snug">
               பிழை எங்கே<br/>பார்ப்போம்
            </p>
            {/* Triangle pointing to cat */}
            <div className="absolute -bottom-6 left-1/4 w-0 h-0 border-l-[15px] border-l-transparent border-t-[30px] border-t-white border-r-[15px] border-r-transparent z-20"></div>
            {/* Triangle border illusion */}
            <div className="absolute -bottom-8 left-[calc(25%-2px)] w-0 h-0 border-l-[17px] border-l-transparent border-t-[34px] border-t-gray-200 border-r-[17px] border-r-transparent z-10"></div>
          </div>

          {/* Cat Image */}
          <div className="relative w-48 md:w-64 h-48 md:h-64 flex justify-center items-end">
             <img 
               src="/cat.png" 
               alt="Cat" 
               className="object-contain w-full h-full z-0" 
               onError={(e) => {
                 e.currentTarget.style.display = 'none';
                 e.currentTarget.parentElement?.classList.add('bg-gray-800', 'rounded-t-full');
                 e.currentTarget.parentElement!.innerHTML = '<span class="text-8xl mb-4">🐱</span>';
               }}
             />
          </div>
        </div>

      </div>
    </div>
  )
}