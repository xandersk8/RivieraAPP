'use client'

import { useDashboardStats } from '@/hooks/useTickets'
import { useAuth } from '@/hooks/useAuth'
import { Header } from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { StatusBadge, PriorityBadge } from '@/components/tickets/StatusBadge'
import { useTickets } from '@/hooks/useTickets'
import { STATUS_CONFIG, PRIORITY_CONFIG } from '@/lib/constants'
import {
  ClipboardList, AlertTriangle, CheckCircle, Clock,
  TrendingUp, BarChart3, ArrowRight,
} from 'lucide-react'
import Link from 'next/link'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area,
} from 'recharts'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useRouter } from 'next/navigation'

export default function DashboardPage() {
  const { profile, canManage, isMorador } = useAuth()
  const { data: stats, isLoading: statsLoading } = useDashboardStats()
  const { data: tickets, isLoading: ticketsLoading } = useTickets()
  const router = useRouter()

  // If morador, redirect to chamados
  if (isMorador) {
    router.replace('/chamados')
    return null
  }

  const recentTickets = tickets?.slice(0, 8) || []
  const overdueTickets = tickets?.filter(t => {
    if (['finalizado', 'cancelado'].includes(t.status)) return false
    if (!t.estimated_deadline) return false
    return new Date(t.estimated_deadline) < new Date()
  }).slice(0, 5) || []

  const criticalTickets = tickets?.filter(t =>
    t.priority === 'urgente' && !['finalizado', 'cancelado'].includes(t.status)
  ).slice(0, 5) || []

  const CHART_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#F97316', '#6366F1', '#14B8A6', '#EAB308', '#6B7280']

  return (
    <>
      <Header title="Dashboard" description="Visão geral do condomínio" />

      <div className="p-4 md:p-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total de Chamados"
            value={stats?.total || 0}
            icon={ClipboardList}
            color="blue"
            loading={statsLoading}
          />
          <StatsCard
            title="Chamados Abertos"
            value={stats?.open || 0}
            icon={Clock}
            color="amber"
            loading={statsLoading}
          />
          <StatsCard
            title="Atrasados"
            value={stats?.overdue || 0}
            icon={AlertTriangle}
            color="red"
            loading={statsLoading}
          />
          <StatsCard
            title="Concluídos"
            value={stats?.completed || 0}
            icon={CheckCircle}
            color="emerald"
            loading={statsLoading}
          />
        </div>

        {/* Average resolution + category count */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="border-0 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">Tempo Médio de Resolução</CardTitle>
              <TrendingUp className="h-4 w-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-10 w-32" />
              ) : (
                <div className="text-3xl font-bold text-blue-600">
                  {stats?.avgResolutionDays?.toFixed(1) || '0'} <span className="text-base font-normal text-slate-400">dias</span>
                </div>
              )}
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">Categorias Mais Frequentes</CardTitle>
              <BarChart3 className="h-4 w-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : (
                <div className="flex flex-wrap gap-2">
                  {stats?.byCategory?.slice(0, 5).map(cat => (
                    <span key={cat.name} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                      {cat.name} ({cat.count})
                    </span>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Monthly Chart */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-medium">Chamados por Mês</CardTitle>
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={stats?.byMonth || []}>
                    <defs>
                      <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                    <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                    <Tooltip
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    />
                    <Area type="monotone" dataKey="count" stroke="#3B82F6" strokeWidth={2} fill="url(#colorCount)" name="Chamados" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Category Pie Chart */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-medium">Chamados por Categoria</CardTitle>
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={stats?.byCategory || []}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="count"
                      nameKey="name"
                    >
                      {stats?.byCategory?.map((entry, idx) => (
                        <Cell key={entry.name} fill={entry.color || CHART_COLORS[idx % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Recent Tickets */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium">Últimos Chamados</CardTitle>
              <Link href="/chamados" className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1">
                Ver todos <ArrowRight className="h-3 w-3" />
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              {ticketsLoading ? (
                <div className="p-4 space-y-3">
                  {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : (
                <div className="divide-y">
                  {recentTickets.map(ticket => (
                    <Link
                      key={ticket.id}
                      href={`/chamados/${ticket.id}`}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">#{ticket.ticket_number} - {ticket.title}</p>
                        <p className="text-xs text-slate-500">
                          {ticket.requester?.full_name} · {formatDistanceToNow(new Date(ticket.created_at), { addSuffix: true, locale: ptBR })}
                        </p>
                      </div>
                      <StatusBadge status={ticket.status} />
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Critical + Overdue */}
          <div className="space-y-4">
            <Card className="border-0 shadow-sm border-l-4 border-l-red-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                  Chamados Urgentes
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {criticalTickets.length === 0 ? (
                  <p className="px-4 py-6 text-center text-sm text-slate-400">Nenhum chamado urgente 🎉</p>
                ) : (
                  <div className="divide-y">
                    {criticalTickets.map(ticket => (
                      <Link key={ticket.id} href={`/chamados/${ticket.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">#{ticket.ticket_number} - {ticket.title}</p>
                          <p className="text-xs text-slate-500">{ticket.category?.name}</p>
                        </div>
                        <PriorityBadge priority={ticket.priority} />
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm border-l-4 border-l-amber-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-500" />
                  Chamados Atrasados
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {overdueTickets.length === 0 ? (
                  <p className="px-4 py-6 text-center text-sm text-slate-400">Nenhum chamado atrasado 🎉</p>
                ) : (
                  <div className="divide-y">
                    {overdueTickets.map(ticket => (
                      <Link key={ticket.id} href={`/chamados/${ticket.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">#{ticket.ticket_number} - {ticket.title}</p>
                          <p className="text-xs text-red-500 font-medium">
                            Prazo: {new Date(ticket.estimated_deadline!).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                        <StatusBadge status={ticket.status} />
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  )
}

// ==========================================
// Stats Card Component
// ==========================================

function StatsCard({ title, value, icon: Icon, color, loading }: {
  title: string
  value: number
  icon: React.ElementType
  color: 'blue' | 'amber' | 'red' | 'emerald'
  loading: boolean
}) {
  const colors = {
    blue: 'from-blue-500 to-blue-600 shadow-blue-500/25',
    amber: 'from-amber-500 to-amber-600 shadow-amber-500/25',
    red: 'from-red-500 to-red-600 shadow-red-500/25',
    emerald: 'from-emerald-500 to-emerald-600 shadow-emerald-500/25',
  }

  return (
    <Card className="border-0 shadow-sm overflow-hidden">
      <CardContent className="p-4 md:p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs md:text-sm text-slate-500 font-medium">{title}</p>
            {loading ? (
              <Skeleton className="h-8 w-16 mt-1" />
            ) : (
              <p className="text-2xl md:text-3xl font-bold mt-1">{value}</p>
            )}
          </div>
          <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl bg-gradient-to-br ${colors[color]} shadow-lg flex items-center justify-center`}>
            <Icon className="h-5 w-5 md:h-6 md:w-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
