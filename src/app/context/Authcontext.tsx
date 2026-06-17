'use client'

import { createContext, useContext, useEffect, useState } from 'react'

type User = {
  username?: string
  name?: string
  email?: string
  joinedDate?: string
}

type AuthContextType = {
  user: User | null
  isAuthenticated: boolean
  login: (user: User) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // 🔥 RESTORE LOGIN ON PAGE LOAD
  useEffect(() => {
    const stored = localStorage.getItem('lexitamil_user')
    if (stored) {
      const parsed = JSON.parse(stored)
      setUser(parsed)
      setIsAuthenticated(true)
    }
  }, [])

  const login = (userData: User) => {
    localStorage.setItem('lexitamil_user', JSON.stringify(userData))
    setUser(userData)
    setIsAuthenticated(true)
  }

  const logout = () => {
    localStorage.removeItem('lexitamil_user')
    setUser(null)
    setIsAuthenticated(false)
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
