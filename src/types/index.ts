export type ReviewStatus = 'pending' | 'processing' | 'complete' | 'failed'
export type Severity = 'error' | 'warning' | 'suggestion'

/** GET /api/auth/me */
export interface User {
  githubUsername: string
  name: string | null
  avatarUrl: string
}

export interface ReviewComment {
  id: string
  filePath: string
  lineNumber: number | null
  severity: Severity
  comment: string
  suggestion: string | null
  postedToGithub: boolean
}

export interface Review {
  id: string
  repoFullName: string
  prNumber: number
  prTitle: string
  prUrl: string
  status: ReviewStatus
  summary: string | null
  errorMessage: string | null
  createdAt: string
  completedAt: string | null
  counts: Record<Severity, number>
  /** Only present on the single-review endpoint. */
  comments: ReviewComment[] | null
}
