import React, { createContext, useContext, useEffect, useState } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

interface AuthContextType {
  user: User | null
  session: Session | null
  loading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  signOut: async () => {},
})

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { 
    data: { session }, 
    error: sessionError 
  } = await supabase.auth.getSession().catch(() => ({ data: { session: null }, error: null }));

  const [currentUser, setCurrentUser] = useState<User | null>(session?.user ?? null)
  const [currentSession, setCurrentSession] = useState<Session | null>(session)
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    if (sessionError) {
      console.error('Erro ao recuperar sessão:', sessionError);
    }
    
    supabase.auth.getSession().then(({ data: { session } }) => {
      setCurrentSession(session)
      setCurrentUser(session?.user ?? null)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentSession(session)
      setCurrentUser(session?.user ?? null)
      setLoading(false)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider value={{ user: currentUser, session: currentSession, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)