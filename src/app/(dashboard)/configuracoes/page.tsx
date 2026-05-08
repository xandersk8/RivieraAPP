'use client'

import { useAuth } from '@/hooks/useAuth'
import { useStore } from '@/store/useStore'
import { Header } from '@/components/layout/Header'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Moon, Bell, Shield, Palette } from 'lucide-react'

export default function ConfiguracoesPage() {
  const { profile } = useAuth()
  const { theme, toggleTheme } = useStore()

  return (
    <>
      <Header title="Configurações" description="Personalize sua experiência" />
      <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-4">
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Palette className="h-5 w-5 text-blue-500" />
              Aparência
            </CardTitle>
            <CardDescription>Personalize o visual do sistema</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Moon className="h-5 w-5 text-slate-400" />
                <div>
                  <Label className="text-sm font-medium">Modo Escuro</Label>
                  <p className="text-xs text-slate-500">Ativar tema escuro na interface</p>
                </div>
              </div>
              <Switch
                checked={theme === 'dark'}
                onCheckedChange={toggleTheme}
                className="cursor-pointer"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Bell className="h-5 w-5 text-blue-500" />
              Notificações
            </CardTitle>
            <CardDescription>Gerencie como receber alertas</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium">Notificações no App</Label>
                <p className="text-xs text-slate-500">Receber alertas dentro do sistema</p>
              </div>
              <Switch defaultChecked className="cursor-pointer" />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium">Notificações por E-mail</Label>
                <p className="text-xs text-slate-500">Receber atualizações por e-mail</p>
              </div>
              <Switch defaultChecked className="cursor-pointer" />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium">Chamados Urgentes</Label>
                <p className="text-xs text-slate-500">Alerta imediato para chamados urgentes</p>
              </div>
              <Switch defaultChecked className="cursor-pointer" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Shield className="h-5 w-5 text-blue-500" />
              Segurança
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-slate-500 space-y-2">
              <p><strong>Tipo de conta:</strong> {profile?.role === 'admin' ? 'Administrador' : profile?.role === 'sindico' ? 'Síndico' : 'Morador'}</p>
              <p><strong>Autenticação:</strong> E-mail e Senha</p>
              <p><strong>Último acesso:</strong> Agora</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
