import { Navigate } from 'react-router-dom'

function isAuthed() {
  try {
    const tokens = JSON.parse(localStorage.getItem('authTokens') || 'null')
    return Boolean(tokens?.access)
  } catch {
    return false
  }
}

export default function ProtectedRoute({ children }) {
  if (!isAuthed()) {
    return <Navigate to="/login" replace />
  }
  return children
}





