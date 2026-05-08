import { createClient } from '@/lib/supabase/client'
import type { Category } from '@/lib/types'

const supabase = createClient()

export async function getCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('name')

  if (error) throw error
  return data as Category[]
}
