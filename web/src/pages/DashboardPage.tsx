import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

export function DashboardPage() {
  const { session, activeOrgId, orgs, setActiveOrgId } = useAppAuth()
  const navigate = useNavigate()
  const [apiResult, setApiResult] = useState('Loading…')

  const activeOrg = orgs.find((o) => o.id === activeOrgId)

  useEffect(() => {
    if (!session || !activeOrgId) return
    async function fetchMe() {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/me`, {
        headers: {
          Authorization: `Bearer ${session!.access_token}`,
          'X-Org-Id': activeOrgId!,
        },
      })
      setApiResult(
        res.ok
          ? JSON.stringify(await res.json(), null, 2)
          : `API error: ${res.status}`
      )
    }
    fetchMe()
  }, [session, activeOrgId])

  async function signOut() {
    await supabase.auth.signOut()
    navigate('/')
  }

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
        <select
          value={activeOrgId ?? ''}
          onChange={(e) => setActiveOrgId(e.target.value)}
          className="rounded-md border border-slate-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
        >
          {orgs.map((org) => (
            <option key={org.id} value={org.id}>{org.name}</option>
          ))}
        </select>
        <button
          onClick={signOut}
          className="rounded-md border border-slate-200 px-3 py-1.5 text-sm hover:bg-slate-50"
        >
          Sign out
        </button>
      </header>
      <main className="px-6 py-8">
        <h1 className="text-2xl font-semibold">Workspace dashboard</h1>
        <p className="mt-2 text-sm text-slate-600">
          Active workspace:{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5">{activeOrgId}</code>
          {' — your role: '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5">{activeOrg?.role}</code>
        </p>
        <p className="mt-6 text-xs font-medium uppercase tracking-wide text-slate-400">
          Response from GET /api/me (Bearer token + X-Org-Id header)
        </p>
        <pre className="mt-2 rounded bg-slate-900 p-4 text-xs text-slate-100">
          {apiResult}
        </pre>
        <p className="mt-6 text-sm text-slate-500">
          This is where your product&apos;s real pages go next — for a
          contracting tracker, that&apos;s Projects, Stages, Reports, and
          Materials, all fetched from the API the same way as above.
        </p>
      </main>
    </div>
  )
}
