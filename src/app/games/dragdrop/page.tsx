'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import DragDropGame from '@/app/components/DragDrop'

export default function DragDropPage() {
  const router = useRouter()
  const [authorized, setAuthorized] = useState(false)

  useEffect(() => {
    const user = localStorage.getItem('user')   

    if (!user) {
      alert('Please login to play 🔒')
      router.replace('/login')
    } else {
      setAuthorized(true)
    }
  }, [router])

  if (!authorized) {
    return null
  }

  return <DragDropGame />
}