import type { TicketStatus, TicketPriority } from './types'

export const APP_NAME = 'Riviera'
export const APP_DESCRIPTION = 'Sistema de Gestão de Condomínio'

// ==========================================
// Status Configuration
// ==========================================

export const STATUS_CONFIG: Record<TicketStatus, { label: string; color: string; bgColor: string; textColor: string; icon: string }> = {
  aberto: {
    label: 'Aberto',
    color: '#3B82F6',
    bgColor: 'bg-blue-50 dark:bg-blue-950/30',
    textColor: 'text-blue-700 dark:text-blue-300',
    icon: 'circle-dot',
  },
  em_analise: {
    label: 'Em Análise',
    color: '#8B5CF6',
    bgColor: 'bg-violet-50 dark:bg-violet-950/30',
    textColor: 'text-violet-700 dark:text-violet-300',
    icon: 'search',
  },
  aguardando_orcamento: {
    label: 'Aguardando Orçamento',
    color: '#F59E0B',
    bgColor: 'bg-amber-50 dark:bg-amber-950/30',
    textColor: 'text-amber-700 dark:text-amber-300',
    icon: 'file-text',
  },
  aguardando_peca: {
    label: 'Aguardando Peça',
    color: '#F97316',
    bgColor: 'bg-orange-50 dark:bg-orange-950/30',
    textColor: 'text-orange-700 dark:text-orange-300',
    icon: 'package',
  },
  em_execucao: {
    label: 'Em Execução',
    color: '#06B6D4',
    bgColor: 'bg-cyan-50 dark:bg-cyan-950/30',
    textColor: 'text-cyan-700 dark:text-cyan-300',
    icon: 'hammer',
  },
  finalizado: {
    label: 'Finalizado',
    color: '#10B981',
    bgColor: 'bg-emerald-50 dark:bg-emerald-950/30',
    textColor: 'text-emerald-700 dark:text-emerald-300',
    icon: 'check-circle',
  },
  cancelado: {
    label: 'Cancelado',
    color: '#6B7280',
    bgColor: 'bg-gray-50 dark:bg-gray-950/30',
    textColor: 'text-gray-700 dark:text-gray-300',
    icon: 'x-circle',
  },
}

export const PRIORITY_CONFIG: Record<TicketPriority, { label: string; color: string; bgColor: string; textColor: string; icon: string }> = {
  baixa: {
    label: 'Baixa',
    color: '#10B981',
    bgColor: 'bg-emerald-50 dark:bg-emerald-950/30',
    textColor: 'text-emerald-700 dark:text-emerald-300',
    icon: 'arrow-down',
  },
  media: {
    label: 'Média',
    color: '#3B82F6',
    bgColor: 'bg-blue-50 dark:bg-blue-950/30',
    textColor: 'text-blue-700 dark:text-blue-300',
    icon: 'minus',
  },
  alta: {
    label: 'Alta',
    color: '#F59E0B',
    bgColor: 'bg-amber-50 dark:bg-amber-950/30',
    textColor: 'text-amber-700 dark:text-amber-300',
    icon: 'arrow-up',
  },
  urgente: {
    label: 'Urgente',
    color: '#EF4444',
    bgColor: 'bg-red-50 dark:bg-red-950/30',
    textColor: 'text-red-700 dark:text-red-300',
    icon: 'alert-triangle',
  },
}

export const STATUS_OPTIONS: TicketStatus[] = [
  'aberto',
  'em_analise',
  'aguardando_orcamento',
  'aguardando_peca',
  'em_execucao',
  'finalizado',
  'cancelado',
]

export const PRIORITY_OPTIONS: TicketPriority[] = [
  'baixa',
  'media',
  'alta',
  'urgente',
]

export const BLOCKS = ['A', 'B', 'C', 'D', 'E']

export const NOTIFICATION_TYPE_LABELS: Record<string, string> = {
  novo_chamado: 'Novo Chamado',
  alteracao_status: 'Alteração de Status',
  prazo_vencido: 'Prazo Vencido',
  novo_comentario: 'Novo Comentário',
  chamado_concluido: 'Chamado Concluído',
}
