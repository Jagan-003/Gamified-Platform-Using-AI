'use client'

import "bootstrap/dist/css/bootstrap.min.css"
import '@/app/globals.css'
import { AuthProvider } from '@/app/context/Authcontext'
import Navbar from '@/app/components/Navbar'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
     
      <body className="min-h-screen text-black">
        <AuthProvider>
          <div className="flex flex-col min-h-screen">
            <Navbar />
            
            
            <main className="flex-1 flex flex-col">
              {children}
            </main>
            
          </div>
        </AuthProvider>
      </body>
    </html>
  )
}