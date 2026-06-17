import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppAuth } from '../context/AuthContext'

export function OnboardingPage() {
  const { session, setActiveOrgId, refreshOrgs, orgs } = useAppAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function createOrg(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await fetch(`${import.meta.env.VITE_API_URL}/api/orgs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session!.access_token}`,
      },
      body: JSON.stringify({ name }),
    })
    if (!res.ok) {
      setError('Failed to create workspace')
      setLoading(false)
      return
    }
    const org = await res.json()
    await refreshOrgs()
    setActiveOrgId(org.id)
    navigate('/dashboard')
  }

  function selectOrg(id: string) {
    setActiveOrgId(id)
    navigate('/dashboard')
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-6">
      <h1 className="text-xl font-semibold">Create or join a company workspace</h1>
      <p className="max-w-sm text-center text-sm text-slate-600">
        Every project lives inside a workspace. Create one for your company,
        or accept an invite if a teammate already added you.
      </p>

      {orgs.length > 0 && (
        <div className="w-full max-w-sm">
          <p className="mb-2 text-sm font-medium text-slate-700">Your workspaces</p>
          <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
            {orgs.map((org) => (
              <li key={org.id}>
                <button
                  onClick={() => selectOrg(org.id)}
                  className="w-full px-4 py-3 text-left text-sm hover:bg-slate-50"
                >
                  {org.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <form onSubmit={createOrg} className="w-full max-w-sm space-y-3">
        <p className="text-sm font-medium text-slate-700">Create a new workspace</p>
        <input
          type="text"
          placeholder="Workspace name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {loading ? 'Creating…' : 'Create workspace'}
        </button>
      </form>
    </div>
  )
}
