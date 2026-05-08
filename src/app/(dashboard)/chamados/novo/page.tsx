'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { useCreateTicket } from '@/hooks/useTickets'
import { useQuery } from '@tanstack/react-query'
import { getCategories } from '@/services/categories'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PRIORITY_OPTIONS, PRIORITY_CONFIG, BLOCKS } from '@/lib/constants'
import type { TicketPriority } from '@/lib/types'
import { Loader2, Send, ImagePlus, X } from 'lucide-react'
import { toast } from 'sonner'
import { uploadAttachment } from '@/services/tickets'

export default function NovoChamadoPage() {
  const { profile } = useAuth()
  const router = useRouter()
  const createTicket = useCreateTicket()
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  })

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [priority, setPriority] = useState<TicketPriority>('media')
  const [apartment, setApartment] = useState(profile?.apartment || '')
  const [block, setBlock] = useState(profile?.block || '')
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFiles = Array.from(e.target.files || [])
    setFiles(prev => [...prev, ...newFiles].slice(0, 5))
  }

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile) return
    if (!categoryId) {
      toast.error('Selecione uma categoria')
      return
    }

    setLoading(true)
    try {
      const ticket = await createTicket.mutateAsync({
        title,
        description,
        category_id: categoryId,
        priority,
        apartment,
        block,
        requester_id: profile.id,
      })

      // Upload attachments
      for (const file of files) {
        try {
          await uploadAttachment(ticket.id, profile.id, file)
        } catch {
          console.error('Failed to upload attachment:', file.name)
        }
      }

      toast.success('Chamado criado com sucesso!', { description: `#${ticket.ticket_number}` })
      router.push('/chamados')
    } catch (err: unknown) {
      const error = err as Error
      toast.error(error.message || 'Erro ao criar chamado')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Header title="Novo Chamado" description="Abra uma nova solicitação" />

      <div className="p-4 md:p-6 max-w-2xl mx-auto">
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Nova Solicitação</CardTitle>
            <CardDescription>
              Preencha os dados abaixo para abrir um chamado de manutenção
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Category */}
              <div className="space-y-2">
                <Label htmlFor="category">Categoria *</Label>
                <Select value={categoryId} onValueChange={(v) => v && setCategoryId(v)}>
                  <SelectTrigger id="category" className="cursor-pointer">
                    <SelectValue placeholder="Selecione a categoria do problema" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.map(cat => (
                      <SelectItem key={cat.id} value={cat.id}>
                        <span className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                          {cat.name}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title">Título *</Label>
                <Input
                  id="title"
                  placeholder="Resumo do problema (ex: Vazamento no banheiro)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  maxLength={120}
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Descrição Detalhada</Label>
                <Textarea
                  id="description"
                  placeholder="Descreva o problema em detalhes. Informe localização exata, o que aconteceu, quando começou..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={5}
                  className="resize-none"
                />
              </div>

              {/* Priority */}
              <div className="space-y-2">
                <Label>Prioridade</Label>
                <div className="grid grid-cols-4 gap-2">
                  {PRIORITY_OPTIONS.map(p => {
                    const config = PRIORITY_CONFIG[p]
                    const isSelected = priority === p
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPriority(p)}
                        className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30'
                            : 'border-transparent bg-slate-50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: config.color }} />
                        <span className="text-xs font-medium">{config.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Block + Apartment */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="block">Bloco</Label>
                  <Select value={block} onValueChange={(v) => v && setBlock(v)}>
                    <SelectTrigger id="block" className="cursor-pointer">
                      <SelectValue placeholder="Bloco" />
                    </SelectTrigger>
                    <SelectContent>
                      {BLOCKS.map(b => (
                        <SelectItem key={b} value={b}>Bloco {b}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="apt">Apartamento</Label>
                  <Input
                    id="apt"
                    placeholder="Ex: 101"
                    value={apartment}
                    onChange={(e) => setApartment(e.target.value)}
                  />
                </div>
              </div>

              {/* File Upload */}
              <div className="space-y-2">
                <Label>Fotos (opcional)</Label>
                <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-4 text-center">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    id="file-upload"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <ImagePlus className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm text-slate-500">Clique para adicionar fotos</p>
                    <p className="text-xs text-slate-400 mt-1">Máximo 5 fotos</p>
                  </label>
                </div>
                {files.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {files.map((file, idx) => (
                      <div key={idx} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-sm">
                        <span className="truncate max-w-[150px]">{file.name}</span>
                        <button
                          type="button"
                          onClick={() => removeFile(idx)}
                          className="text-slate-400 hover:text-red-500 cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit */}
              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg shadow-blue-500/25 h-12 text-base cursor-pointer"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                  <Send className="mr-2 h-5 w-5" />
                )}
                Enviar Solicitação
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
