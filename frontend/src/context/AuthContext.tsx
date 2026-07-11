import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabaseClient'
import type { AppUser } from '@/types/auth'
import apiClient, { setApiToken } from '@/api/client'

interface AuthContextValue {
  session: Session | null
  user: AppUser | null
  loading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)

  async function fetchProfile(accessToken: string): Promise<AppUser | null> {
    try {
      const response = await apiClient.get<AppUser>('/api/auth/me', {
        headers: { Authorization: `Bearer ${accessToken}` },
      })
      return response.data
    } catch {
      return null
    }
  }

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session)
      if (session) {
        setApiToken(session.access_token)
        const profile = await fetchProfile(session.access_token)
        setUser(profile)
      }
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setSession(session)
      if (session) {
        setApiToken(session.access_token)
        if (event === 'SIGNED_IN') {
          const profile = await fetchProfile(session.access_token)
          setUser(profile)
        }
      } else {
        setApiToken(null)
        setUser(null)
      }
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  async function signOut() {
    await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider value={{ session, user, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
