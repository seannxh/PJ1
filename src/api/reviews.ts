import { http } from './http'
import type { Review } from '../types'

export async function getReviews(): Promise<Review[]> {
  const { data } = await http.get<Review[]>('/api/reviews')
  return data
}

export async function getReview(id: string): Promise<Review> {
  const { data } = await http.get<Review>(`/api/reviews/${encodeURIComponent(id)}`)
  return data
}

export async function createReview(repository: string, prNumber: number): Promise<Review> {
  const { data } = await http.post<Review>('/api/reviews', { repository, prNumber })
  return data
}
