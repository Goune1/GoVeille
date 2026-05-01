import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import { PreferencesForm } from './PreferencesForm'
import type { Profile } from '@/types'

export default async function ParametresPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/login')

  return (
    <div>
      <Header
        title="Paramètres"
        description="Gérez vos préférences de notification et de digest"
      />
      <PreferencesForm profile={profile as Profile} />
    </div>
  )
}
