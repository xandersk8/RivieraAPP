'use client'

import { useState, use } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useTicket, useTicketComments, useTicketUpdates, useUpdateTicket, useAddComment, useDeleteTicket } from '@/hooks/useTickets'
import { getAllProfiles } from '@/services/profiles'
import { useQuery } from '@tanstack/react-query'
import { Header } from '@/components/layout/Header'
import { StatusBadge, PriorityBadge } from '@/components/tickets/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { STATUS_OPTIONS, STATUS_CONFIG, PRIORITY_OPTIONS, PRIORITY_CONFIG } from '@/lib/constants'
import type { TicketStatus, TicketPriority } from '@/lib/types'
import {
  ArrowLeft, Clock, Calendar, User, Building2, Tag,
  MessageSquare, History, Send, Loader2, MapPin, Paperclip, Trash2
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { formatDistanceToNow, format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export default function TicketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { profile, canManage, isAdmin } = useAuth()
  const { data: ticket, isLoading } = useTicket(id)
  const { data: comments = [] } = useTicketComments(id)
  const { data: updates = [] } = useTicketUpdates(id)
  const updateTicket = useUpdateTicket()
  const addComment = useAddComment()
  const deleteTicket = useDeleteTicket()

  const { data: residents = [] } = useQuery({
    queryKey: ['residents'],
    queryFn: getAllProfiles,
    enabled: canManage
  })

  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [editingStatus, setEditingStatus] = useState(false)
  const [newStatus, setNewStatus] = useState<TicketStatus | ''>('')
  const [newPriority, setNewPriority] = useState<TicketPriority | ''>('')
  const [statusNotes, setStatusNotes] = useState('')
  const [deadline, setDeadline] = useState('')
  const [newAssignee, setNewAssignee] = useState<string>('')

  const handleAddComment = async () => {
    if (!comment.trim() || !profile) return
    setSubmitting(true)
    try {
      await addComment.mutateAsync({
        ticketId: id,
        userId: profile.id,
        content: comment,
      })
      setComment('')
      toast.success('Comentário adicionado')
    } catch {
      toast.error('Erro ao adicionar comentário')
    } finally {
      setSubmitting(false)
    }
  }

  const handleUpdateStatus = async () => {
    if (!profile) return
    setSubmitting(true)
    try {
      const updates: Record<string, unknown> = { notes: statusNotes }
      if (newStatus) updates.status = newStatus
      if (newPriority) updates.priority = newPriority
      if (newAssignee) updates.assigned_to = newAssignee === 'none' ? null : newAssignee
      
      if (deadline) {
        // Fix for 1-day offset: ensure date is interpreted in local time or mid-day UTC
        const dateStr = deadline.includes('T') ? deadline : `${deadline}T12:00:00`
        updates.estimated_deadline = new Date(dateStr).toISOString()
      }

      await updateTicket.mutateAsync({
        id,
        updates,
        userId: profile.id,
      })
      setEditingStatus(false)
      setNewStatus('')
      setNewPriority('')
      setStatusNotes('')
      setDeadline('')
      toast.success('Chamado atualizado com sucesso')
    } catch {
      toast.error('Erro ao atualizar chamado')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteTicket = async () => {
    if (!isAdmin || !window.confirm('Tem certeza que deseja excluir permanentemente este chamado?')) return
    try {
      await deleteTicket.mutateAsync(id)
      toast.success('Chamado excluído com sucesso')
      router.push('/chamados')
    } catch {
      toast.error('Erro ao excluir chamado')
    }
  }

  if (isLoading) {
    return (
      <>
        <Header title="Carregando..." />
        <div className="p-4 md:p-6 space-y-4">
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-60 w-full rounded-xl" />
        </div>
      </>
    )
  }

  if (!ticket) {
    return (
      <>
        <Header title="Chamado não encontrado" />
        <div className="p-6 text-center">
          <p className="text-slate-500">Este chamado não existe ou você não tem acesso.</p>
          <Link href="/chamados">
            <Button variant="outline" className="mt-4 cursor-pointer">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
          </Link>
        </div>
      </>
    )
  }

  const daysOpen = Math.floor((Date.now() - new Date(ticket.created_at).getTime()) / (1000 * 60 * 60 * 24))
  const isOverdue = ticket.estimated_deadline && !['finalizado', 'cancelado'].includes(ticket.status) && new Date(ticket.estimated_deadline) < new Date()

  return (
    <>
      <Header
        title={`Chamado #${ticket.ticket_number}`}
        description={ticket.title}
      />

      <div className="p-4 md:p-6 space-y-4 max-w-4xl mx-auto">
        {/* Back button */}
        <Link href="/chamados">
          <Button variant="ghost" size="sm" className="cursor-pointer">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Voltar
          </Button>
        </Link>

        {/* Main info card */}
        <Card className={`border-0 shadow-sm ${isOverdue ? 'border-l-4 border-l-red-500' : ''}`}>
          <CardContent className="p-4 md:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="text-xl font-bold">{ticket.title}</h2>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <StatusBadge status={ticket.status} />
                  <PriorityBadge priority={ticket.priority} />
                  {isOverdue && (
                    <span className="text-xs text-red-500 font-bold bg-red-50 dark:bg-red-950/30 px-2 py-0.5 rounded-full">
                      ⚠ ATRASADO
                    </span>
                  )}
                </div>
              </div>
              {canManage && (
                <div className="flex gap-2">
                  {isAdmin && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleDeleteTicket}
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Excluir
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingStatus(!editingStatus)}
                    className="cursor-pointer"
                  >
                    Editar Status
                  </Button>
                </div>
              )}
            </div>

            {/* Description */}
            {ticket.description && (
              <div className="mb-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50">
                <p className="text-sm whitespace-pre-wrap">{ticket.description}</p>
              </div>
            )}

            {/* Meta info */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <InfoItem icon={User} label="Solicitante" value={ticket.requester?.full_name || '-'} />
              <InfoItem icon={Tag} label="Categoria" value={ticket.category?.name || '-'} />
              <InfoItem icon={Building2} label="Local" value={`Bloco ${ticket.block} - Apt ${ticket.apartment}`} />
              <InfoItem icon={Clock} label="Dias Aberto" value={`${daysOpen} dias`} />
              <InfoItem icon={Calendar} label="Criado em" value={format(new Date(ticket.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })} />
              <InfoItem
                icon={Calendar}
                label="Prazo"
                value={ticket.estimated_deadline ? format(new Date(ticket.estimated_deadline), 'dd/MM/yyyy', { locale: ptBR }) : 'Não definido'}
              />
              <InfoItem icon={User} label="Responsável" value={ticket.assignee?.full_name || 'Não atribuído'} />
              {ticket.completed_at && (
                <InfoItem icon={Calendar} label="Concluído em" value={format(new Date(ticket.completed_at), 'dd/MM/yyyy', { locale: ptBR })} />
              )}
            </div>
          </CardContent>
        </Card>

        {/* Status Edit Panel */}
        {editingStatus && canManage && (
          <Card className="border-0 shadow-sm border-l-4 border-l-blue-500 animate-in slide-in-from-top-2 duration-200">
            <CardHeader>
              <CardTitle className="text-base">Atualizar Chamado</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="space-y-2">
                  <Label>Novo Status</Label>
                  <Select value={newStatus} onValueChange={(v) => setNewStatus(v as TicketStatus)}>
                    <SelectTrigger className="cursor-pointer">
                      <SelectValue placeholder="Manter atual" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map(s => (
                        <SelectItem key={s} value={s}>{STATUS_CONFIG[s].label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Prioridade</Label>
                  <Select value={newPriority} onValueChange={(v) => setNewPriority(v as TicketPriority)}>
                    <SelectTrigger className="cursor-pointer">
                      <SelectValue placeholder="Manter atual" />
                    </SelectTrigger>
                    <SelectContent>
                      {PRIORITY_OPTIONS.map(p => (
                        <SelectItem key={p} value={p}>{PRIORITY_CONFIG[p].label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Prazo Estimado</Label>
                  <Input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Atribuir Responsável</Label>
                  <Select value={newAssignee} onValueChange={(v) => setNewAssignee(v || '')}>
                    <SelectTrigger className="cursor-pointer">
                      <SelectValue placeholder="Selecionar responsável" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Não atribuído</SelectItem>
                      {residents.map(r => (
                        <SelectItem key={r.id} value={r.id}>{r.full_name} ({r.role === 'sindico' ? 'Síndico' : r.role === 'admin' ? 'Admin' : 'Morador'})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Observações da Atualização</Label>
                <Textarea
                  placeholder="Descreva o que foi feito ou o que está pendente..."
                  value={statusNotes}
                  onChange={(e) => setStatusNotes(e.target.value)}
                  rows={3}
                  className="resize-none"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleUpdateStatus}
                  disabled={submitting}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 cursor-pointer"
                >
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Salvar Alterações
                </Button>
                <Button variant="outline" onClick={() => setEditingStatus(false)} className="cursor-pointer">
                  Cancelar
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tabs: Comments + History */}
        <Tabs defaultValue="comments">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="comments" className="cursor-pointer">
              <MessageSquare className="h-4 w-4 mr-2" />
              Comentários ({comments.length})
            </TabsTrigger>
            <TabsTrigger value="history" className="cursor-pointer">
              <History className="h-4 w-4 mr-2" />
              Histórico ({updates.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="comments" className="mt-4">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4 space-y-4">
                {/* Add comment */}
                <div className="flex gap-2">
                  <Textarea
                    placeholder="Escreva um comentário..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={2}
                    className="resize-none flex-1"
                  />
                  <Button
                    onClick={handleAddComment}
                    disabled={!comment.trim() || submitting}
                    className="self-end cursor-pointer bg-gradient-to-r from-blue-600 to-blue-700"
                  >
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </Button>
                </div>

                <Separator />

                {/* Comments list */}
                {comments.length === 0 ? (
                  <p className="text-center text-sm text-slate-400 py-8">Nenhum comentário ainda</p>
                ) : (
                  <div className="space-y-4">
                    {comments.map(c => (
                      <div key={c.id} className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {c.user?.full_name?.charAt(0) || 'U'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">{c.user?.full_name || 'Usuário'}</span>
                            <span className="text-xs text-slate-400">
                              {formatDistanceToNow(new Date(c.created_at), { addSuffix: true, locale: ptBR })}
                            </span>
                          </div>
                          <p className="text-sm mt-1 whitespace-pre-wrap">{c.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="mt-4">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4">
                {updates.length === 0 ? (
                  <p className="text-center text-sm text-slate-400 py-8">Nenhuma atualização registrada</p>
                ) : (
                  <div className="relative">
                    {/* Timeline line */}
                    <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-800" />

                    <div className="space-y-6">
                      {updates.map(update => (
                        <div key={update.id} className="flex gap-4 relative">
                          <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-950/40 flex items-center justify-center shrink-0 z-10 border-2 border-white dark:border-slate-950">
                            <History className="h-3.5 w-3.5 text-blue-600" />
                          </div>
                          <div className="flex-1 min-w-0 pb-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-medium">{update.user?.full_name || 'Sistema'}</span>
                              <span className="text-xs text-slate-400">
                                {format(new Date(update.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                              </span>
                            </div>
                            <div className="mt-1 space-y-1">
                              {update.new_status && (
                                <p className="text-sm">
                                  Status: <StatusBadge status={update.old_status!} /> → <StatusBadge status={update.new_status} />
                                </p>
                              )}
                              {update.new_priority && (
                                <p className="text-sm">
                                  Prioridade: <PriorityBadge priority={update.old_priority!} /> → <PriorityBadge priority={update.new_priority} />
                                </p>
                              )}
                              {update.notes && (
                                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{update.notes}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}

function InfoItem({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/50">
      <Icon className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
      <div className="min-w-0">
        <p className="text-xs text-slate-400">{label}</p>
        <p className="text-sm font-medium truncate">{value}</p>
      </div>
    </div>
  )
}
