'use client'

import { useActionState } from 'react'

import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

import { updateDisplayName, type UpdateProfileState } from './actions'

const initialState: UpdateProfileState = { status: 'idle' }

export function ProfileForm({
  email,
  displayName,
}: {
  email: string
  displayName: string | null
}) {
  const [state, formAction, isPending] = useActionState(updateDisplayName, initialState)

  return (
    <form action={formAction}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="email">이메일</FieldLabel>
          <Input id="email" type="email" value={email} readOnly disabled />
        </Field>
        <Field data-invalid={state.status === 'error' || undefined}>
          <FieldLabel htmlFor="display_name">이름</FieldLabel>
          <Input
            id="display_name"
            name="display_name"
            defaultValue={displayName ?? ''}
            aria-invalid={state.status === 'error' || undefined}
          />
          {state.message && (
            <FieldDescription role={state.status === 'error' ? 'alert' : 'status'}>
              {state.message}
            </FieldDescription>
          )}
        </Field>
        <Button type="submit" variant="outline" size="touch" disabled={isPending}>
          {isPending ? '저장하는 중…' : '저장하기'}
        </Button>
      </FieldGroup>
    </form>
  )
}
