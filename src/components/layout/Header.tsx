'use client'

import { useAuth } from '@/hooks/useAuth'
import { useStore } from '@/store/useStore'
import { Button } from '@/components/ui/button'
import { NotificationBell } from '@/components/notifications/NotificationBell'
import { Menu, Moon, Sun } from 'lucide-react'

interface HeaderProps {
  title?: string
  description?: string
}

export function Header({ title, description }: HeaderProps) {
  const { profile } = useAuth()
  const { toggleSidebar, theme, toggleTheme } = useStore()

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl px-4 md:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden shrink-0 cursor-pointer"
        onClick={toggleSidebar}
      >
        <Menu className="h-5 w-5" />
      </Button>

      <div className="flex-1 min-w-0">
        {title && (
          <h1 className="text-lg font-semibold truncate">{title}</h1>
        )}
        {description && (
          <p className="text-sm text-slate-500 truncate hidden sm:block">{description}</p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          className="cursor-pointer"
        >
          {theme === 'light' ? (
            <Moon className="h-5 w-5 text-slate-500" />
          ) : (
            <Sun className="h-5 w-5 text-slate-500" />
          )}
        </Button>
        
        {profile && <NotificationBell userId={profile.id} />}
      </div>
    </header>
  )
}
