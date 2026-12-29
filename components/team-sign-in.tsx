'use client'

import { useActionState } from 'react'
import { CircleAlert, Loader2, LockKeyhole } from 'lucide-react'
import { signInTeam, type SignInState } from '@/app/booking/team/actions'

export function TeamSignIn() {
  const [state, formAction, pending] = useActionState(signInTeam, null as SignInState)

  return (
    <form action={formAction} noValidate>
      <div className="bk-field">
        <label className="bk-label" htmlFor="team-passphrase">
          Desk passphrase
        </label>
        <input
          id="team-passphrase"
          name="passphrase"
          type="password"
          className="bk-input"
          autoComplete="current-password"
          maxLength={256}
          required
          aria-invalid={state?.error ? true : undefined}
          aria-describedby="team-passphrase-hint"
        />
        <p id="team-passphrase-hint" className="bk-hint">
          Issued by the JustTravel360 team. The session closes on its own after 8 hours.
        </p>
      </div>
      {state?.error ? (
        <p className="bk-field-error" role="alert">
          <CircleAlert size={14} aria-hidden="true" /> {state.error}
        </p>
      ) : null}
      <button className="bk-submit" type="submit" disabled={pending}>
        {pending ? (
          <Loader2 className="bk-spin" size={18} aria-hidden="true" />
        ) : (
          <LockKeyhole size={18} aria-hidden="true" />
        )}
        <span>{pending ? 'Checking the passphrase…' : 'Open the desk'}</span>
      </button>
    </form>
  )
}
