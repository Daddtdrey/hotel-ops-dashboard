'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Plus, Trash2, CheckCircle, Clock, AlertCircle } from 'lucide-react'

// 1. Define what a "Task" looks like (TypeScript Safety)
interface Task {
  id: number
  task_description: string
  assigned_to: string
  priority: 'low' | 'normal' | 'urgent'
  status: 'pending' | 'in-progress' | 'completed'
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  
  // Form State (what the user is typing)
  const [newTaskDesc, setNewTaskDesc] = useState('')
  const [assignee, setAssignee] = useState('')
  const [priority, setPriority] = useState('normal')

  useEffect(() => {
    fetchTasks()
  }, [])

  // READ: Get tasks from DB
  const fetchTasks = async () => {
    const { data, error } = await supabase
      .from('staff_tasks')
      .select('*')
      .order('id', { ascending: false }) // Newest first
    
    if (error) console.error('Error fetching tasks:', error)
    else setTasks(data || [])
    setLoading(false)
  }

  // CREATE: Add a new task
  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault() // Stop page reload
    if (!newTaskDesc || !assignee) return

    const { error } = await supabase
      .from('staff_tasks')
      .insert([
        { 
          task_description: newTaskDesc, 
          assigned_to: assignee,
          priority: priority,
          status: 'pending' 
        }
      ])

    if (error) {
      alert('Error adding task')
    } else {
      // Clear form and refresh list
      setNewTaskDesc('')
      setAssignee('')
      fetchTasks()
    }
  }

  // UPDATE: Change status to 'completed'
  const markComplete = async (id: number) => {
    const { error } = await supabase
      .from('staff_tasks')
      .update({ status: 'completed' })
      .eq('id', id)

    if (error) alert('Error updating task')
    else fetchTasks()
  }

  // DELETE: Remove a task
  const deleteTask = async (id: number) => {
    if(!confirm('Are you sure you want to delete this task?')) return

    const { error } = await supabase
      .from('staff_tasks')
      .delete()
      .eq('id', id)

    if (error) alert('Error deleting task')
    else fetchTasks()
  }

  // Helper for priority colors
  const getPriorityColor = (p: string) => {
    if (p === 'urgent') return 'text-red-600 bg-red-100'
    if (p === 'normal') return 'text-blue-600 bg-blue-100'
    return 'text-gray-600 bg-gray-100'
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Staff Task Board</h1>

      {/* 1. The "Add Task" Form */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8">
        <h2 className="text-lg font-semibold mb-4 text-gray-700">Assign New Task</h2>
        <form onSubmit={handleAddTask} className="flex flex-col md:flex-row gap-4">
          <input 
            type="text" 
            placeholder="What needs to be done? (e.g. Clean Room 304)" 
            className="flex-1 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={newTaskDesc}
            onChange={(e) => setNewTaskDesc(e.target.value)}
          />
          <input 
            type="text" 
            placeholder="Assign to (e.g. Alice)" 
            className="w-full md:w-48 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
          />
          <select 
            className="p-3 border rounded-lg bg-white"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="normal">Normal</option>
            <option value="urgent">Urgent</option>
            <option value="low">Low</option>
          </select>
          <button 
            type="submit"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 flex items-center justify-center font-medium transition-colors"
          >
            <Plus size={20} className="mr-2" /> Assign
          </button>
        </form>
      </div>

      {/* 2. The Task List */}
      <div className="space-y-4">
        {loading ? <p>Loading tasks...</p> : tasks.map((task) => (
          <div 
            key={task.id} 
            className={`bg-white p-4 rounded-lg border shadow-sm flex flex-col md:flex-row items-center justify-between transition-all ${
              task.status === 'completed' ? 'opacity-60 bg-gray-50' : ''
            }`}
          >
            {/* Left Side: Info */}
            <div className="flex items-center gap-4 w-full md:w-auto mb-4 md:mb-0">
              <div className={`p-2 rounded-full ${task.status === 'completed' ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>
                {task.status === 'completed' ? <CheckCircle size={24} /> : <Clock size={24} />}
              </div>
              <div>
                <h3 className={`font-semibold text-lg ${task.status === 'completed' ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                  {task.task_description}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm text-gray-500">Assigned to: <strong>{task.assigned_to}</strong></span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getPriorityColor(task.priority)}`}>
                    {task.priority.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Side: Actions */}
            <div className="flex gap-3">
              {task.status !== 'completed' && (
                <button 
                  onClick={() => markComplete(task.id)}
                  className="px-4 py-2 text-sm font-medium text-green-700 bg-green-50 hover:bg-green-100 rounded-lg transition-colors border border-green-200"
                >
                  Mark Done
                </button>
              )}
              <button 
                onClick={() => deleteTask(task.id)}
                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        ))}
        
        {!loading && tasks.length === 0 && (
          <div className="text-center p-12 text-gray-400">
            <div className="flex justify-center mb-4"><CheckCircle size={48} className="opacity-20" /></div>
            <p>No active tasks. Good job team!</p>
          </div>
        )}
      </div>
    </div>
  )
}