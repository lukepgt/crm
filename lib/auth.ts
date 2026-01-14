import bcrypt from 'bcrypt'
import { cookies } from 'next/headers'

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export async function createSession(userId: string, restaurantId: string, email?: string) {
  const cookieStore = await cookies()
  const sessionData = JSON.stringify({ userId, restaurantId, email })
  cookieStore.set('session', sessionData, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  })
}

export async function getSession(): Promise<{ userId: string; restaurantId: string; email?: string } | null> {
  const cookieStore = await cookies()
  const session = cookieStore.get('session')

  if (!session?.value) {
    return null
  }

  try {
    return JSON.parse(session.value)
  } catch {
    return null
  }
}

export async function destroySession() {
  const cookieStore = await cookies()
  cookieStore.delete('session')
}
