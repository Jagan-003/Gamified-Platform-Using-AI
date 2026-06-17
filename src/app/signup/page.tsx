"use client"

import { useState } from "react"
import { Container, Row, Col, Form, Button, Alert } from "react-bootstrap"
import Link from "next/link"
import { useRouter } from "next/navigation"
import "../styles/auth.css"

export default function SignupPage() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  })

  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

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

  const isEmailValid = formData.email.includes('@') && formData.email.includes('.');
  const strength = getPasswordStrength(formData.password);
  const isMatch = formData.password !== "" && formData.password === formData.confirmPassword;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.message || "Signup failed")
        return
      }
      router.push("/login")
    } catch {
      setError("Server error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="position-relative min-vh-100 overflow-hidden flex items-center justify-center" style={{ backgroundColor: "#D4D4D4" }}>
      
      {/* Background Letters */}
      <div className="floating-bg absolute inset-0 z-0">
        {tamilLetters.map((letter, index) => (
          <span key={index} className={`floating-letter letter-${index + 1}`}>{letter}</span>
        ))}
      </div>

      {/* 🐒 Monkey - Top Left */}
      <img 
        src="/monkey.png" 
        alt="Monkey" 
        className="absolute top-0 left-0 w-32 md:w-48 animate-monkey-pop z-20 pointer-events-none drop-shadow-xl " width={1000} height={2000} 

      />

      {/* 🐘 Elephant - Bottom Right */}
      <img 
        src="/elephant.png" 
        alt="Elephant" 
        className="absolute bottom-0 right-0 w-40 md:w-64 animate-elephant-slide z-20 pointer-events-none drop-shadow-xl"
      />

      <Container className="position-relative" style={{ zIndex: 10 }}>
        <Row className="justify-content-center mt-5">
          <Col md={6} lg={4}>
            <div className="auth-container fade-in bg-white p-10 rounded-4 shadow border border-light">
              <div className="text-center mb-6">
                <h2>Ready to Learn & Play?</h2>
                <p className="text-muted">Begin your Tamil learning adventure today!</p>
              </div>

              {error && <Alert variant="danger">{error}</Alert>}

              <Form onSubmit={handleSubmit}>
                {/* USERNAME */}
                <Form.Group className="mb-3 form-group-animated" style={{ color: "black" }}>
                  <Form.Label className="d-flex align-items-center gap-2 mb-1 ">
                    <img src="/avatar.png" alt="Username" width="18" height="18" /> Username
                  </Form.Label>
                  <div className="position-relative">
                    <Form.Control
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      onFocus={playFocusSound}
                      required
                      className="input-highlight focus-indigo"
                    />
                    {formData.username.length > 2 && (
                       <span className="success-tick" style={{ position: "absolute", right: "12px", top: "50%", fontSize: "16px" }}>✅</span>
                    )}
                  </div>
                </Form.Group>

                {/* EMAIL */}
                <Form.Group className="mb-3 form-group-animated" style={{ color: "black" }}>
                  <Form.Label className="d-flex align-items-center gap-2 mb-1">
                    <img src="/email.png" alt="Email" width="18" height="18" /> Email
                  </Form.Label>
                  <div className="position-relative">
                    <Form.Control
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      onFocus={playFocusSound}
                      required
                      className="input-highlight focus-indigo"
                    />
                    {isEmailValid && (
                       <span className="success-tick" style={{ position: "absolute", right: "12px", top: "50%", fontSize: "16px" }}>✅</span>
                    )}
                  </div>
                </Form.Group>

                {/* PASSWORD */}
                <Form.Group className="mb-3 form-group-animated" style={{ color: "black" }}>
                  <Form.Label className="d-flex align-items-center gap-2 mb-1">
                    <img src="/padlock.png" alt="Lock" width="18" height="18" /> Password
                  </Form.Label>
                  <div className="position-relative">
                    <Form.Control
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      onFocus={playFocusSound}
                      required
                      className="input-highlight focus-indigo"
                    />
                   
                    <span
                      onClick={() => setShowPassword(!showPassword)}
                      style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", cursor: "pointer", fontSize: "18px" }}
                    >
                      {showPassword ? <img src="/eye.png" alt="Hide" width="18" height="18" /> : <img src="/visible.png" alt="Show" width="18" height="18" />}
                    </span>
                  </div>
                  {formData.password.length > 0 && (
                    <div className="mt-2 h-1 w-100 bg-light rounded-pill overflow-hidden" style={{ height: '4px' }}>
                      <div 
                        className="h-100 transition-all" 
                        style={{ 
                          width: `${strength}%`, 
                          backgroundColor: strength <= 33 ? '#ef4444' : strength <= 66 ? '#f59e0b' : '#10b981',
                          transition: 'width 0.3s ease-out, background-color 0.3s ease'
                        }}
                      />
                    </div>
                  )}
                </Form.Group>

                {/* CONFIRM PASSWORD */}
                <Form.Group className="mb-4 form-group-animated" style={{ color: "black" }}>
                  <Form.Label className="d-flex align-items-center gap-2 mb-1">
                    <img src="/approve.png" alt="Lock" width="18" height="18" /> Confirm Password
                  </Form.Label>
                  <div className="position-relative">
                    <Form.Control
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      onFocus={playFocusSound}
                      required
                      className="input-highlight focus-indigo"
                    />
                    {isMatch && (
                      <span className="success-tick" style={{ position: "absolute", right: "40px", top: "50%", fontSize: "16px" }}>✅</span>
                    )}
                    <span
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", cursor: "pointer", fontSize: "18px" }}
                    >
                      {showConfirmPassword ? <img src="/eye.png" alt="Hide" width="18" height="18" /> : <img src="/visible.png" alt="Show" width="18" height="18" />}
                    </span>
                  </div>
                </Form.Group>

                <Button
                  type="submit"
                  variant="success"
                  className="w-100 mb-3 rounded-pill fw-bold bubble-btn border-0 py-2"
                  style={{ backgroundColor: "#28a745" }}
                  disabled={loading}
                >
                  {loading ? "Creating Account..." : "Create Account"}
                </Button>

                <div className="text-center">
                  <p className="text-muted">
                    Already have an account? <Link href="/login" className="fw-bold text-decoration-none" style={{ color: '#7f5112' }}>Login here</Link>
                  </p>
                </div>
              </Form>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  )
}