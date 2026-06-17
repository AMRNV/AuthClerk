import { Navigate } from 'react-router-dom'

// Sign-up is handled by the same Auth UI on the sign-in page (tab switcher).
export function SignUpPage() {
  return <Navigate to="/sign-in" replace />
}
