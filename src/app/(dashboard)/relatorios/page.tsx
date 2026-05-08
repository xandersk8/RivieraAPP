'use client'

import { useAuth } from '@/hooks/useAuth'
import { useDashboardStats, useTickets } from '@/hooks/useTickets'
import { Header } from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { STATUS_CONFIG, PRIORITY_CONFIG } from '@/lib/constants'
import { BarChart3, Download, FileText, Table2 } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts'

export default function RelatoriosPage() {
  const { canManage } = useAuth()
  const { data: stats, isLoading } = useDashboardStats()
  const { data: tickets } = useTickets()

  const handleExportCSV = () => {
    if (!tickets) return
    const headers = ['Número', 'Título', 'Status', 'Prioridade', 'Categoria', 'Solicitante', 'Bloco', 'Apartamento', 'Criado em', 'Atualizado em']
    const rows = tickets.map(t => [
      t.ticket_number,
      `"${t.title}"`,
      STATUS_CONFIG[t.status]?.label || t.status,
      PRIORITY_CONFIG[t.priority]?.label || t.priority,
      t.category?.name || '',
      t.requester?.full_name || '',
      t.block,
      t.apartment,
      new Date(t.created_at).toLocaleDateString('pt-BR'),
      new Date(t.updated_at).toLocaleDateString('pt-BR'),
    ])
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `relatorio-chamados-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const CHART_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#F97316', '#6366F1', '#14B8A6', '#EAB308', '#6B7280']

  const statusData = stats?.byStatus?.map(s => ({
    name: STATUS_CONFIG[s.status as keyof typeof STATUS_CONFIG]?.label || s.status,
    value: s.count,
    color: STATUS_CONFIG[s.status as keyof typeof STATUS_CONFIG]?.color || '#6B7280',
  })) || []

  return (
    <>
      <Header title="Relatórios" description="Análise e exportação de dados" />

      <div className="p-4 md:p-6 space-y-6">
        {/* Export actions */}
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={handleExportCSV} className="cursor-pointer">
            <Table2 className="h-4 w-4 mr-2" />
            Exportar CSV
          </Button>
          <Button variant="outline" onClick={handleExportCSV} className="cursor-pointer">
            <Download className="h-4 w-4 mr-2" />
            Exportar Excel
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <SummaryCard title="Total Chamados" value={stats?.total || 0} loading={isLoading} />
          <SummaryCard title="Abertos" value={stats?.open || 0} loading={isLoading} />
          <SummaryCard title="Atrasados" value={stats?.overdue || 0} loading={isLoading} />
          <SummaryCard title="Tempo Médio" value={`${(stats?.avgResolutionDays || 0).toFixed(1)}d`} loading={isLoading} />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-medium">Evolução Mensal</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={stats?.byMonth || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                    <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                    <Bar dataKey="count" fill="#3B82F6" radius={[6, 6, 0, 0]} name="Chamados" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-medium">Distribuição por Status</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {statusData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-sm font-medium">Categorias Mais Frequentes</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={stats?.byCategory || []} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} stroke="#94a3b8" width={100} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                    <Bar dataKey="count" radius={[0, 6, 6, 0]} name="Chamados">
                      {stats?.byCategory?.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color || CHART_COLORS[idx % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}

function SummaryCard({ title, value, loading }: { title: string; value: number | string; loading: boolean }) {
  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="p-4">
        <p className="text-xs text-slate-500">{title}</p>
        {loading ? (
          <Skeleton className="h-8 w-16 mt-1" />
        ) : (
          <p className="text-2xl font-bold mt-1">{value}</p>
        )}
      </CardContent>
    </Card>
  )
}
