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

  const getProfile = async (userId, userEmail) => {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      const profile = error ? {} : data;

      // Emergency Fallback: If the role is missing or 'user', but the email matches the primary admin, force 'admin'
      const emailToCheck = userEmail || profile.email;
      if ((!profile.role || profile.role === 'user') && emailToCheck === 'sharleentester@gmail.com') {
        return { ...profile, role: 'admin' };
      }

      return profile;
    } catch (err) {
      return { role: userEmail === 'sharleentester@gmail.com' ? 'admin' : 'user' };
    }
  };

  useEffect(() => {
    // Get initial session
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        const profile = await getProfile(session.user.id, session.user.email);
        setUser({ ...session.user, ...profile });
      } else {
        setUser(null);
      }
      setLoading(false);
    }

    getSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          const profile = await getProfile(session.user.id, session.user.email);
          setUser({ ...session.user, ...profile });
        } else {
          setUser(null);
        }
        setLoading(false)
      }
    )

    return () => subscription?.unsubscribe()
  }, [])

  // Sign up function
  const signUp = async (email, password, userData) => {

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData,
        emailRedirectTo: `${window.location.origin}/onboarding`
      }
    })
    
    if (data?.user && !error) {
      const profile = await getProfile(data.user.id, data.user.email);
      return { data: { ...data, user: { ...data.user, ...profile } }, error };
    }
    
    return { data, error }
  }

  // Sign in function
  const signIn = async (email, password) => {

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })
    
    if (data?.user && !error) {
      const profile = await getProfile(data.user.id, data.user.email);
      return { data: { ...data, user: { ...data.user, ...profile } }, error };
    }
    
    return { data, error }
  }

  // Sign out function
  const signOut = async () => {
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

  // Reset password function
  const resetPassword = async (email) => {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/update-password`,
    })
    return { data, error }
  }

  // Update password function
  const updatePassword = async (newPassword) => {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword
    })
    return { data, error }
  }

  const value = {
    user,
    signUp,
    signIn,
    signOut,
    signInWithGoogle,
    signInWithGithub,
    resetPassword,
    updatePassword
  }

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  )
}