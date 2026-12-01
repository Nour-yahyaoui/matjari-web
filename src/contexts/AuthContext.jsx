// src/contexts/AuthContext.jsx
import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { useNavigate } from '@/lib/router'
import toast from '../lib/toast'
import { login as loginApi } from '../api/endpoints'

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://matjari-backend.vercel.app'

const AuthContext = createContext(null)

const calculateDaysLeft = (expiresAt) => {
  if (!expiresAt) return 0
  try {
    const expiry = new Date(expiresAt)
    const now = new Date()
    const diff = expiry.getTime() - now.getTime()
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
  } catch {
    return 0
  }
}

// Session is validated via the same relative /api path the rest of the app
// uses — the Next.js server proxies it to the backend, so we never hardcode
// the backend host here.

export function AuthProvider({ children }) {
  // SSR-safe: localStorage only exists in the browser. On the server these
  // start empty and are populated on mount.
  const readLS = (key, fallback) => {
    if (typeof window === "undefined") return fallback;
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };
  const readLSRaw = (key, fallback = null) => {
    if (typeof window === "undefined") return fallback;
    return window.localStorage.getItem(key) ?? fallback;
  };

  const [user, setUser] = useState(() => readLS("pos_user", null));
  const [token, setToken] = useState(() => readLSRaw("pos_token"));
  const [permissions, setPermissions] = useState(() => readLS("pos_permissions", {}));
  const [serverStatus, setServerStatus] = useState('primary')
  const [initializing, setInitializing] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    setServerStatus('primary')
    setInitializing(false)
  }, [])

  const login = useCallback(async (credentials) => {
    const data = await loginApi(credentials)
    const { token: newToken, user: newUser } = data

    const expiresAt = newUser.expiresAt || newUser.expires_at
    const daysLeft = calculateDaysLeft(expiresAt)
    const planType = newUser.planType || newUser.plan_type || 'basic'

    const isBasic = planType === 'basic' || planType === 'trial'
    const isAdvanced = planType === 'premium' || planType === 'pro' || planType === 'enterprise'

    const planPermissions = {
      canManageEmployees: !isBasic,
      canManageDebts: !isBasic,
      canManageStores: isAdvanced,
      canManageClients: isAdvanced,
      canViewClients: isAdvanced,
      canViewGlobalDashboard: isAdvanced,
      canViewFinancials: isAdvanced,
      canExportReports: isAdvanced,
      canViewAnalytics: isAdvanced,
      planName: planType,
      planExpiry: expiresAt,
      daysLeft: daysLeft,
      isExpired: daysLeft <= 0,
      role: newUser.type || 'manager',
    }

    const userToStore = {
      id: newUser.id,
      fullName: newUser.fullName || newUser.full_name || newUser.name,
      name: newUser.name || newUser.fullName || newUser.full_name,
      phone: newUser.phone || newUser.Phone,
      email: newUser.email || newUser.Email,
      type: newUser.type || newUser.userType || 'manager',
      role: newUser.role || newUser.type || 'manager',
      storeId: newUser.storeId || newUser.store_id,
      storeName: newUser.storeName || newUser.store_name,
      storeCode: newUser.storeCode || newUser.store_code,
      planType: newUser.planType || newUser.plan_type || planType,
      expiresAt: expiresAt,
      expires_at: expiresAt,
      daysLeft: daysLeft,
      isExpired: daysLeft <= 0,
      isActive: newUser.isActive !== undefined ? newUser.isActive : true,
      ...newUser,
    }

    localStorage.setItem('pos_token', newToken)
    localStorage.setItem('pos_user', JSON.stringify(userToStore))
    localStorage.setItem('pos_permissions', JSON.stringify(planPermissions))

    setToken(newToken)
    setUser(userToStore)
    setPermissions(planPermissions)

    toast.success(`مرحباً ${userToStore.fullName || userToStore.name || 'مدير'}`)
    navigate('/dashboard')
    return data
  }, [navigate])

  const logout = useCallback(async () => {
    try {
      const token = localStorage.getItem('pos_token')
      if (token) {
        await fetch(`${BACKEND}/api/auth/logout`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        }).catch(() => {})
      }
    } catch {
      // Ignore server logout errors
    }
    
    localStorage.removeItem('pos_token')
    localStorage.removeItem('pos_user')
    localStorage.removeItem('pos_permissions')
    
    setToken(null)
    setUser(null)
    setPermissions({})
    
    navigate('/login')
    toast.success('تم تسجيل الخروج بنجاح')
  }, [navigate])

  const refreshUserData = useCallback(async () => {
    try {
      const token = localStorage.getItem('pos_token')
      if (!token) return false

      const response = await fetch(`${BACKEND}/api/auth/validate-session`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      const data = await response.json()
      
      if (data.success && data.user) {
        const expiresAt = data.user.expiresAt || data.user.expires_at
        const daysLeft = calculateDaysLeft(expiresAt)
        const planType = data.user.planType || data.user.plan_type || 'basic'

        const updatedUser = {
          ...user,
          ...data.user,
          planType: planType,
          expiresAt: expiresAt,
          daysLeft: daysLeft,
          isExpired: daysLeft <= 0,
        }
        
        localStorage.setItem('pos_user', JSON.stringify(updatedUser))
        setUser(updatedUser)
        
        const isBasic = planType === 'basic' || planType === 'trial'
        const isAdvanced = planType === 'premium' || planType === 'pro' || planType === 'enterprise'

        const newPermissions = {
          ...permissions,
          planExpiry: expiresAt,
          daysLeft: daysLeft,
          planName: planType,
          isExpired: daysLeft <= 0,
          canManageEmployees: !isBasic,
          canManageDebts: !isBasic,
          canManageStores: isAdvanced,
          canManageClients: isAdvanced,
          canViewClients: isAdvanced,
          canViewGlobalDashboard: isAdvanced,
          canViewFinancials: isAdvanced,
          canExportReports: isAdvanced,
          canViewAnalytics: isAdvanced,
        }
        localStorage.setItem('pos_permissions', JSON.stringify(newPermissions))
        setPermissions(newPermissions)
        
        return true
      }
      return false
    } catch (error) {
      console.error('Failed to refresh user data:', error)
      return false
    }
  }, [user, permissions])

  const updateUserToken = useCallback((newToken, updatedUser) => {
    localStorage.setItem('pos_token', newToken)
    setToken(newToken)
    if (updatedUser) {
      const expiresAt = updatedUser.expiresAt || updatedUser.expires_at
      const daysLeft = calculateDaysLeft(expiresAt)
      const userToStore = {
        ...updatedUser,
        daysLeft: daysLeft,
        isExpired: daysLeft <= 0,
      }
      localStorage.setItem('pos_user', JSON.stringify(userToStore))
      setUser(userToStore)
      
      const newPermissions = {
        ...permissions,
        planExpiry: expiresAt,
        daysLeft: daysLeft,
        isExpired: daysLeft <= 0,
      }
      localStorage.setItem('pos_permissions', JSON.stringify(newPermissions))
      setPermissions(newPermissions)
    }
  }, [permissions])

  const value = {
    user,
    token,
    permissions,
    isAuthenticated: !!token && !!user,
    serverStatus,
    initializing,
    login,
    logout,
    refreshUserData,
    updateUserToken,
    isManager: user?.type === 'manager' || user?.type === 'admin',
    isEmployee: user?.type === 'employee',
    isClient: user?.type === 'client',
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  // During SSR / build-time page-data collection the provider may not be in
  // the tree yet. Return a safe default instead of throwing, so pages can
  // render. At runtime the real AuthProvider is always present.
  if (!ctx) {
    return {
      user: null,
      token: null,
      permissions: {},
      isAuthenticated: false,
      serverStatus: "primary",
      initializing: true,
      login: () => Promise.reject(new Error("AuthProvider not ready")),
      logout: () => {},
      refreshUserData: () => Promise.resolve(false),
      updateUserToken: () => {},
      isManager: false,
      isEmployee: false,
      isClient: false,
    };
  }
  return ctx
}