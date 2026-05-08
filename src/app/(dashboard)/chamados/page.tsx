'use client'

import { useState, useMemo } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useTickets, useMyTickets } from '@/hooks/useTickets'
import { Header } from '@/components/layout/Header'
import { StatusBadge, PriorityBadge } from '@/components/tickets/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { STATUS_OPTIONS, PRIORITY_OPTIONS, STATUS_CONFIG, BLOCKS } from '@/lib/constants'
import { useQuery } from '@tanstack/react-query'
import { getCategories } from '@/services/categories'
import type { TicketFilters, Ticket } from '@/lib/types'
import {
  Search, PlusCircle, Filter, X, Calendar, Building2,
  ChevronRight, Clock, SlidersHorizontal, ClipboardList,
} from 'lucide-react'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export default function ChamadosPage() {
  const { profile, canManage } = useAuth()
  const [filters, setFilters] = useState<TicketFilters>({})
  const [showFilters, setShowFilters] = useState(false)
  const [search, setSearch] = useState('')

  const allTicketsQuery = useTickets()
  const myTicketsQuery = useMyTickets(profile?.id)

  const { data: allTickets, isLoading } = canManage ? allTicketsQuery : myTicketsQuery

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  })

  // Client-side filtering
  const filteredTickets = useMemo(() => {
    if (!allTickets) return []
    let result = [...allTickets]

    if (search) {
      const s = search.toLowerCase()
      result = result.filter(t =>
        t.title.toLowerCase().includes(s) ||
        t.description.toLowerCase().includes(s) ||
        t.ticket_number.toString().includes(s)
      )
    }
    if (filters.status && filters.status !== 'all') {
      result = result.filter(t => t.status === filters.status)
    }
    if (filters.priority && filters.priority !== 'all') {
      result = result.filter(t => t.priority === filters.priority)
    }
    if (filters.category_id && filters.category_id !== 'all') {
      result = result.filter(t => t.category_id === filters.category_id)
    }
    if (filters.block && filters.block !== 'all') {
      result = result.filter(t => t.block === filters.block)
    }

    return result
  }, [allTickets, search, filters])

  const activeFilterCount = Object.values(filters).filter(v => v && v !== 'all').length

  return (
    <>
      <Header
        title="Chamados"
        description={canManage ? 'Gerencie todas as solicitações' : 'Suas solicitações'}
      />

      <div className="p-4 md:p-6 space-y-4">
        {/* Actions bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Buscar chamados..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              Filtros
              {activeFilterCount > 0 && (
                <span className="ml-2 w-5 h-5 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </Button>
            <Link href="/chamados/novo">
              <Button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg shadow-blue-500/25 cursor-pointer">
                <PlusCircle className="h-4 w-4 mr-2" />
                Novo Chamado
              </Button>
            </Link>
          </div>
        </div>

        {/* Filters panel */}
        {showFilters && (
          <Card className="border-0 shadow-sm animate-in slide-in-from-top-2 duration-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium">Filtros</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setFilters({})}
                  className="text-xs cursor-pointer"
                >
                  <X className="h-3 w-3 mr-1" />
                  Limpar
                </Button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Select
                  value={filters.status || 'all'}
                  onValueChange={(v) => v && setFilters({ ...filters, status: v as TicketFilters['status'] })}
                >
                  <SelectTrigger className="cursor-pointer">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os status</SelectItem>
                    {STATUS_OPTIONS.map(s => (
                      <SelectItem key={s} value={s}>{STATUS_CONFIG[s].label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={filters.priority || 'all'}
                  onValueChange={(v) => v && setFilters({ ...filters, priority: v as TicketFilters['priority'] })}
                >
                  <SelectTrigger className="cursor-pointer">
                    <SelectValue placeholder="Prioridade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    {PRIORITY_OPTIONS.map(p => (
                      <SelectItem key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={filters.category_id || 'all'}
                  onValueChange={(v) => v && setFilters({ ...filters, category_id: v })}
                >
                  <SelectTrigger className="cursor-pointer">
                    <SelectValue placeholder="Categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    {categories?.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={filters.block || 'all'}
                  onValueChange={(v) => v && setFilters({ ...filters, block: v })}
                >
                  <SelectTrigger className="cursor-pointer">
                    <SelectValue placeholder="Bloco" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {BLOCKS.map(b => (
                      <SelectItem key={b} value={b}>Bloco {b}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Ticket list */}
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        ) : filteredTickets.length === 0 ? (
          <Card className="border-0 shadow-sm">
            <CardContent className="py-16 text-center">
              <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
                <ClipboardList className="h-8 w-8 text-slate-400" />
              </div>
              <h3 className="font-semibold text-lg">Nenhum chamado encontrado</h3>
              <p className="text-sm text-slate-500 mt-1">
                {search || activeFilterCount > 0
                  ? 'Tente ajustar os filtros de busca'
                  : 'Crie seu primeiro chamado clicando no botão acima'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {filteredTickets.map(ticket => (
              <TicketCard key={ticket.id} ticket={ticket} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}



function TicketCard({ ticket }: { ticket: Ticket }) {
  const isOverdue = ticket.estimated_deadline && !['finalizado', 'cancelado'].includes(ticket.status) && new Date(ticket.estimated_deadline) < new Date()
  const daysOpen = Math.floor((Date.now() - new Date(ticket.created_at).getTime()) / (1000 * 60 * 60 * 24))

  return (
    <Link href={`/chamados/${ticket.id}`}>
      <Card className={`border-0 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group ${isOverdue ? 'border-l-4 border-l-red-500' : ''}`}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-sm font-bold"
              style={{ backgroundColor: ticket.category?.color + '15', color: ticket.category?.color }}
            >
              #{ticket.ticket_number}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-medium text-sm group-hover:text-blue-600 transition-colors truncate">
                    {ticket.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 flex-wrap">
                    <span>{ticket.requester?.full_name || 'Anônimo'}</span>
                    {ticket.block && <span>· Bloco {ticket.block}</span>}
                    {ticket.apartment && <span>· Apt {ticket.apartment}</span>}
                    <span>· {ticket.category?.name}</span>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-blue-500 transition-colors shrink-0 mt-1" />
              </div>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <StatusBadge status={ticket.status} />
                <PriorityBadge priority={ticket.priority} />
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {daysOpen}d aberto
                </span>
                {isOverdue && (
                  <span className="text-xs text-red-500 font-medium">⚠ Atrasado</span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
