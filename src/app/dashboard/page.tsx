'use client'

import { useEffect, useState, useMemo } from "react"

// Translation map for the game names from English DB to single-word Tamil
const gameTranslations: Record<string, string> = {
  "ErrorSpot": "பிழைகாண்",
  "PickWord": "சொற்தேர்வு",
  "DragDrop": "இழுத்துவை",
  "SpeakGame": "பேச்சு",
  "Speak Game": "பேச்சு"
}

export default function Dashboard() {
  const [data, setData] = useState<any>(null)
  
  const getTodayString = () => {
    const now = new Date()
    const offset = now.getTimezoneOffset()
    const localDate = new Date(now.getTime() - (offset * 60 * 1000))
    return localDate.toISOString().split('T')[0]
  }

  const [selectedDate, setSelectedDate] = useState<string>(getTodayString())

  useEffect(() => {
    const storedUser = localStorage.getItem("user")

    if (!storedUser) {
      console.log("User not found in localStorage")
      return
    }

    const user = JSON.parse(storedUser)

    fetch(`http://127.0.0.1:5000/api/dashboard/${user.username}`)
      .then(res => res.json())
      .then(setData)
  }, [])

  const filteredGames = useMemo(() => {
    if (!data || !data.games) return []
    return data.games.filter((g: any) => g.date === selectedDate)
  }, [data, selectedDate])

  const dailyTotalScore = useMemo(() => {
    return filteredGames.reduce((sum: number, g: any) => sum + g.score, 0)
  }, [filteredGames])

  const formattedDisplayDate = useMemo(() => {
    const dateObj = new Date(selectedDate + 'T00:00:00')
    return dateObj.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }, [selectedDate])

  if (!data) {
    return (
      <div className="min-h-screen bg-[#f5efe6] flex items-start justify-center pt-28 pb-12 px-4">
        <div className="w-full max-w-4xl bg-white p-8 rounded-2xl shadow-lg text-center flex items-center justify-center min-h-[300px]">
          <p className="text-xl font-bold text-gray-500 animate-pulse">
            Loading dashboard...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f5efe6] flex items-start justify-center pt-28 pb-12 px-4">
      
      <div className="w-full max-w-4xl bg-white p-8 rounded-2xl shadow-lg overflow-x-auto border-t-[6px] border-[#7f5112]">
        
        <div className="flex flex-col items-center justify-center mb-10 gap-6 text-center">
          
          <h2 className="text-3xl font-bold text-[#2e2d42]">
            ✍🏻 எனது விளையாட்டுத் தரவுப்பலகை
          </h2>

          <div className="flex flex-col items-center">
            <label htmlFor="date-picker" className="text-sm font-semibold text-gray-500 mb-2">
              தேதியைத் தேர்ந்தெடுக்கவும்:
            </label>
            <input 
              id="date-picker"
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-6 py-2 border-2 border-gray-200 rounded-lg outline-none focus:border-indigo-500 font-bold text-gray-700 cursor-pointer shadow-sm transition-colors text-center"
              max={getTodayString()} 
            />
          </div>

        </div>

        <div className="flex flex-col md:flex-row items-center gap-4 mb-8 bg-orange-50 p-6 rounded-xl border border-orange-100 shadow-inner">
          <div className="text-center md:text-left flex-1">
            <p className="text-gray-500 font-bold mb-1 uppercase tracking-wide text-sm">
              {selectedDate === getTodayString() ? "இன்றைய மதிப்பெண்" : "இதற்கான மதிப்பெண்"}
            </p>
            <p className="text-xl font-black text-[#7f5112]">
              {formattedDisplayDate}
            </p>
          </div>
          <div className="text-5xl font-black text-indigo-600 bg-white px-6 py-4 rounded-xl shadow-sm border border-gray-100">
            {dailyTotalScore} <span className="text-lg text-gray-400 font-bold">pts</span>
          </div>
        </div>

        {filteredGames.length > 0 ? (
          <table className="w-full text-center border-collapse">
            <thead>
              <tr className="bg-[#7f5112] text-white">
                <th className="p-4 rounded-tl-xl font-semibold">விளையாட்டு வகை</th>
                <th className="p-4 font-semibold">மதிப்பெண்</th>
                {/* Moved rounded-tr-xl to the Time column since it is now the last one */}
                <th className="p-4 rounded-tr-xl font-semibold">நேரம்</th>
              </tr>
            </thead>
            <tbody>
              {filteredGames.map((g: any, i: number) => {
                const displayGameName = gameTranslations[g.game] || g.game;

                return (
                  <tr key={i} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-bold text-gray-800">{displayGameName}</td>
                    <td className="p-4 font-black text-indigo-600 text-lg">+{g.score}</td>
                    <td className="p-4 text-gray-500 font-medium">{g.time}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ) : (
          <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
            <p className="text-2xl mb-2">📭</p>
            <p className="text-gray-500 font-semibold text-lg">இந்தத் தேதியில் விளையாட்டுகள் எதுவும் விளையாடப்படவில்லை.</p>
            {selectedDate === getTodayString() && (
              <p className="text-indigo-500 mt-2 text-sm">புள்ளிகளைப் பெற இப்போதே விளையாடுங்கள்!</p>
            )}
          </div>
        )}

      </div>
    </div>
  )
}