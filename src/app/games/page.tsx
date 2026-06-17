'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function GamesPage() {
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null)

  // 1. Check Login Status
  useEffect(() => {
    const user = localStorage.getItem("user")
    setLoggedIn(!!user)
  }, [])

  // 2. Stop music when returning to this page
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const bgm = (window as any).globalBgm;
      
      if (bgm && typeof bgm.pause === 'function') {
        bgm.pause();
        bgm.currentTime = 0; 
      }
    }
  }, [])

  if (loggedIn === null) return null

  const lockPlay = () => {
    alert("Login required to play games 🔒")
  }

  // --- MUSIC FUNCTIONS ---
  const startPickWordMusic = () => {
    if (typeof window !== 'undefined') {
      if ((window as any).globalBgm) (window as any).globalBgm.pause()
      const bgm = new Audio('/Pickword.mp3') 
      bgm.loop = true; bgm.volume = 0.5; bgm.play().catch(e => console.log(e))
      ;(window as any).globalBgm = bgm
    }
  }

  const startDragDropMusic = () => {
    if (typeof window !== 'undefined') {
      if ((window as any).globalBgm) (window as any).globalBgm.pause()
      const bgm = new Audio('/Dragdrop.mp3') 
      bgm.loop = true; bgm.volume = 0.5; bgm.play().catch(e => console.log(e))
      ;(window as any).globalBgm = bgm
    }
  }

  const startErrorSpotMusic = () => {
    if (typeof window !== 'undefined') {
      if ((window as any).globalBgm) (window as any).globalBgm.pause()
      const bgm = new Audio('/Errorspot.mp3') 
      bgm.loop = true; bgm.volume = 0.4; bgm.play().catch(e => console.log(e))
      ;(window as any).globalBgm = bgm
    }
  }

 

  const playBubbleSound = () => {
    const audio = new Audio('/pop.mp3') 
    audio.volume = 0.4
    audio.play().catch(e => console.log("Hover sound blocked:", e))
  }

  return (
    <div className="min-h-screen w-full bg-[#f5efe6] pt-28 pb-8 px-4 md:px-8 text-[#2e2d42] flex items-center justify-center">
      
      <div className="w-full max-w-[1000px] flex flex-col gap-5">

        {/* --- CARD 1: PICK WORD (Yellow) --- */}
        <div 
          onMouseEnter={playBubbleSound}
          className="bg-white rounded-2xl shadow-sm border-b-[6px] border-[#fcd54c] relative flex flex-row overflow-hidden transition-all duration-300 hover:scale-[1.01] hover:shadow-lg cursor-pointer group h-[160px] md:h-[180px]"
        >
          
          <div className="flex-1 p-6 md:p-8 flex flex-col justify-center z-10">
            <h3 className="text-xl md:text-3xl font-black leading-tight mb-2 font-weight: 600">
              சரியான சொல்லை தேர்ந்தெடு
            </h3>
            <p className="text-gray-500 text-xs md:text-sm max-w-[650px] mb-4">
              சரியான வார்த்தையைக் கண்டுபிடிங்க! நிறைய புதுப் புதுச் சொற்களைக் கத்துக்கிட்டு தமிழ்ல கெட்டிக்காரராக மாறலாம் வாங்க!
            </p>
            <div>
              {loggedIn ? (
                <Link 
                  href="/games/pickword" 
                  onClick={startPickWordMusic} 
                  className="inline-block border-2 border-[#2e2d42] text-[#2e2d42] font-bold text-[10px] tracking-wider uppercase px-5 py-1.5 rounded-full transition-colors hover:bg-[#fcd54c] hover:border-[#fcd54c] hover:text-[#2e2d42] group-hover:bg-[#fcd54c] group-hover:border-[#fcd54c] group-hover:text-[#2e2d42]"
                >
                  விளையாடு
                </Link>
              ) : (
                <button onClick={lockPlay} className="inline-block border-2 border-gray-300 text-gray-400 font-bold text-[10px] tracking-wider uppercase px-5 py-1.5 rounded-full cursor-not-allowed">
                  🔒 LOCKED
                </button>
              )}
            </div>
          </div>

          <div className="relative w-[150px] md:w-[250px] flex items-center justify-center select-none bg-gradient-to-l from-[#fcd54c]/10 to-transparent">
            <span className="text-[90px] md:text-[140px] font-black text-[#fcd54c] leading-none drop-shadow-sm transition-transform duration-500 group-hover:scale-110">
              அ
            </span>
          </div>
        </div>


        {/* --- CARD 2: DRAG DROP (Green) --- */}
        <div 
          onMouseEnter={playBubbleSound}
          className="bg-white rounded-2xl shadow-sm border-b-[6px] border-[#4fa578] relative flex flex-row overflow-hidden transition-all duration-300 hover:scale-[1.01] hover:shadow-lg cursor-pointer group h-[160px] md:h-[180px]"
        >
          <div className="flex-1 p-6 md:p-8 flex flex-col justify-center z-10">
            <h3 className="text-xl md:text-3xl font-black leading-tight mb-2 font-weight: 600">
              தமிழ் சொல்லை உருவாக்குவோம்!
            </h3>
            <p className="text-gray-500 text-xs md:text-sm max-w-[650px] mb-4">
              கலைந்து இருக்கும் எழுத்துகளைச் சரியா சேர்த்து அழகான வார்த்தையை உருவாக்குங்க! மூளைக்கு வேலை கொடுத்து ஜாலியா விளையாடலாமா?
            </p>
            <div>
              {loggedIn ? (
                <Link 
                  href="/games/dragdrop" 
                  onClick={startDragDropMusic} 
                  className="inline-block border-2 border-[#2e2d42] text-[#2e2d42] font-bold text-[10px] tracking-wider uppercase px-5 py-1.5 rounded-full transition-colors hover:bg-[#fcd54c] hover:border-[#fcd54c] hover:text-[#2e2d42] group-hover:bg-[#fcd54c] group-hover:border-[#fcd54c] group-hover:text-[#2e2d42]"
                >
                  விளையாடு
                </Link>
              ) : (
                <button onClick={lockPlay} className="inline-block border-2 border-gray-300 text-gray-400 font-bold text-[10px] tracking-wider uppercase px-5 py-1.5 rounded-full cursor-not-allowed">
                  🔒 LOCKED
                </button>
              )}
            </div>
          </div>

          <div className="relative w-[150px] md:w-[250px] flex items-center justify-center select-none bg-gradient-to-l from-[#4fa578]/10 to-transparent">
            <span className="text-[90px] md:text-[140px] font-black text-[#4fa578] leading-none drop-shadow-sm transition-transform duration-500 group-hover:scale-110">
              ஆ
            </span>
          </div>
        </div>


        {/* --- CARD 3: ERROR SPOT (Pink) --- */}
        <div 
          onMouseEnter={playBubbleSound}
          className="bg-white rounded-2xl shadow-sm border-b-[6px] border-[#eaa3df] relative flex flex-row overflow-hidden transition-all duration-300 hover:scale-[1.01] hover:shadow-lg cursor-pointer group h-[160px] md:h-[180px]"
        >
          <div className="flex-1 p-6 md:p-8 flex flex-col justify-center z-10">
            <h3 className="text-xl md:text-3xl font-black leading-tight mb-2 font-weight: 600">
              பிழையை கண்டுபிடித்து கற்போம்!
            </h3>
            <p className="text-gray-500 text-xs md:text-sm max-w-[650px] mb-4">
              வாக்கியத்துல ஒளிஞ்சிருக்கும் தப்பைக் கண்டுபிடிச்சுச் சரியா மாத்துங்க! பிழையே இல்லாம சூப்பரா தமிழ் எழுதக் கத்துக்கலாம்!
            </p>
            <div>
              {loggedIn ? (
                <Link 
                  href="/games/errorsentence" 
                  onClick={startErrorSpotMusic}
                  className="inline-block border-2 border-[#2e2d42] text-[#2e2d42] font-bold text-[10px] tracking-wider uppercase px-5 py-1.5 rounded-full transition-colors hover:bg-[#fcd54c] hover:border-[#fcd54c] hover:text-[#2e2d42] group-hover:bg-[#fcd54c] group-hover:border-[#fcd54c] group-hover:text-[#2e2d42]"
                >
                  விளையாடு
                </Link>
              ) : (
                <button onClick={lockPlay} className="inline-block border-2 border-gray-300 text-gray-400 font-bold text-[10px] tracking-wider uppercase px-5 py-1.5 rounded-full cursor-not-allowed">
                  🔒 LOCKED
                </button>
              )}
            </div>
          </div>

          <div className="relative w-[150px] md:w-[250px] flex items-center justify-center select-none bg-gradient-to-l from-[#eaa3df]/10 to-transparent">
            <span className="text-[90px] md:text-[140px] font-black text-[#eaa3df] leading-none drop-shadow-sm transition-transform duration-500 group-hover:scale-110">
              இ
            </span>
          </div>
        </div>


        {/* --- CARD 4: SPEAK GAME (Blue) --- */}
        <div 
          onMouseEnter={playBubbleSound}
          className="bg-white rounded-2xl shadow-sm border-b-[6px] border-[#69bae0] relative flex flex-row overflow-hidden transition-all duration-300 hover:scale-[1.01] hover:shadow-lg cursor-pointer group h-[160px] md:h-[180px]"
        >
          <div className="flex-1 p-6 md:p-8 flex flex-col justify-center z-10">
            <h3 className="text-xl md:text-3xl font-black leading-tight mb-2 font-weight: 600">
              பேசிப் பழகுவோம்!
            </h3>
            <p className="text-gray-500 text-xs md:text-sm max-w-[650px] mb-4">
              சத்தமா, அழகா தமிழ் பேசிப் பழகுங்க! எந்தப் பயமும் இல்லாம எல்லார் முன்னாடியும் தைரியமாப் பேசலாம் வாங்க!
            </p>
            <div>
              {loggedIn ? (
               <Link 
                  href="/games/speakgame" 
                  className="inline-block border-2 border-[#2e2d42] text-[#2e2d42] font-bold text-[10px] tracking-wider uppercase px-5 py-1.5 rounded-full transition-colors hover:bg-[#fcd54c] hover:border-[#fcd54c] hover:text-[#2e2d42] group-hover:bg-[#fcd54c] group-hover:border-[#fcd54c] group-hover:text-[#2e2d42]"
                >
                  விளையாடு
                </Link>
              ) : (
                <button onClick={lockPlay} className="inline-block border-2 border-gray-300 text-gray-400 font-bold text-[10px] tracking-wider uppercase px-5 py-1.5 rounded-full cursor-not-allowed">
                  🔒 LOCKED
                </button>
              )}
            </div>
          </div>

          <div className="relative w-[150px] md:w-[250px] flex items-center justify-center select-none bg-gradient-to-l from-[#69bae0]/10 to-transparent">
            <span className="text-[90px] md:text-[140px] font-black text-[#69bae0] leading-none drop-shadow-sm transition-transform duration-500 group-hover:scale-110">
              ஈ
            </span>
          </div>
        </div>

      </div>
    </div>
  )
}