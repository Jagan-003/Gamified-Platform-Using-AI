'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function LogoutPage() {

  useEffect(() => {
    // ✅ Clear stored login info
    localStorage.removeItem("lexitamil_email")
    localStorage.removeItem("user") // Added this just in case you use "user" elsewhere too!
  }, [])

  return (
    <div className="min-h-screen bg-[#faf9f6] flex items-center justify-center p-4 font-sans bg-[ #FFFFE3]">
      <div className="w-full max-w-7xl mx-auto flex flex-col md:flex-row min-h-[85vh]">
        
        {/* --- LEFT: TEXT CONTENT --- */}
        <div className="flex-1 flex flex-col justify-center p-8 md:p-16 lg:p-24 text-left animate-fadeIn">
          
          
          {/* Main Heading */}
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-black mb-6 text-black leading-[1.1] tracking-tight">
            You've been<br />logged out.
          </h1>
          
          {/* Subtitle / Description */}
          <p className="text-gray-600 text-base md:text-lg mb-10 max-w-md leading-relaxed">
            LexiTamil-ஐ பார்வையிட்டதற்கு நன்றி. எப்போது வேண்டுமானாலும் திரும்பி வந்து கற்றுக்கொள்ளவும், விளையாடவும், புதியதை ஆராயவும். உங்களை மீண்டும் விரைவில் பார்க்க நாங்கள் ஆவலுடன் காத்திருக்கிறோம்!
          </p>

          {/* Button */}
          <Link
            href="/"
            className="px-8 py-4 rounded-full bg-black text-white font-semibold hover:bg-[#7f5112] transition-colors duration-300 w-max text-lg"
          >
            Go to Home
          </Link>

        </div>

        {/* --- RIGHT: IMAGE AREA --- */}
        <div className="flex-1 p-8 md:p-15 flex items-center justify-center animate-fadeIn">
          <div className="w-full h-[400px] md:h-full min-h-[500px] rounded-[40px] overflow-hidden relative shadow-2xl bg-gray-200">
            {/* Replace this src with your actual image path from the public folder */}
            <img 
              src="/Logout.png" 
              alt="Logout Background" 
              className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
            />
          </div>
        </div>

      </div>
    </div>
  )
}