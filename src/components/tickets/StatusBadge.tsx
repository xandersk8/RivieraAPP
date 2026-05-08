'use client'

import { cn } from '@/lib/utils'
import type { TicketStatus, TicketPriority } from '@/lib/types'
import { STATUS_CONFIG, PRIORITY_CONFIG } from '@/lib/constants'
import { Badge } from '@/components/ui/badge'

interface StatusBadgeProps {
  status: TicketStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status]
  return (
    <Badge
      variant="secondary"
      className={cn(
        'font-medium text-xs px-2.5 py-0.5 rounded-full border-0',
        config.bgColor,
        config.textColor,
        className
      )}
    >
      {config.label}
    </Badge>
  )
}

interface PriorityBadgeProps {
  priority: TicketPriority
  className?: string
}

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const config = PRIORITY_CONFIG[priority]
  return (
    <Badge
      variant="secondary"
      className={cn(
        'font-medium text-xs px-2.5 py-0.5 rounded-full border-0',
        config.bgColor,
        config.textColor,
        className
      )}
    >
      {config.label}
    </Badge>
  )
}
