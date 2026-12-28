import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

const COOKIE_NAME = 'jt_booking_desk'
export const TEAM_SESSION_MINUTES = 8 * 60

function teamKey() {
  return process.env.BOOKING_TEAM_KEY?.trim() ?? ''
}

/** A passphrase of at least 12 characters must be configured before the desk can open. */
export function isTeamDeskConfigured() {
  return teamKey().length >= 12
}

export function verifyTeamPassphrase(input: string) {
  const key = teamKey()
  if (!isTeamDeskConfigured() || !input) return false
  const provided = createHash('sha256').update(input).digest()
  const expected = createHash('sha256').update(key).digest()
  return timingSafeEqual(provided, expected)
}

function sign(expires: string) {
  return createHmac('sha256', teamKey()).update(`booking-desk:${expires}`).digest('base64url')
}

export async function hasTeamSession() {
  if (!isTeamDeskConfigured()) return false
  const store = await cookies()
  const token = store.get(COOKIE_NAME)?.value
  if (!token) return false
  const [expires, signature] = token.split('.')
  if (!expires || !signature) return false
  const expiresAt = Number(expires)
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) return false
  const expected = Buffer.from(sign(expires))
  const provided = Buffer.from(signature)
  if (expected.length !== provided.length) return false
  return timingSafeEqual(expected, provided)
}

export async function beginTeamSession() {
  const expires = String(Date.now() + TEAM_SESSION_MINUTES * 60 * 1000)
  const store = await cookies()
  store.set(COOKIE_NAME, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    // The v0 preview runs inside a cross-site iframe, so dev needs a cross-site cookie.
    sameSite: process.env.NODE_ENV === 'development' ? 'none' : 'lax',
    secure: true,
    path: '/booking/team',
    maxAge: TEAM_SESSION_MINUTES * 60,
  })
}

export async function endTeamSession() {
  const store = await cookies()
  store.set(COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === 'development' ? 'none' : 'lax',
    secure: true,
    path: '/booking/team',
    maxAge: 0,
  })
}
