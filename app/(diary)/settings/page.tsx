import type { Metadata } from 'next'

import { AiConsentSwitch } from '@/components/ai-consent'
import { LogoutButton } from '@/components/logout-button'
import { Card, CardContent } from '@/components/ui/card'
import { requireUser } from '@/lib/diaries'

import { ProfileForm } from './profile-form'

export const metadata: Metadata = { title: '설정' }

export default async function SettingsPage() {
  const { supabase, userId } = await requireUser('/settings')
  const { data: profile } = await supabase
    .from('profiles')
    .select('email, display_name, ai_consent_at')
    .eq('id', userId)
    .single()
    .throwOnError()

  return (
    <>
      <h1>설정</h1>
      <Card>
        <CardContent>
          <AiConsentSwitch consented={profile.ai_consent_at !== null} />
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <ProfileForm email={profile.email ?? ''} displayName={profile.display_name} />
        </CardContent>
      </Card>
      <LogoutButton />
    </>
  )
}
