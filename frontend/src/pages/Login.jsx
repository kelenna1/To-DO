import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { login } from '../api'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (window.lucide?.createIcons) {
      window.lucide.createIcons()
    }
  })

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await login(username, password)
      navigate('/app')
    } catch (err) {
      if (!err.response) {
        setError('Network/CORS error. Check server and CORS settings.')
      } else if (err.response.status === 401) {
        const detail = err.response?.data?.detail
        setError(detail || 'Invalid credentials')
      } else {
        const detail = err.response?.data?.detail
        setError(detail || 'Login failed')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center px-4">
      <div className="card-gradient p-8 rounded-2xl shadow-elegant w-full max-w-md">
        <div className="flex items-center justify-center mb-6">
          <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center mr-3">
            <i data-lucide="check-square" className="w-6 h-6 text-white"></i>
          </div>
          <h1 className="text-2xl font-bold text-gradient-primary">TaskFlow</h1>
        </div>
        <h2 className="text-xl font-semibold mb-4">Welcome back</h2>
        {error && <div className="text-red-600 mb-3">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input className="input-field w-full" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
          <input className="input-field w-full" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? (
              <span className="loading-dots"><span></span><span></span><span></span></span>
            ) : (
              <>Log In</>
            )}
          </button>
        </form>
        <p className="text-sm text-slate-600 mt-4">No account? <Link to="/register" className="text-gradient-primary">Register</Link></p>
      </div>
    </div>
  )
}


