import { redirect } from 'next/navigation'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@/lib/server'

import { ProfileForm } from './profile-form'

export default async function SettingsPage() {
  const supabase = await createClient()

  const { data } = await supabase.auth.getClaims()
  const userId = data?.claims?.sub
  if (!userId) redirect('/auth/login?next=/settings')

  const { data: profile } = await supabase
    .from('profiles')
    .select('email, display_name')
    .eq('id', userId)
    .single()

  return (
    <div className="flex flex-1 items-center justify-center p-6 md:p-10">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Settings</CardTitle>
          <CardDescription>Your profile</CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm
            email={profile?.email ?? String(data?.claims?.email ?? '')}
            displayName={profile?.display_name ?? null}
          />
        </CardContent>
      </Card>
    </div>
  )
}
