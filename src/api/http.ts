import axios, { AxiosError } from 'axios'

/**
 * Same-origin client with session cookies. Axios copies the XSRF-TOKEN cookie into the
 * X-XSRF-TOKEN header on state-changing requests, which the backend requires.
 */
export const http = axios.create({ withCredentials: true })

/** A normalized error so components never deal with Axios internals. */
export class ApiError extends Error {
  readonly status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    const status = error.response?.status
    const message = !error.response
      ? 'We can’t reach the server. It may be waking up; try again in a minute.'
      : (error.response.data?.message ?? 'Something went wrong. Please try again.')
    return Promise.reject(new ApiError(message, status))
  },
)
