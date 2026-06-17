import { createContext, useContext, useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

type Org = { id: string; name: string; role: string }

type AuthContextType = {
  session: Session | null
  isLoaded: boolean
  activeOrgId: string | null
  setActiveOrgId: (id: string) => void
  orgs: Org[]
  refreshOrgs: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [activeOrgId, setActiveOrgIdState] = useState<string | null>(
    () => localStorage.getItem('activeOrgId')
  )
  const [orgs, setOrgs] = useState<Org[]>([])

  function setActiveOrgId(id: string) {
    localStorage.setItem('activeOrgId', id)
    setActiveOrgIdState(id)
  }

  async function refreshOrgs() {
    if (!session) return
    const res = await fetch(`${import.meta.env.VITE_API_URL}/api/orgs`, {
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
    if (!res.ok) return
    const data: Org[] = await res.json()
    setOrgs(data)
    if (activeOrgId && !data.find((o) => o.id === activeOrgId)) {
      localStorage.removeItem('activeOrgId')
      setActiveOrgIdState(null)
    }
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setIsLoaded(true)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (session) {
      refreshOrgs()
    } else {
      setOrgs([])
    }
  }, [session])

  return (
    <AuthContext.Provider value={{ session, isLoaded, activeOrgId, setActiveOrgId, orgs, refreshOrgs }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAppAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAppAuth must be used within AuthProvider')
  return ctx
}
