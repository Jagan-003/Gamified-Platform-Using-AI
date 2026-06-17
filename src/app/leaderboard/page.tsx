'use client'

import { useEffect, useState } from 'react'

type Player = {
  username: string
  score: number
}

export default function LeaderboardPage() {
  const [players, setPlayers] = useState<Player[]>([])
  const [loading, setLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState<string>("")

  // Get the current logged-in user from local storage
  useEffect(() => {
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser)
        setCurrentUser(parsed.username || parsed.name || parsed.id || "")
      } catch (e) {
        setCurrentUser(storedUser) // Fallback if it's just a raw string
      }
    }
  }, [])

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch("http://127.0.0.1:5000/api/leaderboard")
      if (!res.ok) throw new Error("Failed to fetch")
      const data = await res.json()
      setPlayers(data)
    } catch (err) {
      console.error("Fetch Error:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLeaderboard()
    const interval = setInterval(fetchLeaderboard, 3000) 
    return () => clearInterval(interval)
  }, [])

  const getRankImage = (rank: number) => {
    if (rank === 1) return "https://cdn-icons-png.flaticon.com/512/2583/2583344.png"
    if (rank === 2) return "https://cdn-icons-png.flaticon.com/512/2583/2583350.png"
    if (rank === 3) return "https://cdn-icons-png.flaticon.com/512/2583/2583434.png"
    return null
  }

  if (loading) return (
    <div className="min-h-screen bg-[#f5efe6] flex items-center justify-center font-bold text-[#7f5112]">
      கணக்கிடப்படுகிறது...
    </div>
  )

  return (
    <div className="signup-page min-h-screen bg-[#f5efe6] pt-32 pb-20 px-4">
      
      {/* 1. SMALLER CENTERED TOPIC CARD */}
      <div className="max-w-xl mx-auto bg-[#7f5112] rounded-[30px] p-6 text-center text-white shadow-xl mb-10 transform transition-all hover:scale-[1.01]">
        <h1 className="text-3xl font-black mb-1 tracking-tight">தரவரிசைப் பட்டியல்</h1>
        <p className="text-orange-100 text-base font-medium opacity-80">
          சிறந்த வீரர்கள் — ஒருங்கிணைக்கப்பட்ட தினசரி மதிப்பெண்கள்
        </p>
      </div>

      {/* 2. RANKINGS SECTION */}
      <div className="max-w-4xl mx-auto">
        
        {/* Table Headers */}
        <div className="grid grid-cols-3 px-12 mb-6 text-[#7f5112] font-black text-sm uppercase tracking-[0.2em] opacity-70">
          <span>நிலை</span>
          <span className="text-center">வீரர் பெயர்</span>
          <span className="text-right">மொத்த மதிப்பெண்</span>
        </div>

        {/* Players List */}
        <div className="space-y-5">
          {players.map((player, index) => {
            const rank = index + 1
            const isTopThree = rank <= 3
            const medalImg = getRankImage(rank)
            
            // Check if this row belongs to the person currently playing
            const isCurrentUser = currentUser && player.username.toLowerCase() === currentUser.toLowerCase()

            return (
              <div 
                key={player.username}
                className={`grid grid-cols-3 items-center px-10 py-6 rounded-[35px] shadow-lg border-2 transition-all duration-300 ${
                  rank === 1 ? 'bg-[#fffdea] border-yellow-400 scale-[1.03] z-10 relative' :
                  rank === 2 ? 'bg-[#f0f4f8] border-gray-300' :
                  rank === 3 ? 'bg-[#fff5eb] border-orange-300' :
                  'bg-white border-transparent'
                }`}
              >
                <div className="flex items-center">
                  {medalImg ? (
                    <img src={medalImg} className="w-16 h-16 object-contain drop-shadow-md" alt={`rank-${rank}`} />
                  ) : (
                    <span className="text-3xl font-black text-gray-300 ml-6 italic">#{rank}</span>
                  )}
                </div>

                <div className="text-center">
                  <span className={`text-2xl font-black tracking-tight ${isTopThree ? 'text-gray-900' : 'text-gray-600'}`}>
                    {player.username}
                  </span>
                  
                  {/* Current Champion Label */}
                  {rank === 1 && (
                    <div className="flex items-center justify-center gap-1 mt-1">
                      <span className="text-[11px] text-yellow-700 font-black uppercase tracking-widest">🏆 Current Champion</span>
                    </div>
                  )}
                  
                  {/* Small "(You)" label for current user */}
                  {isCurrentUser && (
                    <div className="flex items-center justify-center mt-1">
                      <span className="text-sm text-gray-500 font-bold">(You)</span>
                    </div>
                  )}
                </div>

                <div className="text-right">
                  <span className="inline-block bg-[#7f5112] text-white px-10 py-3 rounded-[20px] text-3xl font-black shadow-md min-w-[120px] text-center">
                    {player.score}
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        {/* Footer Info */}
        <div className="mt-12 text-center">
          <p className="text-gray-400 text-xs font-medium italic bg-gray-200/30 inline-block px-5 py-2 rounded-full">
            End of the page.
          </p>
        </div>

      </div>
    </div>
  )
}