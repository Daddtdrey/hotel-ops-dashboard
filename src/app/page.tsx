'use client'
import { useEffect, useState } from 'react'
import { supabase } from './lib/supabaseClient'
import { Users, Home, Brush, AlertCircle } from 'lucide-react'

interface Room {
  id: number
  room_number: string
  type: string
  price_per_night: number
  status: 'available' | 'occupied' | 'maintenance'
  is_clean: boolean
}

export default function OccupancyPage() {
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchRooms()
  }, [])

  const fetchRooms = async () => {
    const { data, error } = await supabase
      .from('rooms')
      .select('*')
      .order('room_number', { ascending: true })
    
    if (error) console.error('Error:', error)
    else setRooms(data || [])
    setLoading(false)
  }

  // The "Quick Action" to mark a room clean/dirty
  const toggleCleanStatus = async (room: Room) => {
    // Optimistic Update (update UI immediately before waiting for DB)
    const newStatus = !room.is_clean
    setRooms(rooms.map(r => r.id === room.id ? { ...r, is_clean: newStatus } : r))

    const { error } = await supabase
      .from('rooms')
      .update({ is_clean: newStatus })
      .eq('id', room.id)

    if (error) {
      alert('Failed to update status')
      fetchRooms() // Revert if failed
    }
  }

  // Calculate Summary Stats
  const totalRooms = rooms.length
  const occupied = rooms.filter(r => r.status === 'occupied').length
  const dirty = rooms.filter(r => !r.is_clean).length
  const occupancyRate = totalRooms > 0 ? Math.round((occupied / totalRooms) * 100) : 0

  // Filter Logic
  const filteredRooms = filter === 'all' 
    ? rooms 
    : filter === 'clean' 
      ? rooms.filter(r => !r.is_clean) // Show dirty rooms
      : rooms.filter(r => r.status === filter)

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Live Occupancy</h1>
          <p className="text-gray-500 text-sm mt-1">Real-time room status monitoring</p>
        </div>
        
        {/* Quick Filter Tabs */}
        <div className="flex bg-white p-1 rounded-lg border shadow-sm">
          {['all', 'occupied', 'available', 'clean'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-md text-sm font-medium capitalize transition-colors ${
                filter === f ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              {f === 'clean' ? 'Needs Cleaning' : f}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Home} label="Total Rooms" value={totalRooms} color="blue" />
        <StatCard icon={Users} label="Occupied" value={occupied} sub={`${occupancyRate}% Full`} color="purple" />
        <StatCard icon={Brush} label="Needs Cleaning" value={dirty} color="yellow" />
        <StatCard icon={AlertCircle} label="Maintenance" value={rooms.filter(r => r.status === 'maintenance').length} color="red" />
      </div>

      {/* The Room Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {filteredRooms.map((room) => (
          <div 
            key={room.id} 
            className={`relative p-5 rounded-xl border-2 transition-all hover:shadow-md ${
              room.status === 'occupied' 
                ? 'bg-red-50 border-red-100' 
                : room.status === 'maintenance'
                  ? 'bg-gray-100 border-gray-200 opacity-75'
                  : 'bg-white border-green-100'
            }`}
          >
            {/* Header: Room Number & Type */}
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-800">{room.room_number}</h3>
                <span className="text-xs font-medium text-gray-500 uppercase">{room.type}</span>
              </div>
              <StatusBadge status={room.status} />
            </div>

            {/* Price Tag */}
            <div className="mb-4">
              <span className="text-lg font-bold text-gray-700">${room.price_per_night}</span>
              <span className="text-xs text-gray-400"> / night</span>
            </div>

            {/* Footer: Cleaning Toggle */}
            <div className="pt-4 border-t border-gray-200/50 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${room.is_clean ? 'bg-green-500' : 'bg-yellow-500'}`} />
                <span className="text-xs font-medium text-gray-600">
                  {room.is_clean ? 'Clean' : 'Dirty'}
                </span>
              </div>
              
              <button
                onClick={() => toggleCleanStatus(room)}
                className={`p-2 rounded-lg transition-colors ${
                  room.is_clean 
                    ? 'text-gray-300 hover:text-yellow-600 hover:bg-yellow-50' 
                    : 'text-yellow-600 bg-yellow-100 hover:bg-yellow-200'
                }`}
                title={room.is_clean ? "Mark as Dirty" : "Mark as Clean"}
              >
                <Brush size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Sub-components for cleaner code
function StatCard({ icon: Icon, label, value, sub, color }: any) {
  const colors: any = {
    blue: 'bg-blue-50 text-blue-600',
    purple: 'bg-purple-50 text-purple-600',
    yellow: 'bg-yellow-50 text-yellow-600',
    red: 'bg-red-50 text-red-600',
  }
  
  return (
    <div className="bg-white p-4 rounded-xl border shadow-sm flex items-center gap-4">
      <div className={`p-3 rounded-lg ${colors[color]}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-xs text-gray-500 font-medium">{label}</p>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-gray-800">{value}</span>
          {sub && <span className="text-xs text-gray-400">{sub}</span>}
        </div>
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles = {
    available: 'bg-green-100 text-green-700',
    occupied: 'bg-red-100 text-red-700',
    maintenance: 'bg-gray-200 text-gray-700',
  }
  return (
    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${styles[status as keyof typeof styles]}`}>
      {status}
    </span>
  )
}