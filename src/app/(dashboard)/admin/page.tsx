'use client'

import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getAllProfiles } from '@/services/profiles'
import { updateProfile } from '@/services/profiles'
import { Header } from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { UserRole } from '@/lib/types'
import {
  ArrowLeft, Shield, Users, Search, UserCog, Trash2, Key, Loader2,
  Tag, Plus, Edit2, Check, X as CloseIcon, Palette
} from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { deleteUserAdmin, adminSetUserPassword, adminUpdateUserRole } from '@/services/profiles'
import { getCategories, createCategory, updateCategory, deleteCategory } from '@/services/categories'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Category } from '@/lib/types'

export default function AdminPage() {
  const { isAdmin } = useAuth()
  const router = useRouter()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [selectedUser, setSelectedUser] = useState<{ id: string, name: string } | null>(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  // Only admins can access
  if (!isAdmin) {
    router.replace('/dashboard')
    return null
  }

  const { data: profiles, isLoading } = useQuery({
    queryKey: ['all-profiles'],
    queryFn: getAllProfiles,
  })

  const filteredProfiles = profiles?.filter(p =>
    p.full_name.toLowerCase().includes(search.toLowerCase()) ||
    p.email.toLowerCase().includes(search.toLowerCase())
  ) || []

  const handleRoleChange = async (userId: string, role: UserRole) => {
    try {
      await adminUpdateUserRole(userId, role)
      queryClient.invalidateQueries({ queryKey: ['all-profiles'] })
      toast.success('Função atualizada com sucesso')
    } catch (err: any) {
      toast.error(err.message || 'Erro ao atualizar função')
    }
  }

  const handleDeleteUser = async () => {
    if (!selectedUser) return
    setActionLoading(true)
    try {
      await deleteUserAdmin(selectedUser.id)
      queryClient.invalidateQueries({ queryKey: ['all-profiles'] })
      toast.success('Usuário removido com sucesso')
      setIsDeleteDialogOpen(false)
    } catch (err: any) {
      toast.error(err.message || 'Erro ao remover usuário')
    } finally {
      setActionLoading(false)
      setSelectedUser(null)
    }
  }

  const handleSetPassword = async () => {
    if (!selectedUser || !newPassword) return
    if (newPassword.length < 6) {
      toast.error('A senha deve ter no mínimo 6 caracteres')
      return
    }
    setActionLoading(true)
    try {
      await adminSetUserPassword(selectedUser.id, newPassword)
      toast.success('Senha alterada com sucesso')
      setIsPasswordDialogOpen(false)
      setNewPassword('')
    } catch (err: any) {
      toast.error(err.message || 'Erro ao alterar senha')
    } finally {
      setActionLoading(false)
      setSelectedUser(null)
    }
  }

  const roleColors: Record<UserRole, string> = {
    morador: 'bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-300',
    sindico: 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300',
    admin: 'bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300',
  }

  const roleLabels: Record<UserRole, string> = {
    morador: 'Morador',
    sindico: 'Síndico',
    admin: 'Admin',
  }
  const { data: categories, refetch: refetchCats } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: getCategories,
  })

  const [isCatDialogOpen, setIsCatDialogOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [catForm, setCatForm] = useState({ name: '', color: '#3b82f6', icon: 'tag' })

  const handleSaveCategory = async () => {
    if (!catForm.name) return
    setActionLoading(true)
    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, catForm)
        toast.success('Categoria atualizada')
      } else {
        await createCategory({ ...catForm, slug: catForm.name.toLowerCase().replace(/\s+/g, '-') })
        toast.success('Categoria criada')
      }
      refetchCats()
      setIsCatDialogOpen(false)
      setEditingCategory(null)
      setCatForm({ name: '', color: '#3b82f6', icon: 'tag' })
    } catch (err: any) {
      toast.error('Erro ao salvar categoria')
    } finally {
      setActionLoading(false)
    }
  }

  const handleDeleteCategory = async (id: string) => {
    if (!window.confirm('Tem certeza? Isso pode afetar chamados existentes.')) return
    try {
      await deleteCategory(id)
      refetchCats()
      toast.success('Categoria removida')
    } catch {
      toast.error('Erro ao remover categoria')
    }
  }

  return (
    <>
      <Header title="Administração" description="Gerencie usuários e configurações do sistema" />

      <div className="p-4 md:p-6">
        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="users" className="cursor-pointer">
              <Users className="h-4 w-4 mr-2" />
              Usuários
            </TabsTrigger>
            <TabsTrigger value="categories" className="cursor-pointer">
              <Tag className="h-4 w-4 mr-2" />
              Categorias
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="space-y-6 mt-0">
            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
              <Card className="border-0 shadow-sm">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center">
                    <Users className="h-5 w-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Total</p>
                    <p className="text-lg font-bold">{profiles?.length || 0}</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center">
                    <Shield className="h-5 w-5 text-amber-500" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Síndicos</p>
                    <p className="text-lg font-bold">{profiles?.filter(p => p.role === 'sindico').length || 0}</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center">
                    <UserCog className="h-5 w-5 text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Moradores</p>
                    <p className="text-lg font-bold">{profiles?.filter(p => p.role === 'morador').length || 0}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Users list */}
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base">Gestão de Usuários</CardTitle>
                    <CardDescription>Moradores e permissões</CardDescription>
                  </div>
                </div>
                <div className="relative mt-3">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder="Buscar por nome ou e-mail..."
                    className="pl-10"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {isLoading ? (
                  <div className="p-4 space-y-3">
                    {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
                  </div>
                ) : (
                  <div className="divide-y">
                    {filteredProfiles.map(user => (
                      <div key={user.id} className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                            {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{user.full_name || 'Sem nome'}</p>
                            <p className="text-xs text-slate-500 truncate">{user.email}</p>
                            {user.apartment && (
                              <p className="text-xs text-slate-400">Bloco {user.block} · Apt {user.apartment}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Select
                            value={user.role}
                            onValueChange={(v) => handleRoleChange(user.id, v as UserRole)}
                          >
                            <SelectTrigger className="w-32 cursor-pointer">
                              <Badge className={`${roleColors[user.role]} border-0 text-xs`}>
                                {roleLabels[user.role]}
                              </Badge>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="morador">Morador</SelectItem>
                              <SelectItem value="sindico">Síndico</SelectItem>
                              <SelectItem value="admin">Administrador</SelectItem>
                            </SelectContent>
                          </Select>

                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 text-slate-400 hover:text-blue-600 cursor-pointer"
                            onClick={() => {
                              setSelectedUser({ id: user.id, name: user.full_name })
                              setIsPasswordDialogOpen(true)
                            }}
                          >
                            <Key className="h-4 w-4" />
                          </Button>

                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 text-slate-400 hover:text-red-600 cursor-pointer"
                            onClick={() => {
                              setSelectedUser({ id: user.id, name: user.full_name })
                              setIsDeleteDialogOpen(true)
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="categories" className="space-y-6 mt-0">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">Categorias</h3>
                <p className="text-sm text-slate-500">Gerencie os tipos de chamados do sistema</p>
              </div>
              <Button onClick={() => {
                setEditingCategory(null)
                setCatForm({ name: '', color: '#3b82f6', icon: 'tag' })
                setIsCatDialogOpen(true)
              }} className="bg-blue-600 cursor-pointer">
                <Plus className="h-4 w-4 mr-2" />
                Nova Categoria
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {categories?.map(cat => (
                <Card key={cat.id} className="border-0 shadow-sm">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: cat.color + '20' }}
                      >
                        <Tag className="h-5 w-5" style={{ color: cat.color }} />
                      </div>
                      <div>
                        <p className="font-medium">{cat.name}</p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                          <span className="text-xs text-slate-400 capitalize">{cat.color}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 cursor-pointer"
                        onClick={() => {
                          setEditingCategory(cat)
                          setCatForm({ name: cat.name, color: cat.color, icon: cat.icon || 'tag' })
                          setIsCatDialogOpen(true)
                        }}
                      >
                        <Edit2 className="h-4 w-4 text-slate-400" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-red-400 hover:text-red-600 cursor-pointer"
                        onClick={() => handleDeleteCategory(cat.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Category Dialog */}
        <Dialog open={isCatDialogOpen} onOpenChange={setIsCatDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingCategory ? 'Editar Categoria' : 'Nova Categoria'}</DialogTitle>
              <DialogDescription>
                Configure os detalhes da categoria para classificação dos chamados.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Nome da Categoria</Label>
                <Input 
                  placeholder="Ex: Elétrica, Hidráulica..." 
                  value={catForm.name}
                  onChange={e => setCatForm({...catForm, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Cor de Destaque</Label>
                <div className="flex gap-2 items-center">
                  <Input 
                    type="color" 
                    className="w-12 h-10 p-1 cursor-pointer" 
                    value={catForm.color}
                    onChange={e => setCatForm({...catForm, color: e.target.value})}
                  />
                  <Input 
                    placeholder="#000000" 
                    value={catForm.color}
                    onChange={e => setCatForm({...catForm, color: e.target.value})}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsCatDialogOpen(false)}>Cancelar</Button>
              <Button 
                onClick={handleSaveCategory}
                disabled={actionLoading || !catForm.name}
                className="bg-blue-600"
              >
                {actionLoading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Salvar Categoria
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Remover Usuário</DialogTitle>
              <DialogDescription>
                Tem certeza que deseja remover <strong>{selectedUser?.name}</strong>? 
                Esta ação é permanente e removerá o acesso e o perfil do usuário.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2 sm:gap-0">
              <Button variant="ghost" onClick={() => setIsDeleteDialogOpen(false)}>Cancelar</Button>
              <Button 
                variant="destructive" 
                onClick={handleDeleteUser}
                disabled={actionLoading}
              >
                {actionLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Trash2 className="h-4 w-4 mr-2" />}
                Remover Usuário
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Change Password Dialog */}
        <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Alterar Senha</DialogTitle>
              <DialogDescription>
                Defina uma nova senha para <strong>{selectedUser?.name}</strong>.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <Label htmlFor="admin-new-password">Nova Senha</Label>
              <Input
                id="admin-new-password"
                type="password"
                placeholder="Mínimo 6 caracteres"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoFocus
              />
            </div>
            <DialogFooter className="gap-2 sm:gap-0">
              <Button variant="ghost" onClick={() => setIsPasswordDialogOpen(false)}>Cancelar</Button>
              <Button 
                onClick={handleSetPassword}
                disabled={actionLoading || !newPassword}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {actionLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Key className="h-4 w-4 mr-2" />}
                Alterar Senha
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </>
  )
}
