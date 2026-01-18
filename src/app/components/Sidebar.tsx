'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, DollarSign, CheckSquare, MessageSquare } from 'lucide-react'

export default function Sidebar() {
  const pathname = usePathname()

  const navItems = [
    { name: 'Occupancy', href: '/', icon: LayoutDashboard },
    { name: 'Revenue', href: '/revenue', icon: DollarSign },
    { name: 'Staff Tasks', href: '/tasks', icon: CheckSquare },
    { name: 'Complaints', href: '/complaints', icon: MessageSquare },
  ]

  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen flex flex-col p-4 fixed left-0 top-0">
      <div className="mb-8 p-2">
        <h1 className="text-2xl font-bold text-blue-400">HotelOps</h1>
        <p className="text-xs text-gray-400">Manager Dashboard</p>
      </div>
      
      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                isActive 
                  ? 'bg-blue-600 text-white' 
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-gray-800 text-xs text-gray-500">
        Logged in as Admin
      </div>
    </aside>
  )
}