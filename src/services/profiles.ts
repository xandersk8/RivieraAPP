import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/lib/types'

const supabase = createClient()

export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) throw error
  return data as Profile
}

export async function updateProfile(userId: string, updates: Partial<Profile>) {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()

  if (error) throw error
  return data as Profile
}

export async function getAllProfiles() {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('is_active', true)
    .order('full_name')

  if (error) throw error
  return data as Profile[]
}

export async function getStaffProfiles() {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .in('role', ['sindico', 'admin'])
    .eq('is_active', true)
    .order('full_name')

  if (error) throw error
  return data as Profile[]
}

export async function deleteUserAdmin(userId: string) {
  const { error } = await supabase.rpc('delete_user_admin', { target_user_id: userId })
  if (error) throw error
}

export async function adminSetUserPassword(userId: string, password: string) {
  const { error } = await supabase.rpc('admin_set_user_password', { 
    target_user_id: userId, 
    new_password: password 
  })
  if (error) throw error
}

export async function adminUpdateUserRole(userId: string, role: string) {
  const { error } = await supabase.rpc('admin_update_user_role', { 
    target_user_id: userId, 
    new_role: role 
  })
  if (error) throw error
}
