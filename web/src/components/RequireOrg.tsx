import { Navigate } from 'react-router-dom'
import { useAppAuth } from '../context/AuthContext'

export function RequireOrg({ children }: { children: React.ReactNode }) {
  const { isLoaded, activeOrgId } = useAppAuth()

  if (!isLoaded) return null
  if (!activeOrgId) return <Navigate to="/onboarding" replace />

  return <>{children}</>
}
