import { ReactNode } from 'react'
import { useAppSelector } from '@/store'

interface AuthorizedProps {
  children: ReactNode
  permission?: string | string[]
  role?: string | string[]
  fallback?: ReactNode
}

const Authorized = ({ children, permission, role, fallback = null }: AuthorizedProps) => {
  const { user } = useAppSelector(state => state.user)

  if (!user) {
    return <>{fallback}</>
  }

  if (role) {
    const roles = Array.isArray(role) ? role : [role]
    if (!roles.includes(user.role)) {
      return <>{fallback}</>
    }
  }

  if (permission) {
    const permissions = Array.isArray(permission) ? permission : [permission]
    const hasPermission = permissions.some(p => user.permissions.includes(p))
    if (!hasPermission) {
      return <>{fallback}</>
    }
  }

  return <>{children}</>
}

export const checkPermission = (permission: string | string[]): boolean => {
  const userStr = localStorage.getItem('user_info')
  if (!userStr) return false
  
  const user = JSON.parse(userStr)
  if (!user || !user.permissions) return false
  
  const permissions = Array.isArray(permission) ? permission : [permission]
  return permissions.some(p => user.permissions.includes(p))
}

export const checkRole = (role: string | string[]): boolean => {
  const userStr = localStorage.getItem('user_info')
  if (!userStr) return false
  
  const user = JSON.parse(userStr)
  if (!user || !user.role) return false
  
  const roles = Array.isArray(role) ? role : [role]
  return roles.includes(user.role)
}

export default Authorized
