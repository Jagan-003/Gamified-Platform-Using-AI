'use client'

import { useEffect, useState, useRef } from 'react'

type Word = {
  tamil: string
  phonetic: string
}

export default function SpeakGame() {
  const [word, setWord] = useState<Word | null>(null)
  const [spoken, setSpoken] = useState("")
  const [score, setScore] = useState(0)
  const [count, setCount] = useState(1)
  
  // Character & Audio States
  const [listening, setListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const recognitionRef = useRef<any>(null)
  
  // Audio Ref for Curtain
  const curtainAudioRef = useRef<HTMLAudioElement | null>(null)

  // Timer & Game states
  const [time, setTime] = useState(60)
  const [timerStopped, setTimerStopped] = useState(false)
  const [accuracy, setAccuracy] = useState<number | null>(null)
  const [answerRevealed, setAnswerRevealed] = useState(false)
  const [gameOver, setGameOver] = useState(false)
  const [nextCountdown, setNextCountdown] = useState<number | null>(null)

  // Gamification & Transition states
  const [streak, setStreak] = useState(0)
  const [roundPoints, setRoundPoints] = useState<{base: number, speed: number, total: number, multiplier: boolean} | null>(null)
  
  // Curtain Control
  const [showCurtain, setShowCurtain] = useState(true) 

  const TOTAL = 3

  // Initialize Curtain Audio and Load First Word on Mount
  useEffect(() => {
    curtainAudioRef.current = new Audio('/Door.mp3')
    load() // Start immediately!
  }, [])

  // Play audio whenever curtain state changes 
  useEffect(() => {
    if (curtainAudioRef.current && word) {
      curtainAudioRef.current.currentTime = 0 
      curtainAudioRef.current.play().catch(e => console.warn("Audio autoplay blocked by browser:", e))
    }
  }, [showCurtain, word])

  const load = async () => {
    try {
      const res = await fetch("http://127.0.0.1:5000/api/speakword")
      const data = await res.json()

      setWord(data)
      setSpoken("")
      setTime(20)
      setTimerStopped(false)
      setAccuracy(null)
      setAnswerRevealed(false)
      setNextCountdown(null)
      setRoundPoints(null) 
      
      // Delay opening so the new word loads behind the closed curtain
      setTimeout(() => {
        setShowCurtain(false)
      }, 1000)

    } catch (error) {
      console.error("Failed to load word:", error)
    }
  }

  /* 1. AUTO TIMER LOGIC */
  useEffect(() => {
    if (!word || time === 0 || spoken || timerStopped || showCurtain) return

    const t = setTimeout(() => {
      setTime(s => s - 1)
    }, 1000)

    return () => clearTimeout(t)
  }, [time, word, spoken, timerStopped, showCurtain])

  /* 2. AUTO NEXT 5-SECOND COUNTDOWN LOGIC */
  useEffect(() => {
    if ((spoken !== "" || time === 0 || answerRevealed) && nextCountdown === null && !gameOver) {
      setNextCountdown(5)
    }
  }, [spoken, time, answerRevealed, gameOver, nextCountdown])

  useEffect(() => {
    if (nextCountdown !== null && nextCountdown > 0) {
      const t = setTimeout(() => setNextCountdown(n => (n ? n - 1 : 0)), 1000)
      return () => clearTimeout(t)
    } else if (nextCountdown === 0) {
      setNextCountdown(null)
      next()
    }
  }, [nextCountdown])

  /* AI/ML ACCURACY CALCULATOR */
  const calculateAccuracy = (s1: string, s2: string): number => {
    const normalize = (str: string) => str.trim().toLowerCase().replace(/\s+/g, '')
    const str1 = normalize(s1)
    const str2 = normalize(s2)
    
    if (str1 === str2) return 100
    if (str1.length === 0 || str2.length === 0) return 0

    const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null))

    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j

    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,
          matrix[j - 1][i] + 1,
          matrix[j - 1][i - 1] + indicator
        )
      }
    }
    const distance = matrix[str2.length][str1.length]
    const maxLength = Math.max(str1.length, str2.length)
    return Math.round(((maxLength - distance) / maxLength) * 100)
  }

  /* PYTHON gTTS AUDIO LOGIC */
  const speakTamil = async () => {
    setTimerStopped(true)
    setAnswerRevealed(true)
    
    if (!word) return

    try {
      const res = await fetch("http://127.0.0.1:5000/api/speak_tamil", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: word.tamil })
      })

      if (!res.ok) throw new Error("Audio fetch failed")
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const audio = new Audio(url)
      
      setIsSpeaking(true) 
      audio.onended = () => setIsSpeaking(false) 
      audio.play()

    } catch (error) {
      console.error("Error playing audio:", error)
      alert("Failed to load audio. Please make sure the Flask server is running.")
    }
  }

  /* TOGGLE LISTENING LOGIC */
  const listen = () => {
    if (listening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
      setListening(false)
      setTimerStopped(false) 
      return
    }

    if (time === 0) return 
    setTimerStopped(true) 

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition

    if (!SpeechRecognition) {
      alert("Speech Recognition not supported in this browser. Please use Chrome.")
      return
    }

    const rec = new SpeechRecognition()
    rec.lang = "ta-IN"
    recognitionRef.current = rec 
    
    rec.start()
    setListening(true)

    rec.onresult = (e: any) => {
      const text = e.results[0][0].transcript
      setSpoken(text)
      
      if (word) {
        const acc = calculateAccuracy(text, word.tamil)
        setAccuracy(acc)
        
        if (acc >= 80) {
          let basePoints = 0
          if (acc === 100) basePoints = 10
          else if (acc >= 90) basePoints = 5
          else if (acc >= 80) basePoints = 2

          const speedBonus = time 
          let earned = basePoints + speedBonus

          let newStreak = streak
          let appliedMultiplier = false

          if (acc === 100) {
            newStreak += 1
          } else {
            newStreak = 0 
          }

          if (newStreak >= 3) {
            earned *= 2
            appliedMultiplier = true
          }

          setStreak(newStreak)
          setRoundPoints({ base: basePoints, speed: speedBonus, total: earned, multiplier: appliedMultiplier })
          setScore(s => s + earned)
        } else {
          setStreak(0) 
          setRoundPoints({ base: 0, speed: 0, total: 0, multiplier: false })
        }
      }
      setListening(false)
    }

    rec.onerror = () => setListening(false)
    rec.onend = () => setListening(false)
  }

  /* NEXT QUESTION & CURTAIN REPLAY */
  const next = () => {
    if (count >= TOTAL) {
      setGameOver(true)
      saveScore()
      return
    }
    
    // 1. Close the curtain
    setShowCurtain(true)
    
    // 2. Wait for it to close, then load next word
    setTimeout(() => {
      setCount(c => c + 1)
      load()
    }, 1500) 
  }

  /* BULLETPROOF SAVE SCORE LOGIC */
  const saveScore = async () => {
    const storedUser = localStorage.getItem("user")
    console.log("🔍 DEBUG: Raw stored user from local storage:", storedUser)

    if (!storedUser) {
      console.error("❌ ERROR: No user found in local storage! Score cannot be saved.")
      return
    }

    let finalUsername = ""

    try {
      const parsedUser = JSON.parse(storedUser)
      finalUsername = parsedUser.username || parsedUser.name || parsedUser.id || ""
    } catch (e) {
      finalUsername = storedUser
    }

    if (!finalUsername || typeof finalUsername !== "string") {
      console.error("❌ ERROR: Could not extract a valid username from local storage.")
      return
    }

    console.log(`✅ DEBUG: Sending to backend -> Username: ${finalUsername}, Score: ${score}`)

    try {
      const response = await fetch("http://127.0.0.1:5000/api/save_score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: finalUsername,
          game: "SpeakGame",
          score: score
        })
      })
      
      const responseData = await response.json()
      console.log("✅ DEBUG: Server response:", responseData)
    } catch (error) {
      console.error("❌ ERROR: Failed to save score to the server:", error)
    }
  }

  const playAgain = () => {
    setScore(0)
    setCount(1)
    setStreak(0) 
    setGameOver(false)
    load()
  }

  const AnimatedBackground = () => (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none bg-white">
      <div className="absolute top-[10%] left-[15%] w-64 h-64 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-[pulse_4s_ease-in-out_infinite]"></div>
      <div className="absolute top-[30%] right-[10%] w-72 h-72 bg-orange-100 rounded-full mix-blend-multiply filter blur-3xl opacity-60 animate-[pulse_5s_ease-in-out_infinite]" style={{ animationDelay: "1s" }}></div>
      <div className="absolute bottom-[20%] left-[40%] w-80 h-80 bg-green-100 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-[pulse_6s_ease-in-out_infinite]" style={{ animationDelay: "2s" }}></div>
      <svg
        viewBox="0 0 1440 320"
        className="absolute bottom-0 w-full min-h-[50vh] transition-transform duration-1000 ease-in-out hover:scale-105"
        preserveAspectRatio="none"
      >
        <path fill="#EBDDBE" stroke="#000000" strokeWidth="2" d="M0,130 C300,280 500,-50 1440,128 L1440,320 L0,320 Z"></path>
      </svg>
    </div>
  )

  if (!word) {
    return (
      <div className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden">
        <AnimatedBackground />
        <div className="relative z-10 w-full max-w-xl bg-white/80 backdrop-blur-md p-8 rounded-2xl text-center shadow-lg h-auto flex items-center justify-center min-h-[300px]">
          <p className="text-xl font-bold text-indigo-700 animate-pulse">Loading...</p>
        </div>
      </div>
    )
  }

  if (gameOver) {
    return (
      <div className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden">
        <AnimatedBackground />
        <div className="relative z-10 bg-white/95 backdrop-blur-md p-10 rounded-3xl shadow-2xl text-center max-w-md w-full border-b-[6px] border-indigo-500 transform transition-all duration-500 scale-100 h-auto">
          <h2 className="text-4xl font-black text-indigo-600 mb-4">🏆 ஆட்டம் முடிந்தது!</h2>
          <p className="text-xl text-gray-500 mb-2">உங்கள் இறுதி மதிப்பெண்</p>
          <p className="text-7xl font-black text-[#2e2d42] mb-8 drop-shadow-md">{score}</p>
          <button 
            onClick={playAgain} 
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-lg font-bold py-4 rounded-xl transition-colors shadow-[0_10px_20px_rgba(79,70,229,0.3)] hover:shadow-[0_10px_25px_rgba(79,70,229,0.5)] hover:-translate-y-1 transform duration-200"
          >
            மீண்டும் விளையாடு
          </button>
        </div>
      </div>
    )
  }

  const isCorrect = accuracy !== null && accuracy >= 80

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden">
      <div className="absolute inset-0 z-[100] pointer-events-none flex overflow-hidden">
        <div 
          className={`w-1/2 h-full bg-gradient-to-r from-red-950 via-red-800 to-red-700 transition-transform duration-[1500ms] ease-in-out ${
            showCurtain ? "translate-x-0" : "-translate-x-full"
          }`}
          style={{ boxShadow: showCurtain ? 'none' : '10px 0 25px rgba(0,0,0,0.5)' }}
        >
          <div className="w-full h-full opacity-30 bg-[repeating-linear-gradient(90deg,transparent,transparent_30px,rgba(0,0,0,0.4)_35px,rgba(0,0,0,0.4)_40px)]"></div>
        </div>
        <div 
          className={`w-1/2 h-full bg-gradient-to-l from-red-950 via-red-800 to-red-700 transition-transform duration-[1500ms] ease-in-out ${
            showCurtain ? "translate-x-0" : "translate-x-full"
          }`}
          style={{ boxShadow: showCurtain ? 'none' : '-10px 0 25px rgba(0,0,0,0.5)' }}
        >
          <div className="w-full h-full opacity-30 bg-[repeating-linear-gradient(-90deg,transparent,transparent_30px,rgba(0,0,0,0.4)_35px,rgba(0,0,0,0.4)_40px)]"></div>
        </div>
      </div>

      <AnimatedBackground />

      <div className="absolute top-24 z-20 px-8 py-4 rounded-2xl shadow-lg border border-[#EBDDBE] bg-white/90 backdrop-blur-sm">
        <h2 className="text-3xl font-black text-indigo-700 tracking-wide">
          தமிழ் பேசும் விளையாட்டு
        </h2>
      </div>

      {streak > 0 && (
        <div className="absolute top-24 right-4 md:right-12 z-30 bg-gradient-to-r from-orange-100 to-orange-50 border-2 border-orange-400 px-6 py-3 rounded-full shadow-[0_0_20px_rgba(251,146,60,0.6)] animate-bounce flex items-center gap-2 transform transition-all duration-300">
          <span className="text-3xl drop-shadow-md">🔥</span>
          <span className="text-orange-600 font-black text-xl tracking-wider">Streak: {streak}</span>
        </div>
      )}

      <div className="absolute left-4 md:left-12 top-1/2 -translate-y-1/2 z-20 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-lg border-2 border-[#EBDDBE] text-center w-32 transition-transform hover:scale-105 duration-300">
        <p className="text-gray-500 font-bold text-sm uppercase tracking-wider mb-1">கேள்வி</p>
        <p className="text-3xl font-black text-green-600">{count} <span className="text-xl text-gray-400">/ {TOTAL}</span></p>
      </div>

      <div className="absolute right-4 md:right-12 top-1/2 -translate-y-1/2 z-20 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-lg border-2 border-[#EBDDBE] text-center w-32 transition-transform hover:scale-105 duration-300">
        <p className="text-gray-500 font-bold text-sm uppercase tracking-wider mb-1">மதிப்பெண்</p>
        <p className="text-4xl font-black text-green-600 drop-shadow-sm">{score}</p>
      </div>
      
      <div className="relative z-10 w-full max-w-xl bg-white/95 backdrop-blur-md p-8 rounded-3xl text-center space-y-6 text-black shadow-2xl h-auto overflow-hidden border border-gray-100 mt-10">
        {streak >= 3 && (
          <div className="absolute top-0 left-0 w-full bg-gradient-to-r from-orange-400 via-red-500 to-orange-400 text-white font-bold py-1.5 text-sm animate-pulse shadow-md">
            🔥 ON FIRE! x2 POINTS ACTIVE 🔥
          </div>
        )}

        <p className="text-2xl mt-4">
          உச்சரிப்பு: <b className="text-red-600 drop-shadow-sm">{word.phonetic}</b>
        </p>

        {answerRevealed && !spoken && (
          <div className="p-4 bg-blue-50/80 backdrop-blur-sm border border-blue-200 rounded-xl animate-[fade-in_0.5s_ease-out]">
            <p className="text-xl font-bold text-blue-700">
              💡 அந்தச் சொல் : <span className="text-2xl drop-shadow-sm">{word.tamil}</span>
            </p>
          </div>
        )}

        <p className={`font-bold text-xl transition-colors duration-300 ${time <= 5 && !spoken && !timerStopped ? "text-red-600 animate-pulse scale-110" : "text-gray-700"}`}>
          ⏱ மீதமுள்ள நேரம் : {time}s
        </p>

        {time === 0 && !spoken && !answerRevealed && (
          <p className="text-red-600 font-bold text-lg animate-bounce">⏰நேரம் முடிந்தது!</p>
        )}

        {nextCountdown !== null && (
          <p className="text-orange-500 font-bold mt-4 animate-pulse">
            ⏭ அடுத்ததற்குச் செல்ல {nextCountdown}s...
          </p>
        )}

        {spoken && (
          <div className={`mt-6 p-6 rounded-2xl border-2 transition-all duration-500 ${
            isCorrect ? "bg-green-50/90 border-green-400 text-green-900 shadow-[0_0_15px_rgba(74,222,128,0.3)]" : "bg-red-50/90 border-red-400 text-red-900 shadow-[0_0_15px_rgba(248,113,113,0.3)]"
          }`}>
            <p className="text-xl font-bold mb-2">You said: {spoken}</p>
            <p className="text-lg font-semibold border-t pt-3 mt-3 border-black/10">
              {isCorrect ? "✅ அருமையான உச்சரிப்பு" : `❌தவறு. சரியான பதில்: ${word.tamil}`}
            </p>
            {accuracy !== null && (
              <p className="text-md font-bold mt-1">
                துல்லிய பொருத்தம்: <span className={isCorrect ? "text-green-600 font-black" : "text-red-600 font-black"}>{accuracy}%</span>
              </p>
            )}

            {roundPoints && roundPoints.total > 0 && (
              <div className="mt-4 bg-white/80 backdrop-blur-sm p-4 rounded-xl border border-green-200 text-left shadow-inner">
                <div className="flex justify-between text-sm font-semibold text-gray-600">
                  <span>துல்லியப் போனஸ்:</span><span className="text-green-600">+{roundPoints.base}</span>
                </div>
                <div className="flex justify-between text-sm font-semibold text-gray-600 mt-1">
                  <span>வேகப் போனஸ்:({time}s left):</span><span className="text-green-600">+{roundPoints.speed}</span>
                </div>
                {roundPoints.multiplier && (
                  <div className="flex justify-between text-sm font-bold text-orange-600 mt-1 animate-bounce bg-orange-50 p-1 rounded">
                    <span>தொடர்ச்சி பெருக்கி:</span><span>x2</span>
                  </div>
                )}
                <div className="flex justify-between text-xl font-black text-green-700 mt-3 border-t border-green-300 pt-2">
                  <span>மொத்தம் பெற்றது:</span><span className="drop-shadow-sm">+{roundPoints.total} Pts</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {!spoken && time > 0 && !answerRevealed && (
        <button
          onClick={speakTamil}
          disabled={nextCountdown !== null || isSpeaking}
          className={`absolute bottom-[-10px] left-[35%] -translate-x-1/2 z-10 transition-all duration-300 transform outline-none flex items-center justify-center ${isSpeaking ? "scale-110 drop-shadow-2xl -translate-y-4" : "hover:scale-110 hover:-translate-y-2 active:scale-95"} ${(nextCountdown !== null || isSpeaking) ? "cursor-not-allowed opacity-90" : "cursor-pointer"}`}
        >
          <img src={isSpeaking ? "/Sing.png" : "/Wsing.png"} alt="Speak Kid" className="w-60 md:w-100 h-auto filter drop-shadow-[0_10px_15px_rgba(0,0,0,0.4)]" />
        </button>
      )}

      {!spoken && time > 0 && !answerRevealed && (
        <button
          onClick={listen}
          disabled={nextCountdown !== null} 
          className={`absolute bottom-[-10px] left-[65%] -translate-x-1/2 z-20 transition-all duration-300 transform outline-none flex items-center justify-center ${listening ? "scale-110 drop-shadow-2xl -translate-y-4" : "hover:scale-110 hover:-translate-y-2 active:scale-95"} ${(nextCountdown !== null) ? "cursor-not-allowed opacity-90" : "cursor-pointer"}`}
        >
          {listening && (
            <div className="absolute -top-12 bg-gradient-to-r from-red-500 to-red-600 text-white font-black py-2 px-6 rounded-full animate-pulse shadow-[0_0_20px_rgba(239,68,68,0.6)] whitespace-nowrap tracking-wide">
              🎙️ கேட்கிறது...
            </div>
          )}
          <img src={listening ? "/Shout.png" : "/Wshout.png"} alt="Listen Kid" className="w-70 md:w-105 h-auto filter drop-shadow-[0_10px_15px_rgba(0,0,0,0.4)]" />
        </button>
      )}
    </div>
  )
}