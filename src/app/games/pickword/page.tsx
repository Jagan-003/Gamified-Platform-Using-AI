'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import PickWordGame from '@/app/components/Pickword'

export default function PickWordPage() {
  const router = useRouter()

  useEffect(() => {
    const user = localStorage.getItem('user')   
    if (!user) {
      alert('Please login to play 🔒')
      router.replace('/login')
    }
  }, [router])

  if (!localStorage.getItem('user')) { 
    return null
  }

  return <PickWordGame />
}