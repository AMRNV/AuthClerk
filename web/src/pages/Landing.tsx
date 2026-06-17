import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '@clerk/react'

export function Landing() {
  const { isLoaded, isSignedIn, orgId } = useAuth()

  if (isLoaded && isSignedIn && orgId) return <Navigate to="/dashboard" replace />
  if (isLoaded && isSignedIn && !orgId) return <Navigate to="/onboarding" replace />

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">SaaS Org Starter</h1>
      <p className="max-w-md text-slate-600">
        A starting point for multi-tenant products: email/password and social
        sign-in, company workspaces, and member invites, ready to extend with
        your own product, on the web today and mobile later.
      </p>
      <div className="flex gap-3">
        <Link
          to="/sign-in"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          Sign in
        </Link>
        <Link
          to="/sign-up"
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100"
        >
          Create account
        </Link>
      </div>
    </main>
  )
}
