// ==========================================
// Database Types
// ==========================================

export type UserRole = 'morador' | 'sindico' | 'admin'

export type TicketStatus =
  | 'aberto'
  | 'em_analise'
  | 'aguardando_orcamento'
  | 'aguardando_peca'
  | 'em_execucao'
  | 'finalizado'
  | 'cancelado'

export type TicketPriority = 'baixa' | 'media' | 'alta' | 'urgente'

export type NotificationType =
  | 'novo_chamado'
  | 'alteracao_status'
  | 'prazo_vencido'
  | 'novo_comentario'
  | 'chamado_concluido'

// ==========================================
// Models
// ==========================================

export interface Profile {
  id: string
  full_name: string
  email: string
  phone: string
  role: UserRole
  apartment: string
  block: string
  avatar_url: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string
  icon: string
  color: string
  is_active: boolean
  created_at: string
}

export interface Ticket {
  id: string
  ticket_number: number
  title: string
  description: string
  category_id: string
  priority: TicketPriority
  status: TicketStatus
  requester_id: string
  assigned_to: string | null
  apartment: string
  block: string
  estimated_deadline: string | null
  completed_at: string | null
  resolution_notes: string
  created_at: string
  updated_at: string
  // Joined relations
  category?: Category
  requester?: Profile
  assignee?: Profile
  comments?: TicketComment[]
  updates?: TicketUpdate[]
  attachments?: Attachment[]
}

export interface TicketUpdate {
  id: string
  ticket_id: string
  user_id: string
  old_status: TicketStatus | null
  new_status: TicketStatus | null
  old_priority: TicketPriority | null
  new_priority: TicketPriority | null
  old_assigned_to: string | null
  new_assigned_to: string | null
  notes: string
  created_at: string
  // Joined
  user?: Profile
}

export interface TicketComment {
  id: string
  ticket_id: string
  user_id: string
  content: string
  is_internal: boolean
  created_at: string
  updated_at: string
  // Joined
  user?: Profile
  attachments?: Attachment[]
}

export interface Attachment {
  id: string
  ticket_id: string | null
  comment_id: string | null
  user_id: string
  file_name: string
  file_url: string
  file_type: string
  file_size: number
  created_at: string
}

export interface Notification {
  id: string
  user_id: string
  ticket_id: string | null
  type: NotificationType
  title: string
  message: string
  is_read: boolean
  created_at: string
  // Joined
  ticket?: Ticket
}

export interface Apartment {
  id: string
  number: string
  block: string
  floor: number
  owner_name: string
  resident_id: string | null
  is_occupied: boolean
  created_at: string
  updated_at: string
}

// ==========================================
// Form Types
// ==========================================

export interface CreateTicketForm {
  title: string
  description: string
  category_id: string
  priority: TicketPriority
  apartment: string
  block: string
  files?: FileList
}

export interface UpdateTicketForm {
  status?: TicketStatus
  priority?: TicketPriority
  assigned_to?: string | null
  estimated_deadline?: string | null
  resolution_notes?: string
  notes?: string
}

// ==========================================
// Dashboard Stats
// ==========================================

export interface DashboardStats {
  total: number
  open: number
  overdue: number
  completed: number
  avgResolutionDays: number
  byCategory: { name: string; count: number; color: string }[]
  byMonth: { month: string; count: number }[]
  byStatus: { status: string; count: number }[]
}

// ==========================================
// Filter Types
// ==========================================

export interface TicketFilters {
  status?: TicketStatus | 'all'
  priority?: TicketPriority | 'all'
  category_id?: string | 'all'
  block?: string | 'all'
  apartment?: string
  assigned_to?: string | 'all'
  search?: string
  overdue?: boolean
  dateFrom?: string
  dateTo?: string
}
