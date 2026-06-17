"use client"

import { useState, FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import "../styles/auth.css"
import { Form } from "react-bootstrap"

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const router = useRouter()

  const tamilLetters = [
    "அ","ஆ","இ","ஈ","உ","ஊ","எ","ஏ","ஐ","ஒ","ஓ","ஔ",
    "க","ங","ச","ஞ","ட","ண","த","ந","ப","ம",
    "ய","ர","ல","வ","ழ","ள","ற","ன"
  ]

  const playFocusSound = () => {
    const audio = new Audio('/pop.mp3');
    audio.volume = 1.0;
    audio.play().catch(() => {}); 
  }

  const getPasswordStrength = (pass: string) => {
    let score = 0;
    if (pass.length > 5) score += 33;
    if (pass.match(/[A-Z]/)) score += 33;
    if (pass.match(/[0-9!@#$%^&*]/)) score += 34;
    return score;
  }
  const strength = getPasswordStrength(password);

  const isEmailValid = email.includes('@') && email.includes('.');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Login failed')
        return
      }

      localStorage.setItem("lexitamil_email", data.user.email)
      localStorage.setItem("user", JSON.stringify({ username: data.user.username }))
      router.push('/')

    } catch {
      setError('Server error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative w-full min-h-screen flex items-center justify-center px-4 overflow-hidden bg-[#d4d4d4]">
      
      {/* Background Letters */}
      <div className="floating-bg">
        {tamilLetters.map((letter, index) => (
          <span key={index} className={`floating-letter letter-${index + 1}`}>{letter}</span>
        ))}
      </div>

      {/* 🐒 Monkey - Top Left */}
      <img 
        src="/monkey.png" 
        alt="Monkey" 
        className="absolute top-0 left-0 w-45 md:w-50 animate-monkey-pop z-20 pointer-events-none drop-shadow-xl mt--2"
      />

      {/* 🐘 Elephant - Bottom Right */}
      <img 
        src="/elephant.png" 
        alt="Elephant" 
        className="absolute bottom-0 right-0 w-40 md:w-64 animate-elephant-slide z-20 pointer-events-none drop-shadow-xl"
      />

      {/* Main Login Form */}
      <div className="relative z-10 w-full max-w-md bg-white shadow-xl rounded-2xl p-8 animate-fadeIn">
        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold mb-2 text-black">Great to See You Again!</h2>
          <p className="text-black">Login to continue your Tamil learning fun!</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-100 text-red-700 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* EMAIL */}
          <Form.Group className="mb-3 form-group-animated" style={{ color: "black" }}>
            <Form.Label className="d-flex align-items-center gap-2 mb-1 text-sm"  style={{ fontSize: "15px" }}>
              <img src="/email.png" alt="Email" width="18" height="18" /> Email
            </Form.Label>
            <div className="position-relative">
              <Form.Control
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={playFocusSound}
                required
                className="input-highlight focus-indigo rounded-xl py-2 pr-10"
              />
              
            </div>
          </Form.Group>

          {/* PASSWORD */}
          <Form.Group className="mb-4 form-group-animated" style={{ color: "black" }}>
            <Form.Label className="d-flex align-items-center gap-2 mb-1 text-sm"  style={{ fontSize: "15px" }}>
              <img src="/padlock.png" alt="Lock" width="18" height="18" /> Password
            </Form.Label>
            <div className="position-relative">
              <Form.Control
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={playFocusSound}
                required
                className="input-highlight focus-indigo rounded-xl py-2 pr-12"
              />
              <span
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", cursor: "pointer", fontSize: "18px" }}
              >
                {showPassword ? <img src="/eye.png" alt="Hide" width="18" height="18" /> : <img src="/visible.png" alt="Show" width="18" height="18" />}
              </span>
            </div>
            
          </Form.Group>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#7f5112] text-white font-semibold disabled:opacity-60 bubble-btn"
          >
            {loading ? 'Signing In...' : 'Login Now'}
          </button>
        </form>

        <div className="text-center mt-6 text-sm text-gray-600">
          Don't have an account? <Link href="/signup" className="font-semibold text-[#7f5112]">Sign up Now</Link>
        </div>
      </div>
    </div>
  )
}