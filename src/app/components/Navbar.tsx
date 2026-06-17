'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'

export default function Navbar() {
  const [username, setUsername] = useState<string | null>(null)
  const [dropdownOpen, setDropdownOpen] = useState(false)

  const router = useRouter()
  const pathname = usePathname()

  
  const navLink = "px-4 py-2 rounded-full border-2 border-transparent hover:border-indigo-900 text-indigo-900 font-extrabold hover:text-indigo-700 transition-all duration-300 no-underline text-lg drop-shadow-sm"

  /* 🔄 Sync navbar with localStorage */
  useEffect(() => {
    const storedUser = localStorage.getItem("user")  
    if (storedUser) {
      const user = JSON.parse(storedUser)            
      setUsername(user.username)                     
    } else {
      setUsername(null)                              
    }
  }, [pathname])

  const logout = () => {
    localStorage.removeItem("user")                   
    localStorage.removeItem("lexitamil_email")
    setUsername(null)
    setDropdownOpen(false)
    router.push('/logout')
  }

  const lockClick = () => {
    alert("Please login to access this 🔒")
  }

  return (
    <div className="fixed top-6 left-0 right-0 z-50 px-4 flex justify-center">
      <nav className="w-full max-w-5xl bg-white/30 backdrop-blur-lg border border-white/50 rounded-full px-6 py-3 flex justify-between items-center shadow-lg">
        
        {/* LOGO */}
        <Link href="/" className="text-3xl font-black text-indigo-950 tracking-wide no-underline drop-shadow-md px-2">
          LexiTamil
        </Link>

        
        <div className="hidden md:flex gap-4 items-center">
          <Link href="/games" className={navLink}>Games</Link>
          <Link href="/dictionary" className={navLink}>Dictionary</Link>

          {username ? (
            <>
              <Link href="/leaderboard" className={navLink}>
                Leaderboard
              </Link>

              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="bg-indigo-900 text-white px-5 py-2 rounded-4xl font-bold hover:bg-indigo-800 transition-all duration-300 shadow-md border-transparent hover:border-purple-400"
                >
                  {username}
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-3 bg-white/95 backdrop-blur-xl border border-white/50 text-indigo-950 rounded-xl shadow-2xl min-w-[150px] overflow-hidden font-bold">
                    <Link href="/profile" className="block px-4 py-3 hover:bg-indigo-50 transition-colors">
                      Profile
                    </Link>
                    <Link href="/dashboard" className="block px-4 py-3 hover:bg-indigo-50 transition-colors">
                      Dashboard
                    </Link>
                    <button
                      onClick={logout}
                      className="block w-full text-left px-4 py-3 hover:bg-red-50 text-red-600 font-bold transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link href = "#" className={navLink}>
                Leaderboard
              </Link>

              <Link href="/login" className="bg-indigo-900 text-white px-6 py-2 rounded-full font-bold hover:bg-indigo-800 transition-all duration-300 shadow-md no-underline border-2 border-transparent hover:border-purple-400">
              Login</Link>

            
              <Link
                href="/signup"
                className="bg-indigo-900 text-white px-6 py-2 rounded-full font-bold hover:bg-indigo-800 transition-all duration-300 shadow-md no-underline border-2 border-transparent hover:border-purple-400"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </nav>
    </div>
  )
}