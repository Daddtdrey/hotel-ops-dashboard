'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { AlertTriangle, CheckCircle, Search, MessageSquare } from 'lucide-react'

interface Complaint {
  id: number
  booking_id: number
  description: string
  severity: 'low' | 'medium' | 'high'
  is_resolved: boolean
  resolution_notes: string | null
  created_at: string
}

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'unresolved'>('unresolved')
  
  // State for the "Resolution" action
  const [resolvingId, setResolvingId] = useState<number | null>(null)
  const [resolutionText, setResolutionText] = useState('')

  useEffect(() => {
    fetchComplaints()
  }, [])

  const fetchComplaints = async () => {
    const { data, error } = await supabase
      .from('complaints')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) console.error('Error fetching complaints:', error)
    else setComplaints(data || [])
    setLoading(false)
  }

  const handleResolve = async (id: number) => {
    if (!resolutionText) return alert('Please explain how you resolved this issue.')

    const { error } = await supabase
      .from('complaints')
      .update({ 
        is_resolved: true,
        resolution_notes: resolutionText 
      })
      .eq('id', id)

    if (error) {
      alert('Error resolving complaint')
    } else {
      setResolvingId(null)
      setResolutionText('')
      fetchComplaints()
    }
  }

  // Filter the list based on the toggle
  const filteredComplaints = filter === 'all' 
    ? complaints 
    : complaints.filter(c => !c.is_resolved)

  const getSeverityColor = (s: string) => {
    if (s === 'high') return 'bg-red-100 text-red-700 border-red-200'
    if (s === 'medium') return 'bg-orange-100 text-orange-700 border-orange-200'
    return 'bg-blue-50 text-blue-700 border-blue-200'
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Guest Complaints Log</h1>
        
        {/* Filter Toggle */}
        <div className="bg-white p-1 rounded-lg border flex">
          <button 
            onClick={() => setFilter('unresolved')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${filter === 'unresolved' ? 'bg-red-100 text-red-700' : 'text-gray-500'}`}
          >
            Unresolved
          </button>
          <button 
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${filter === 'all' ? 'bg-gray-100 text-gray-800' : 'text-gray-500'}`}
          >
            All History
          </button>
        </div>
      </div>

      <div className="grid gap-4">
        {filteredComplaints.map((complaint) => (
          <div key={complaint.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex flex-col md:flex-row justify-between gap-4">
              
              {/* Left: Issue Details */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border uppercase ${getSeverityColor(complaint.severity)}`}>
                    {complaint.severity}
                  </span>
                  <span className="text-xs text-gray-400">
                    Booking #{complaint.booking_id} • {new Date(complaint.created_at).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <AlertTriangle size={18} className="text-gray-400" />
                  {complaint.description}
                </h3>
                
                {/* Show Resolution Note if resolved */}
                {complaint.is_resolved && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-100 text-sm">
                    <span className="font-semibold text-green-700 flex items-center gap-2 mb-1">
                      <CheckCircle size={14} /> Resolved
                    </span>
                    <p className="text-gray-600">"{complaint.resolution_notes}"</p>
                  </div>
                )}
              </div>

              {/* Right: Actions */}
              <div className="min-w-[300px]">
                {!complaint.is_resolved ? (
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <label className="block text-xs font-semibold text-blue-800 mb-2">
                      Resolution Notes
                    </label>
                    {resolvingId === complaint.id ? (
                      <div className="flex gap-2">
                         <input 
                          autoFocus
                          type="text" 
                          className="flex-1 text-sm p-2 border rounded"
                          placeholder="e.g. Moved guest to Room 202"
                          value={resolutionText}
                          onChange={(e) => setResolutionText(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleResolve(complaint.id)}
                        />
                        <button 
                          onClick={() => handleResolve(complaint.id)}
                          className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <button 
                        onClick={() => setResolvingId(complaint.id)}
                        className="w-full py-2 bg-white border border-blue-200 text-blue-600 rounded text-sm font-medium hover:bg-blue-100 transition-colors"
                      >
                        Resolve Issue
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-end text-green-600 opacity-50">
                    <CheckCircle size={32} />
                  </div>
                )}
              </div>

            </div>
          </div>
        ))}
        
        {!loading && filteredComplaints.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <MessageSquare size={48} className="mx-auto mb-4 opacity-20" />
            <p>No active complaints found.</p>
          </div>
        )}
      </div>
    </div>
  )
}