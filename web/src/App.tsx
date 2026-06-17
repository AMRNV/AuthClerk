import { Routes, Route } from 'react-router-dom'
import { Landing } from './pages/Landing'
import { SignInPage } from './pages/SignInPage'
import { SignUpPage } from './pages/SignUpPage'
import { OnboardingPage } from './pages/OnboardingPage'
import { DashboardPage } from './pages/DashboardPage'
import { RequireAuth } from './components/RequireAuth'
import { RequireOrg } from './components/RequireOrg'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/sign-in/*" element={<SignInPage />} />
      <Route path="/sign-up/*" element={<SignUpPage />} />
      <Route
        path="/onboarding"
        element={
          <RequireAuth>
            <OnboardingPage />
          </RequireAuth>
        }
      />
      <Route
        path="/dashboard"
        element={
          <RequireAuth>
            <RequireOrg>
              <DashboardPage />
            </RequireOrg>
          </RequireAuth>
        }
      />
    </Routes>
  )
}
