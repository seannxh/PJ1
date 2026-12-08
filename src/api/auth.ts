import { http } from './http'
import type { User } from '../types'

/** Rejects with 401 when signed out. */
export async function getMe(): Promise<User> {
  const { data } = await http.get<User>('/api/auth/me')
  return data
}

export async function logout(): Promise<void> {
  await http.post('/api/auth/logout')
}
