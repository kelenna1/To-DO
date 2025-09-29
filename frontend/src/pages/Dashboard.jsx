import { useEffect, useState } from 'react'
import { fetchTodos, createTodo, updateTodo, deleteTodo, logout } from '../api'
import { Link, useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [newPriority, setNewPriority] = useState('MEDIUM')
  const [newDue, setNewDue] = useState('')
  const [filters, setFilters] = useState({
    hide_completed: false,
    search: '',
    due_today: false,
    overdue: false,
    high_priority: false,
    priority: '',
    ordering: '-created_at',
  })
  const [count, setCount] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    if (window.lucide?.createIcons) {
      window.lucide.createIcons()
    }
  })

  async function load() {
    setLoading(true)
    setError('')
    try {
      const data = await fetchTodos({
        search: filters.search || undefined,
        hide_completed: filters.hide_completed || undefined,
        due_today: filters.due_today || undefined,
        overdue: filters.overdue || undefined,
        high_priority: filters.high_priority || undefined,
        priority: filters.priority || undefined,
        ordering: filters.ordering || undefined,
      })
      setItems(data.results || data || [])
      setCount(data.count ?? (data.results ? data.results.length : (data.length || 0)))
    } catch (e) {
      setError('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [filters.hide_completed, filters.due_today, filters.overdue, filters.high_priority, filters.priority, filters.ordering])

  async function addItem() {
    if (!newTitle.trim()) return
    const payload = { title: newTitle.trim() }
    if (newDesc.trim()) payload.description = newDesc.trim()
    if (newPriority) payload.priority = newPriority
    if (newDue) payload.due_date = new Date(newDue).toISOString()
    const created = await createTodo(payload)
    setItems((prev) => [created, ...prev])
    setNewTitle('')
    setNewDesc('')
    setNewPriority('MEDIUM')
    setNewDue('')
  }

  async function toggleComplete(item) {
    const updated = await updateTodo(item.id, { completed: !item.completed })
    setItems((prev) => prev.map((t) => (t.id === item.id ? updated : t)))
  }

  async function removeItem(id) {
    await deleteTodo(id)
    setItems((prev) => prev.filter((t) => t.id !== id))
  }

  function handleLogout() {
    logout()
    navigate('/login')
  }

  // Derived client-side stats
  const completedCount = items.filter((t) => t.completed).length
  const pendingCount = items.filter((t) => !t.completed).length
  const highPriorityCount = items.filter((t) => String(t.priority).toUpperCase() === 'HIGH').length
  const todayStr = new Date().toDateString()
  const dueTodayCount = items.filter((t) => t.due_date && new Date(t.due_date).toDateString() === todayStr && !t.completed).length
  const totalForProgress = items.length || 0
  const completionPct = totalForProgress ? Math.round((completedCount / totalForProgress) * 100) : 0

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <div className="container max-w-6xl mx-auto py-8 px-4">
        <div className="space-y-4 mb-8">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gradient-primary">My Tasks</h1>
              <p className="text-slate-600 mt-1">Showing {items.length} of {count} tasks</p>
            </div>
            <div className="flex items-center gap-2">
              <button className="btn-outline relative" onClick={() => setFilters((f) => ({ ...f, _showFilters: !f._showFilters }))}>
                <i data-lucide="filter" className="w-4 h-4 mr-2"></i>
                Filters
                <span className="badge badge-secondary ml-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">{[filters.priority && 1, filters.due_today && 1, filters.overdue && 1, filters.high_priority && 1].filter(Boolean).length || 0}</span>
              </button>
              <button className="btn-primary" onClick={() => setFilters((f) => ({ ...f, hide_completed: !f.hide_completed }))}>
                <i data-lucide="check-square" className="w-4 h-4 mr-2"></i>
                {filters.hide_completed ? 'Show Completed' : 'Hide Completed'}
              </button>
              <button className="btn-outline" onClick={handleLogout}>Logout</button>
            </div>
          </div>

          <div className="relative">
            <i data-lucide="search" className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-500"></i>
            <input type="text" placeholder="Search tasks..." className="input-field pl-10 h-12 w-full" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') load() }} />
          </div>

          {filters._showFilters !== false && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 card-gradient rounded-lg animate-fade-in">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Priority</label>
                <select className="input-field w-full" value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>
                  <option value="">All</option>
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Quick Filters</label>
                <div className="flex gap-2">
                  <button className="btn-outline" onClick={() => setFilters((f) => ({ ...f, due_today: !f.due_today }))}>{filters.due_today ? 'All Days' : 'Due Today'}</button>
                  <button className="btn-outline" onClick={() => setFilters((f) => ({ ...f, overdue: !f.overdue }))}>{filters.overdue ? 'All' : 'Overdue'}</button>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Sort by</label>
                <select className="input-field w-full" value={filters.ordering} onChange={(e) => setFilters({ ...filters, ordering: e.target.value })}>
                  <option value="-created_at">Created (Newest)</option>
                  <option value="created_at">Created (Oldest)</option>
                  <option value="due_date">Due Date</option>
                  <option value="-priority">Priority</option>
                </select>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-slate-600">Active filters:</span>
            {filters.priority && <span className="badge badge-secondary">{filters.priority}</span>}
            {filters.due_today && <span className="badge badge-secondary">Due Today</span>}
            {filters.overdue && <span className="badge badge-secondary">Overdue</span>}
            {filters.high_priority && <span className="badge badge-secondary">High</span>}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="card-gradient p-4 rounded-lg hover-lift animate-fade-in">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 rounded-lg badge-success">
                <i data-lucide="check-circle" className="w-4 h-4 text-green-600"></i>
              </div>
              <span className="text-2xl font-bold">{completedCount}</span>
            </div>
            <p className="text-sm text-slate-600 font-medium">Completed</p>
          </div>
          <div className="card-gradient p-4 rounded-lg hover-lift animate-fade-in" style={{ animationDelay: '100ms' }}>
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 rounded-lg badge-warning">
                <i data-lucide="clock" className="w-4 h-4 text-yellow-600"></i>
              </div>
              <span className="text-2xl font-bold">{pendingCount}</span>
            </div>
            <p className="text-sm text-slate-600 font-medium">Pending</p>
          </div>
          <div className="card-gradient p-4 rounded-lg hover-lift animate-fade-in" style={{ animationDelay: '200ms' }}>
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 rounded-lg badge-destructive">
                <i data-lucide="target" className="w-4 h-4 text-red-600"></i>
              </div>
              <span className="text-2xl font-bold">{highPriorityCount}</span>
            </div>
            <p className="text-sm text-slate-600 font-medium">High Priority</p>
          </div>
          <div className="card-gradient p-4 rounded-lg hover-lift animate-fade-in" style={{ animationDelay: '300ms' }}>
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 rounded-lg badge-primary">
                <i data-lucide="trending-up" className="w-4 h-4 text-blue-600"></i>
              </div>
              <span className="text-2xl font-bold">{dueTodayCount}</span>
            </div>
            <p className="text-sm text-slate-600 font-medium">Due Today</p>
          </div>
          <div className="col-span-2 lg:col-span-4 card-gradient p-6 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-lg">Overall Progress</h3>
                <p className="text-sm text-slate-600">{completedCount} of {totalForProgress} tasks completed</p>
              </div>
              <div className="text-right">
                <span className="text-3xl font-bold text-gradient-primary">{completionPct}%</span>
              </div>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${completionPct}%` }}></div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="card-gradient p-4 rounded-xl shadow-elegant mb-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                <input className="input-field md:col-span-2" placeholder="Task title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
                <select className="input-field" value={newPriority} onChange={(e) => setNewPriority(e.target.value)}>
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
                <input className="input-field" type="datetime-local" value={newDue} onChange={(e) => setNewDue(e.target.value)} />
                <textarea className="input-field md:col-span-3" rows={2} placeholder="Description (optional)" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} />
                <button className="btn-primary" onClick={addItem}><i data-lucide="plus" className="w-4 h-4 mr-2"></i>Add</button>
              </div>
            </div>

            {/* Filters already placed above */}

            <div className="card-gradient p-4 rounded-xl shadow-elegant">
              {loading ? (
                <div className="loading-dots"><span></span><span></span><span></span></div>
              ) : error ? (
                <div className="text-red-600">{error}</div>
              ) : (
                <>
                  <div className="text-sm text-slate-600 mb-2">Showing {items.length} of {count} items</div>
                  <ul className="space-y-2">
                    {items.map((item) => (
                      <li key={item.id} className="p-3 rounded-lg bg-white/50">
                        <div className="flex items-center gap-2">
                          <button className="btn-outline" onClick={() => toggleComplete(item)}>
                            <i data-lucide={item.completed ? 'check-circle' : 'circle'} className="w-5 h-5"></i>
                          </button>
                          <input className={`input-field flex-1 ${item.completed ? 'line-through text-slate-400' : ''}`} value={item.title} onChange={(e) => setItems((prev) => prev.map((t) => (t.id === item.id ? { ...t, title: e.target.value } : t)))} onBlur={async (e) => { if (e.target.value.trim() !== item.title) { const updated = await updateTodo(item.id, { title: e.target.value.trim() }); setItems((prev) => prev.map((t) => (t.id === item.id ? updated : t))) } }} />
                          <select className="input-field" value={item.priority} onChange={async (e) => { const updated = await updateTodo(item.id, { priority: e.target.value }); setItems((prev) => prev.map((t) => (t.id === item.id ? updated : t))) }}>
                            <option value="LOW">Low</option>
                            <option value="MEDIUM">Medium</option>
                            <option value="HIGH">High</option>
                          </select>
                          <input className="input-field" type="datetime-local" value={item.due_date ? new Date(item.due_date).toISOString().slice(0,16) : ''} onChange={async (e) => { const iso = e.target.value ? new Date(e.target.value).toISOString() : null; const updated = await updateTodo(item.id, { due_date: iso }); setItems((prev) => prev.map((t) => (t.id === item.id ? updated : t))) }} />
                          <button className="btn-outline" onClick={() => removeItem(item.id)}>
                            <i data-lucide="trash" className="w-5 h-5"></i>
                          </button>
                        </div>
                        <textarea className="input-field w-full mt-2" rows={2} placeholder="Description" value={item.description || ''} onChange={(e) => setItems((prev) => prev.map((t) => (t.id === item.id ? { ...t, description: e.target.value } : t)))} onBlur={async (e) => { const updated = await updateTodo(item.id, { description: e.target.value }); setItems((prev) => prev.map((t) => (t.id === item.id ? updated : t))) }} />
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>

          <aside className="space-y-4">
            <div className="card-gradient p-4 rounded-xl shadow-elegant">
              <h3 className="font-semibold mb-2">Tips</h3>
              <ul className="text-slate-600 text-sm list-disc pl-5 space-y-1">
                <li>Click the circle to complete a task.</li>
                <li>Inline edit title/description, priority, and due date.</li>
                <li>Use filters above to refine your list.</li>
              </ul>
            </div>
            <div className="card-gradient p-4 rounded-xl shadow-elegant">
              <h3 className="font-semibold mb-2">Filters</h3>
              <p className="text-slate-600 text-sm">More filters coming soon</p>
            </div>
          </aside>
        </div>
      </div>
      {/* Clear Completed */}
      <div className="border-t border-slate-200 my-8"></div>
      <div className="flex justify-center">
        <button className="btn-outline hover:bg-red-50 hover:text-red-600 hover:border-red-300" onClick={async () => {
          const completed = items.filter((t) => t.completed)
          for (const t of completed) { await deleteTodo(t.id) }
          setItems((prev) => prev.filter((t) => !t.completed))
        }}>
          <i data-lucide="trash-2" className="w-4 h-4 mr-2"></i>
          {`Clear ${completedCount} Completed Tasks`}
        </button>
      </div>
    </div>
  )
}


