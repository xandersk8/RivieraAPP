'use client'

import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { BLOCKS } from '@/lib/constants'
import { updateProfile } from '@/services/profiles'
import { User, Mail, Phone, Building2, Loader2, Save, Lock } from 'lucide-react'
import { toast } from 'sonner'

export default function PerfilPage() {
  const { profile, user } = useAuth()
  const [fullName, setFullName] = useState(profile?.full_name || '')
  const [phone, setPhone] = useState(profile?.phone || '')
  const [apartment, setApartment] = useState(profile?.apartment || '')
  const [block, setBlock] = useState(profile?.block || '')
  const [loading, setLoading] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)
  const { updatePassword } = useAuth()

  const handleSave = async () => {
    if (!profile) return
    setLoading(true)
    try {
      await updateProfile(profile.id, { full_name: fullName, phone, apartment, block })
      toast.success('Perfil atualizado com sucesso!')
    } catch {
      toast.error('Erro ao atualizar perfil')
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordChange = async () => {
    if (newPassword !== confirmPassword) {
      toast.error('As senhas não coincidem')
      return
    }
    if (newPassword.length < 6) {
      toast.error('A senha deve ter no mínimo 6 caracteres')
      return
    }
    setPasswordLoading(true)
    try {
      await updatePassword(newPassword)
      setNewPassword('')
      setConfirmPassword('')
      toast.success('Senha alterada com sucesso!')
    } catch {
      toast.error('Erro ao alterar senha')
    } finally {
      setPasswordLoading(false)
    }
  }

  return (
    <>
      <Header title="Meu Perfil" description="Gerencie suas informações pessoais" />
      <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-4">
        {/* Profile Card */}
        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center mb-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-3xl font-bold mb-3">
                {fullName?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <h2 className="text-xl font-bold">{fullName || 'Usuário'}</h2>
              <p className="text-sm text-slate-500">{user?.email}</p>
              <span className="mt-2 px-3 py-1 rounded-full text-xs font-medium bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300">
                {profile?.role === 'admin' ? 'Administrador' : profile?.role === 'sindico' ? 'Síndico' : 'Morador'}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Informações Pessoais</CardTitle>
            <CardDescription>Atualize seus dados cadastrais</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome Completo</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input id="name" className="pl-10" value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>E-mail</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input className="pl-10" value={user?.email || ''} disabled />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Telefone</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input id="phone" className="pl-10" placeholder="(00) 00000-0000" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Bloco</Label>
                <Select value={block} onValueChange={(v) => v && setBlock(v)}>
                  <SelectTrigger className="cursor-pointer"><SelectValue placeholder="Bloco" /></SelectTrigger>
                  <SelectContent>
                    {BLOCKS.map(b => <SelectItem key={b} value={b}>Bloco {b}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="prof-apt">Apartamento</Label>
                <Input id="prof-apt" placeholder="Ex: 101" value={apartment} onChange={(e) => setApartment(e.target.value)} />
              </div>
            </div>
            <Button onClick={handleSave} disabled={loading} className="w-full bg-gradient-to-r from-blue-600 to-blue-700 cursor-pointer">
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
              Salvar Alterações
            </Button>
          </CardContent>
        </Card>

        {/* Password Change Card */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Segurança</CardTitle>
            <CardDescription>Alterar sua senha de acesso</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-password">Nova Senha</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  id="new-password" 
                  type="password" 
                  className="pl-10" 
                  placeholder="Mínimo 6 caracteres"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirmar Nova Senha</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  id="confirm-password" 
                  type="password" 
                  className="pl-10" 
                  placeholder="Repita a nova senha"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
            <Button 
              onClick={handlePasswordChange} 
              disabled={passwordLoading || !newPassword} 
              variant="outline"
              className="w-full border-blue-200 hover:bg-blue-50 text-blue-700 cursor-pointer"
            >
              {passwordLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Lock className="h-4 w-4 mr-2" />}
              Atualizar Senha
            </Button>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
