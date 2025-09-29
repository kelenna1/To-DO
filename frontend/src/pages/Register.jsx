import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { registerUser, login } from '../api'

export default function Register() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const navigate = useNavigate()

  useEffect(() => {
    if (window.lucide?.createIcons) {
      window.lucide.createIcons()
    }
  })

  async function handleSubmit(e) {
    e.preventDefault()
    if (password !== confirm) {
      setError('Passwords do not match')
      return
    }
    setLoading(true)
    setError('')
    setFieldErrors({})
    try {
      await registerUser({ username, email, password, password_confirm: confirm })
      await login(username, password)
      navigate('/app')
    } catch (err) {
      const api = err?.response?.data
      if (api && typeof api === 'object') {
        setFieldErrors(api)
        const nonField = api.non_field_errors || api.detail
        if (nonField) setError(Array.isArray(nonField) ? nonField.join(', ') : String(nonField))
        else setError('Registration failed')
      } else {
        setError('Registration failed')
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
        <h2 className="text-xl font-semibold mb-4">Create your account</h2>
        {error && <div className="text-red-600 mb-3">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input className="input-field w-full" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
            {fieldErrors.username && <div className="text-red-600 text-sm mt-1">{Array.isArray(fieldErrors.username) ? fieldErrors.username.join(', ') : String(fieldErrors.username)}</div>}
          </div>
          <div>
            <input className="input-field w-full" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            {fieldErrors.email && <div className="text-red-600 text-sm mt-1">{Array.isArray(fieldErrors.email) ? fieldErrors.email.join(', ') : String(fieldErrors.email)}</div>}
          </div>
          <div>
            <input className="input-field w-full" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
            {fieldErrors.password && <div className="text-red-600 text-sm mt-1">{Array.isArray(fieldErrors.password) ? fieldErrors.password.join(', ') : String(fieldErrors.password)}</div>}
          </div>
          <div>
            <input className="input-field w-full" type="password" placeholder="Confirm Password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            {fieldErrors.password_confirm && <div className="text-red-600 text-sm mt-1">{Array.isArray(fieldErrors.password_confirm) ? fieldErrors.password_confirm.join(', ') : String(fieldErrors.password_confirm)}</div>}
          </div>
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? (
              <span className="loading-dots"><span></span><span></span><span></span></span>
            ) : (
              <>Create Account</>
            )}
          </button>
        </form>
        <p className="text-sm text-slate-600 mt-4">Already have an account? <Link to="/login" className="text-gradient-primary">Log In</Link></p>
      </div>
    </div>
  )
}


