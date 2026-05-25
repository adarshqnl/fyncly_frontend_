// hooks/useAuth.js — Custom hook for reading auth state from localStorage

import { useState, useEffect } from 'react'

/**
 * Returns the current logged-in user object and token.
 * Re-reads from localStorage on mount.
 *
 * Usage:
 *   const { user, token, isAdmin, isCustomer, isLoggedIn } = useAuth()
 */
export function useAuth() {
  const [user, setUser]   = useState(() => JSON.parse(localStorage.getItem('user') || 'null'))
  const [token, setToken] = useState(() => localStorage.getItem('token') || null)

  useEffect(() => {
    const syncAuth = () => {
      setUser(JSON.parse(localStorage.getItem('user') || 'null'))
      setToken(localStorage.getItem('token') || null)
    }
    window.addEventListener('storage', syncAuth)
    return () => window.removeEventListener('storage', syncAuth)
  }, [])

  return {
    user,
    token,
    isLoggedIn:   !!user && !!token,
    isSuperAdmin: user?.role === 'super_admin',
    isAdmin:      user?.role === 'admin' || user?.role === 'super_admin',
    isCustomer:   user?.role === 'customer',

    logout: () => {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      setUser(null)
      setToken(null)
    },
  }
}
