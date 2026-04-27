import React, { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext()

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  return useContext(AuthContext)
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get initial session
    const getSession = async () => {
      const fakeAdmin = localStorage.getItem('fake_admin');
      if (fakeAdmin) {
        setUser(JSON.parse(fakeAdmin));
        setLoading(false);
        return;
      }

      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user ?? null)
      setLoading(false)
    }

    getSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(session?.user ?? null)
        setLoading(false)
      }
    )

    return () => subscription?.unsubscribe()
  }, [])

  // Sign up function
  const signUp = async (email, password, userData) => {
    // Intercept hardcoded admin
    if (email === 'sharleentester@gmail.com' && password === 'password') {
      const fakeAdmin = { id: 'admin-123', email: 'sharleentester@gmail.com', role: 'admin', user_metadata: userData };
      localStorage.setItem('fake_admin', JSON.stringify(fakeAdmin));
      setUser(fakeAdmin);
      return { data: { user: fakeAdmin }, error: null };
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData
      }
    })
    return { data, error }
  }

  // Sign in function
  const signIn = async (email, password) => {
    // Intercept hardcoded admin
    if (email === 'sharleentester@gmail.com' && password === 'password') {
      const fakeAdmin = { id: 'admin-123', email: 'sharleentester@gmail.com', role: 'admin' };
      localStorage.setItem('fake_admin', JSON.stringify(fakeAdmin));
      setUser(fakeAdmin);
      return { data: { user: fakeAdmin }, error: null };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })
    return { data, error }
  }

  // Sign out function
  const signOut = async () => {
    localStorage.removeItem('fake_admin');
    const { error } = await supabase.auth.signOut()
    if (!error) {
       setUser(null);
    }
    return { error }
  }

  // Sign in with Google
  const signInWithGoogle = async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`
      }
    })
    return { data, error }
  }

  // Sign in with GitHub
  const signInWithGithub = async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: {
        redirectTo: `${window.location.origin}/dashboard`
      }
    })
    return { data, error }
  }

  const value = {
    user,
    signUp,
    signIn,
    signOut,
    signInWithGoogle,
    signInWithGithub
  }

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  )
}