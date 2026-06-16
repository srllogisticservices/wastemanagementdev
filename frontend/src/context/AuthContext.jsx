import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, authStorage } from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loginModalOpen, setLoginModalOpen] = useState(false)

  const refreshUser = useCallback(async () => {
    try {
      const me = await api.getMe()
      setUser(me)
    } catch {
      setUser({
        access_type: 'public',
        is_staff: false,
        name: 'Public User',
        role: 'Public Portal Access',
        description: 'Read-only access to national waste management data and reports',
      })
    }
  }, [])

  useEffect(() => {
    refreshUser().finally(() => setLoading(false))
  }, [refreshUser])

  const login = useCallback(async (username, password) => {
    const data = await api.login(username, password)
    authStorage.setToken(data.token)
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(async () => {
    try {
      if (authStorage.getToken()) await api.logout()
    } catch {
      /* ignore */
    }
    authStorage.setToken(null)
    await refreshUser()
  }, [refreshUser])

  const hasPermission = useCallback((code) => {
    if (!user?.is_staff) return false
    if (!code) return true
    return user.permissions?.includes(code)
  }, [user])

  const openLogin = useCallback(() => setLoginModalOpen(true), [])
  const closeLogin = useCallback(() => setLoginModalOpen(false), [])

  const value = useMemo(() => ({
    user,
    loading,
    isStaff: user?.is_staff === true,
    isPublic: user?.access_type !== 'staff',
    isProvincialPortalOnly: user?.portal_scope === 'provincial',
    isNationalStaff: user?.portal_scope === 'national',
    provinceId: user?.province,
    provinceName: user?.province_name,
    login,
    logout,
    hasPermission,
    refreshUser,
    loginModalOpen,
    openLogin,
    closeLogin,
  }), [user, loading, login, logout, hasPermission, refreshUser, loginModalOpen, openLogin, closeLogin])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
