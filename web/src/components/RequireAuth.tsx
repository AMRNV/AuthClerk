import { Navigate } from 'react-router-dom'
import { useAppAuth } from '../context/AuthContext'

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isLoaded, session } = useAppAuth()

  if (!isLoaded) return null
  if (!session) return <Navigate to="/sign-in" replace />

  return <>{children}</>
}
