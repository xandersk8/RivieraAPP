'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as ticketService from '@/services/tickets'
import type { CreateTicketForm, UpdateTicketForm, TicketFilters } from '@/lib/types'

export function useTickets(filters?: TicketFilters) {
  return useQuery({
    queryKey: ['tickets', filters],
    queryFn: () => ticketService.getTickets(filters),
  })
}

export function useMyTickets(userId: string | undefined) {
  return useQuery({
    queryKey: ['my-tickets', userId],
    queryFn: () => ticketService.getMyTickets(userId!),
    enabled: !!userId,
  })
}

export function useTicket(id: string) {
  return useQuery({
    queryKey: ['ticket', id],
    queryFn: () => ticketService.getTicketById(id),
    enabled: !!id,
  })
}

export function useCreateTicket() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateTicketForm & { requester_id: string }) =>
      ticketService.createTicket(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
      queryClient.invalidateQueries({ queryKey: ['my-tickets'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    },
  })
}

export function useUpdateTicket() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, updates, userId }: { id: string; updates: UpdateTicketForm; userId: string }) =>
      ticketService.updateTicket(id, updates, userId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
      queryClient.invalidateQueries({ queryKey: ['my-tickets'] })
      queryClient.invalidateQueries({ queryKey: ['ticket', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['ticket-updates'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    },
  })
}

export function useDeleteTicket() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => ticketService.deleteTicket(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
      queryClient.invalidateQueries({ queryKey: ['my-tickets'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    },
  })
}

export function useTicketComments(ticketId: string) {
  return useQuery({
    queryKey: ['ticket-comments', ticketId],
    queryFn: () => ticketService.getTicketComments(ticketId),
    enabled: !!ticketId,
  })
}

export function useAddComment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ ticketId, userId, content, isInternal }: {
      ticketId: string; userId: string; content: string; isInternal?: boolean
    }) => ticketService.addComment(ticketId, userId, content, isInternal),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['ticket-comments', variables.ticketId] })
    },
  })
}

export function useTicketUpdates(ticketId: string) {
  return useQuery({
    queryKey: ['ticket-updates', ticketId],
    queryFn: () => ticketService.getTicketUpdates(ticketId),
    enabled: !!ticketId,
  })
}

export function useTicketAttachments(ticketId: string) {
  return useQuery({
    queryKey: ['ticket-attachments', ticketId],
    queryFn: () => ticketService.getTicketAttachments(ticketId),
    enabled: !!ticketId,
  })
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => ticketService.getDashboardStats(),
  })
}
