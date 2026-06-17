'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function HomePage() {
  const [username, setUsername] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      const user = JSON.parse(storedUser)
      setUsername(user.username)
    }
    setLoading(false)
  }, [])

  const playClickSound = () => {
    const audio = new Audio('/pop.mp3')
    audio.volume = 1.0
    audio.play().catch(() => {})
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    )
  }

  return (
    
    <div className="relative w-full h-screen flex flex-col items-center justify-center px-4 bg-[url('/Homepage-Image.png')] bg-cover bg-center bg-no-repeat overflow-hidden">
     
      <div className="absolute inset-0 bg-black/40 z-0"></div>

      <div className="relative z-10 max-w-4xl w-full text-center mt-16">
        
        {/* HERO CONTENT */}
        {username ? (
          <>
            <h1 className="text-5xl md:text-7xl font-extrabold mb-6 text-white drop-shadow-lg tracking-tight">
              மீண்டும் வருக,<br /> {username}! 🚀
            </h1>
            <p className="text-xl md:text-2xl text-white font-medium drop-shadow-md max-w-2xl mx-auto">
              விளையாட தயாரா குழந்தைகளே?
            </p>
          </>
        ) : (
          <>
            <h1 className="text-5xl md:text-7xl font-extrabold mb-6 text-white drop-shadow-lg tracking-tight">
              விளையாட தயாரா குழந்தைகளே
            </h1>
            <p className="text-xl md:text-2xl text-white font-medium drop-shadow-md max-w-2xl mx-auto font-sans">
              Interactive lessons , games and quizzes for kids aged 5 - 12
            </p>
          </>
        )}

        {/* CTA BUTTONS - Glass styling */}
        <div className="mt-10 flex justify-center gap-6 flex-wrap">
  {username ? (
    <>
      <Link
        href="/games" onClick={playClickSound}
        className="btn-bounce px-8 py-4 rounded-full bg-gradient-to-b from-[#F97316] to-[#EA580C] text-white text-xl font-extrabold border-b-4 border-[#C2410C] shadow-lg tracking-wide"
      > 
        Start Playing Free 
      </Link>

      <Link
        href="/dashboard" onClick={playClickSound}
        className="btn-bounce px-8 py-4 rounded-full bg-gradient-to-b from-[#8B5CF6] to-[#6D28D9] text-white text-xl font-extrabold border-b-4 border-[#5B21B6] shadow-lg tracking-wide"
      >
        Your Dashboard &rarr;
      </Link>
    </>
  ) : (
    <>
      <Link
        href="/signup" onClick={playClickSound}
        className="btn-bounce px-8 py-4 rounded-full bg-gradient-to-b from-[#F97316] to-[#EA580C] text-white text-xl font-extrabold border-b-4 border-[#C2410C] shadow-lg tracking-wide"
      >
        Start Learning Free 
      </Link>

      <Link
        href="/games" 
        className="btn-bounce px-8 py-4 rounded-full bg-gradient-to-b from-[#8B5CF6] to-[#6D28D9] text-white text-xl font-extrabold border-b-4 border-[#5B21B6] shadow-lg tracking-wide"
      >
        Explore Courses &rarr;
      </Link>
    </>
  )}
</div>
      </div>
    </div>
  )
}