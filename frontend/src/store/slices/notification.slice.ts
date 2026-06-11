import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { NotificationItem } from '@/types'

interface NotificationState {
  notifications: NotificationItem[]
  loading: boolean
}

const initialState: NotificationState = {
  notifications: [],
  loading: false
}

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    addNotification: (state, action: PayloadAction<NotificationItem>) => {
      state.notifications.unshift(action.payload)
    },
    markAsRead: (state, action: PayloadAction<string>) => {
      const notification = state.notifications.find(n => n.id === action.payload)
      if (notification) {
        notification.read = true
      }
    },
    markAllAsRead: (state) => {
      state.notifications.forEach(n => n.read = true)
    },
    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter(n => n.id !== action.payload)
    },
    clearNotifications: (state) => {
      state.notifications = []
    }
  }
})

export const {
  addNotification,
  markAsRead,
  markAllAsRead,
  removeNotification,
  clearNotifications
} = notificationSlice.actions

export default notificationSlice.reducer
