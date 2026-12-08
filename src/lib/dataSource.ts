import { createContext, useContext } from 'react'
import * as api from '../api/reviews'
import type { Review } from '../types'

/** Where the app screens get their data: the real API, or in-memory samples in the demo. */
export interface DataSource {
  /** Path prefix for in-app links ("" or "/demo"). */
  base: string
  /** Pre-filled values for the new review form (demo only). */
  example?: { repository: string; prNumber: string }
  getReviews: () => Promise<Review[]>
  getReview: (id: string) => Promise<Review>
  createReview: (repository: string, prNumber: number) => Promise<Review>
}

const live: DataSource = {
  base: '',
  getReviews: () => api.getReviews(),
  getReview: (id) => api.getReview(id),
  createReview: (repository, prNumber) => api.createReview(repository, prNumber),
}

export const DataSourceContext = createContext<DataSource>(live)

export const useDataSource = () => useContext(DataSourceContext)
