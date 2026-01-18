'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { DollarSign, TrendingUp, CreditCard } from 'lucide-react'

export default function RevenuePage() {
  const [loading, setLoading] = useState(true)
  const [totalRevenue, setTotalRevenue] = useState(0)
  const [totalBookings, setTotalBookings] = useState(0)
  const [chartData, setChartData] = useState<any[]>([])

  useEffect(() => {
    fetchRevenueData()
  }, [])

  const fetchRevenueData = async () => {
    // 1. Get all bookings that are actually PAID
    const { data: bookings, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('payment_status', 'paid') 

    if (error) {
      console.error('Error fetching revenue:', error)
      setLoading(false)
      return
    }

    if (bookings) {
      // 2. Calculate Total Revenue (The Big Number)
      // reduce() loops through the array and adds up the 'total_amount'
      const total = bookings.reduce((sum, booking) => sum + Number(booking.total_amount), 0)
      setTotalRevenue(total)
      setTotalBookings(bookings.length)

      // 3. Prepare Data for the Chart (Group by Month)
      // We want to turn the data into: [{ name: 'Oct', amount: 400 }, { name: 'Nov', amount: 1000 }]
      const monthlyData: Record<string, number> = {}

      bookings.forEach((booking) => {
        const date = new Date(booking.check_in_date)
        // Get month name (e.g., "Oct")
        const month = date.toLocaleString('default', { month: 'short' })
        
        if (monthlyData[month]) {
          monthlyData[month] += Number(booking.total_amount)
        } else {
          monthlyData[month] = Number(booking.total_amount)
        }
      })

      // Convert the object back to an array for Recharts
      const formattedChartData = Object.keys(monthlyData).map(key => ({
        name: key,
        amount: monthlyData[key]
      }))

      setChartData(formattedChartData)
    }
    setLoading(false)
  }

  if (loading) return <div className="p-8">Calculating financials...</div>

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Revenue Reports</h1>

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Card 1: Total Revenue */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 bg-green-100 rounded-full mr-4">
            <DollarSign className="text-green-600" size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Revenue</p>
            <h3 className="text-2xl font-bold text-gray-800">${totalRevenue.toLocaleString()}</h3>
          </div>
        </div>

        {/* Card 2: Total Transactions */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 bg-blue-100 rounded-full mr-4">
            <CreditCard className="text-blue-600" size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Paid Bookings</p>
            <h3 className="text-2xl font-bold text-gray-800">{totalBookings}</h3>
          </div>
        </div>

        {/* Card 3: Average Ticket */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 bg-purple-100 rounded-full mr-4">
            <TrendingUp className="text-purple-600" size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Avg. Revenue per Guest</p>
            <h3 className="text-2xl font-bold text-gray-800">
              ${totalBookings > 0 ? (totalRevenue / totalBookings).toFixed(0) : 0}
            </h3>
          </div>
        </div>
      </div>

      {/* The Chart Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-lg font-semibold mb-4 text-gray-700">Monthly Performance</h2>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis />
             <Tooltip 
  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
  // We change (value: number) to (value: any) or (value: number | string | undefined)
  // 'any' is the quickest fix here to satisfy the library's complex types.
  formatter={(value: any) => [`$${value}`, 'Revenue']}
/>
              <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={50} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}