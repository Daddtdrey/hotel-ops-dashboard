import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Sidebar from './components/Sidebar'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Hotel Operations Dashboard',
  description: 'Manage rooms, staff, and revenue.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="flex">
          {/* 1. The Fixed Sidebar */}
          <Sidebar />
          
          {/* 2. The Main Content Area */}
          {/* We add ml-64 (margin-left) to push content away from the fixed sidebar */}
          <main className="flex-1 ml-64 bg-gray-100 min-h-screen">
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}