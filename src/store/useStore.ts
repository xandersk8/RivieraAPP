import { create } from 'zustand'
import type { Profile, TicketFilters } from '@/lib/types'

interface AppState {
  // User
  profile: Profile | null
  setProfile: (profile: Profile | null) => void

  // Sidebar
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void

  // Filters
  filters: TicketFilters
  setFilters: (filters: Partial<TicketFilters>) => void
  resetFilters: () => void

  // Theme
  theme: 'light' | 'dark'
  setTheme: (theme: 'light' | 'dark') => void
  toggleTheme: () => void
}

const defaultFilters: TicketFilters = {
  status: 'all',
  priority: 'all',
  category_id: 'all',
  block: 'all',
  apartment: '',
  assigned_to: 'all',
  search: '',
  overdue: false,
}

export const useStore = create<AppState>((set) => ({
  // User
  profile: null,
  setProfile: (profile) => set({ profile }),

  // Sidebar
  sidebarOpen: false,
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  // Filters
  filters: defaultFilters,
  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),
  resetFilters: () => set({ filters: defaultFilters }),

  // Theme
  theme: 'light',
  setTheme: (theme) => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', theme === 'dark')
    }
    set({ theme })
  },
  toggleTheme: () =>
    set((state) => {
      const newTheme = state.theme === 'light' ? 'dark' : 'light'
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', newTheme === 'dark')
      }
      return { theme: newTheme }
    }),
}))
