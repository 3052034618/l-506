import { post } from './api'
import type { LoginRequest, LoginResponse, ApiResponse } from '@/types'

export const authService = {
  login: (data: LoginRequest): Promise<ApiResponse<LoginResponse>> => {
    return post<LoginResponse>('/auth/login', data)
  },

  logout: (): Promise<ApiResponse> => {
    return post('/auth/logout')
  },

  refreshToken: (refreshToken: string): Promise<ApiResponse<{ token: string }>> => {
    return post<{ token: string }>('/auth/refresh-token', { refreshToken })
  },

  getCaptcha: (): Promise<ApiResponse<{ image: string; key: string }>> => {
    return post<{ image: string; key: string }>('/auth/captcha')
  },

  changePassword: (data: { oldPassword: string; newPassword: string }): Promise<ApiResponse> => {
    return post('/auth/change-password', data)
  },

  resetPassword: (data: { username: string; email: string }): Promise<ApiResponse> => {
    return post('/auth/reset-password', data)
  }
}

export default authService
