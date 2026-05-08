import { createClient } from '@/lib/supabase/client'
import type { Ticket, CreateTicketForm, UpdateTicketForm, TicketFilters, TicketComment, TicketUpdate } from '@/lib/types'

const supabase = createClient()

// ==========================================
// Tickets CRUD
// ==========================================

export async function getTickets(filters?: TicketFilters) {
  let query = supabase
    .from('tickets')
    .select(`
      *,
      category:categories(*),
      requester:profiles!tickets_requester_id_fkey(*),
      assignee:profiles!tickets_assigned_to_fkey(*)
    `)
    .order('created_at', { ascending: false })

  if (filters) {
    if (filters.status && filters.status !== 'all') {
      query = query.eq('status', filters.status)
    }
    if (filters.priority && filters.priority !== 'all') {
      query = query.eq('priority', filters.priority)
    }
    if (filters.category_id && filters.category_id !== 'all') {
      query = query.eq('category_id', filters.category_id)
    }
    if (filters.block && filters.block !== 'all') {
      query = query.eq('block', filters.block)
    }
    if (filters.apartment) {
      query = query.eq('apartment', filters.apartment)
    }
    if (filters.assigned_to && filters.assigned_to !== 'all') {
      query = query.eq('assigned_to', filters.assigned_to)
    }
    if (filters.search) {
      query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`)
    }
    if (filters.overdue) {
      query = query
        .not('status', 'in', '("finalizado","cancelado")')
        .lt('estimated_deadline', new Date().toISOString())
    }
    if (filters.dateFrom) {
      query = query.gte('created_at', filters.dateFrom)
    }
    if (filters.dateTo) {
      query = query.lte('created_at', filters.dateTo)
    }
  }

  const { data, error } = await query
  if (error) throw error
  return data as Ticket[]
}

export async function getMyTickets(userId: string) {
  const { data, error } = await supabase
    .from('tickets')
    .select(`
      *,
      category:categories(*),
      requester:profiles!tickets_requester_id_fkey(*),
      assignee:profiles!tickets_assigned_to_fkey(*)
    `)
    .eq('requester_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data as Ticket[]
}

export async function getTicketById(id: string) {
  const { data, error } = await supabase
    .from('tickets')
    .select(`
      *,
      category:categories(*),
      requester:profiles!tickets_requester_id_fkey(*),
      assignee:profiles!tickets_assigned_to_fkey(*)
    `)
    .eq('id', id)
    .single()

  if (error) throw error
  return data as Ticket
}

export async function createTicket(form: CreateTicketForm & { requester_id: string }) {
  // Find default assignee (sindico or admin)
  const { data: staff } = await supabase
    .from('profiles')
    .select('id, role')
    .in('role', ['sindico', 'admin'])
    .order('role', { ascending: false }) // 'sindico' comes before 'admin' alphabetically? Wait, s > a.
    // Actually, let's use a logic to prioritize sindico.
    .limit(10)

  const defaultAssignee = staff?.find(s => s.role === 'sindico')?.id || staff?.[0]?.id

  const { data, error } = await supabase
    .from('tickets')
    .insert({
      title: form.title,
      description: form.description,
      category_id: form.category_id,
      priority: form.priority,
      requester_id: form.requester_id,
      apartment: form.apartment,
      block: form.block,
      assigned_to: defaultAssignee
    })
    .select()
    .single()

  if (error) throw error
  return data as Ticket
}

export async function updateTicket(id: string, updates: UpdateTicketForm, userId: string) {
  // Get current ticket state for history
  const { data: current } = await supabase
    .from('tickets')
    .select('status, priority, assigned_to')
    .eq('id', id)
    .single()

  // Update the ticket
  const updateData: Record<string, unknown> = {}
  if (updates.status) updateData.status = updates.status
  if (updates.priority) updateData.priority = updates.priority
  if (updates.assigned_to !== undefined) updateData.assigned_to = updates.assigned_to
  if (updates.estimated_deadline !== undefined) updateData.estimated_deadline = updates.estimated_deadline
  if (updates.resolution_notes !== undefined) updateData.resolution_notes = updates.resolution_notes

  const { data, error } = await supabase
    .from('tickets')
    .update(updateData)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error

  // Create update history record
  if (current) {
    await supabase.from('ticket_updates').insert({
      ticket_id: id,
      user_id: userId,
      old_status: current.status !== updates.status ? current.status : null,
      new_status: current.status !== updates.status ? updates.status : null,
      old_priority: current.priority !== updates.priority ? current.priority : null,
      new_priority: current.priority !== updates.priority ? updates.priority : null,
      old_assigned_to: current.assigned_to !== updates.assigned_to ? current.assigned_to : null,
      new_assigned_to: current.assigned_to !== updates.assigned_to ? updates.assigned_to : null,
      notes: updates.notes || '',
    })
  }

  return data as Ticket
}

export async function deleteTicket(id: string) {
  const { error } = await supabase
    .from('tickets')
    .delete()
    .eq('id', id)

  if (error) throw error
}

// ==========================================
// Comments
// ==========================================

export async function getTicketComments(ticketId: string) {
  const { data, error } = await supabase
    .from('ticket_comments')
    .select(`
      *,
      user:profiles(*)
    `)
    .eq('ticket_id', ticketId)
    .order('created_at', { ascending: true })

  if (error) throw error
  return data as TicketComment[]
}

export async function addComment(ticketId: string, userId: string, content: string, isInternal = false) {
  const { data, error } = await supabase
    .from('ticket_comments')
    .insert({
      ticket_id: ticketId,
      user_id: userId,
      content,
      is_internal: isInternal,
    })
    .select(`*, user:profiles(*)`)
    .single()

  if (error) throw error
  return data as TicketComment
}

// ==========================================
// History / Updates
// ==========================================

export async function getTicketUpdates(ticketId: string) {
  const { data, error } = await supabase
    .from('ticket_updates')
    .select(`
      *,
      user:profiles(*)
    `)
    .eq('ticket_id', ticketId)
    .order('created_at', { ascending: true })

  if (error) throw error
  return data as TicketUpdate[]
}

// ==========================================
// Attachments
// ==========================================

export async function uploadAttachment(ticketId: string, userId: string, file: File) {
  const fileExt = file.name.split('.').pop()
  const fileName = `${ticketId}/${Date.now()}.${fileExt}`

  const { error: uploadError } = await supabase.storage
    .from('attachments')
    .upload(fileName, file)

  if (uploadError) throw uploadError

  const { data: { publicUrl } } = supabase.storage
    .from('attachments')
    .getPublicUrl(fileName)

  const { data, error } = await supabase
    .from('attachments')
    .insert({
      ticket_id: ticketId,
      user_id: userId,
      file_name: file.name,
      file_url: publicUrl,
      file_type: file.type,
      file_size: file.size,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getTicketAttachments(ticketId: string) {
  const { data, error } = await supabase
    .from('attachments')
    .select('*')
    .eq('ticket_id', ticketId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

// ==========================================
// Dashboard Stats
// ==========================================

export async function getDashboardStats() {
  const { data: tickets, error } = await supabase
    .from('tickets')
    .select(`*, category:categories(name, color)`)

  if (error) throw error
  if (!tickets) return null

  const now = new Date()
  const total = tickets.length
  const open = tickets.filter(t => !['finalizado', 'cancelado'].includes(t.status)).length
  const overdue = tickets.filter(t => {
    if (['finalizado', 'cancelado'].includes(t.status)) return false
    if (!t.estimated_deadline) return false
    return new Date(t.estimated_deadline) < now
  }).length
  const completed = tickets.filter(t => t.status === 'finalizado').length

  // Average resolution time
  const completedTickets = tickets.filter(t => t.completed_at)
  const avgResolutionDays = completedTickets.length > 0
    ? completedTickets.reduce((sum, t) => {
        const created = new Date(t.created_at).getTime()
        const resolved = new Date(t.completed_at!).getTime()
        return sum + (resolved - created) / (1000 * 60 * 60 * 24)
      }, 0) / completedTickets.length
    : 0

  // By category
  const categoryMap = new Map<string, { count: number; color: string }>()
  tickets.forEach(t => {
    const name = t.category?.name || 'Outros'
    const color = t.category?.color || '#6B7280'
    const current = categoryMap.get(name) || { count: 0, color }
    categoryMap.set(name, { count: current.count + 1, color })
  })
  const byCategory = Array.from(categoryMap.entries()).map(([name, { count, color }]) => ({
    name, count, color
  })).sort((a, b) => b.count - a.count)

  // By month (last 6 months)
  const byMonth: { month: string; count: number }[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const monthStr = d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' })
    const count = tickets.filter(t => {
      const created = new Date(t.created_at)
      return created.getMonth() === d.getMonth() && created.getFullYear() === d.getFullYear()
    }).length
    byMonth.push({ month: monthStr, count })
  }

  // By status
  const statusMap = new Map<string, number>()
  tickets.forEach(t => {
    statusMap.set(t.status, (statusMap.get(t.status) || 0) + 1)
  })
  const byStatus = Array.from(statusMap.entries()).map(([status, count]) => ({
    status, count
  }))

  return { total, open, overdue, completed, avgResolutionDays, byCategory, byMonth, byStatus }
}
