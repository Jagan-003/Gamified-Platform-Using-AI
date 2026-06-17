'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import SpeakGame from '@/app/components/SpeakGame'

export default function SpeakPage(){

 const router = useRouter()
 const [ok,setOk] = useState(false)

 useEffect(()=>{

   const user = localStorage.getItem("user")

   if(!user){
     alert("Login first 🔒")
     router.replace("/login")
   }
   else{
     setOk(true)
   }

 },[])

 if(!ok) return null

 return <SpeakGame/>

}