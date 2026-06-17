'use client'

import Link from 'next/link'
import { useAuth } from '@/app/context/Authcontext'

export default function ProfilePage() {
  const { user, isAuthenticated } = useAuth()


  if (!isAuthenticated) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center animate-fadeIn signup-page">
        <h2 className="text-2xl font-bold mb-4">
          Please log in to view your profile
        </h2>
        <Link
          href="/login"
          className="px-6 py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition"
        >
          Login
        </Link>
      </div>
    )
  }

 
  return (
    <div className="max-w-5xl mx-auto px-4 mt-8 animate-fadeIn">
      <h2 className="text-3xl font-bold text-center mb-8">
        👤 Your Profile
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personal Info */}
        <div className="bg-white shadow-lg rounded-2xl p-6">
          <h3 className="text-xl font-semibold mb-4">
            Personal Info
          </h3>
          <p className="mb-2">
            <span className="font-semibold">Username:</span>{' '}
            {user?.username || user?.name}
          </p>
          <p className="mb-2">
            <span className="font-semibold">Email:</span>{' '}
            {user?.email}
          </p>
          <p>
            <span className="font-semibold">Member since:</span>{' '}
            {user?.joinedDate}
          </p>
        </div>

        {/* Learning Stats */}
        <div className="bg-white shadow-lg rounded-2xl p-6">
          <h3 className="text-xl font-semibold mb-4">
            Learning Stats
          </h3>
          <p className="mb-2">
            <span className="font-semibold">Games Played:</span> 0
          </p>
          <p className="mb-2">
            <span className="font-semibold">Total Score:</span> 0
          </p>
          <p className="mb-4">
            <span className="font-semibold">Current Level:</span> Beginner
          </p>

          <Link
            href="/games"
            className="block text-center px-6 py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition"
          >
            🎮 Continue Learning
          </Link>
        </div>
      </div>
    </div>
  )
}
