import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { authService } from '@/services/auth.service'
import { storage } from '@/utils/storage'
import type { AuthState, LoginRequest, LoginResponse } from '@/types'
import type { RootState } from '../index'

const initialState: AuthState = {
  token: storage.getToken(),
  refreshToken: storage.getRefreshToken(),
  isAuthenticated: !!storage.getToken(),
  loading: false,
  error: null
}

export const login = createAsyncThunk<LoginResponse, LoginRequest>(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await authService.login(credentials)
      storage.setToken(response.data.token)
      storage.setRefreshToken(response.data.refreshToken)
      return response.data
    } catch (error: any) {
      return rejectWithValue(error.message)
    }
  }
)

export const logout = createAsyncThunk(
  'auth/logout',
  async () => {
    storage.clearAuth()
  }
)

export const refreshToken = createAsyncThunk(
  'auth/refreshToken',
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState
      const refreshToken = state.auth.refreshToken
      if (!refreshToken) {
        throw new Error('No refresh token')
      }
      const response = await authService.refreshToken(refreshToken)
      storage.setToken(response.data.token)
      return response.data
    } catch (error: any) {
      storage.clearAuth()
      return rejectWithValue(error.message)
    }
  }
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false
        state.token = action.payload.token
        state.refreshToken = action.payload.refreshToken
        state.isAuthenticated = true
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
        state.isAuthenticated = false
      })
      .addCase(logout.fulfilled, (state) => {
        state.token = null
        state.refreshToken = null
        state.isAuthenticated = false
      })
      .addCase(refreshToken.fulfilled, (state, action) => {
        state.token = action.payload.token
      })
      .addCase(refreshToken.rejected, (state) => {
        state.token = null
        state.refreshToken = null
        state.isAuthenticated = false
      })
  }
})

export default authSlice.reducer
