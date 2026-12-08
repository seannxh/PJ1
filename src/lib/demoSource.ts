import { demoReviews, type DemoReview } from './demoData'
import type { DataSource } from './dataSource'
import type { Review, ReviewComment, Severity } from '../types'

export const demoUser = {
  githubUsername: 'demo',
  name: 'Demo User',
  avatarUrl: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#4f46e5"/><text x="32" y="42" font-size="28" text-anchor="middle" fill="#fff" font-family="sans-serif">D</text></svg>')}`,
}

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString()

const toComments = (sample: DemoReview): ReviewComment[] =>
  sample.findings.map((f, i) => ({
    id: `${sample.id}-${i}`, filePath: sample.file, lineNumber: f.line, severity: f.severity,
    comment: f.comment, suggestion: f.suggestion, postedToGithub: true,
  }))

function build(over: Partial<Review> & Pick<Review, 'id' | 'repoFullName' | 'prNumber' | 'prTitle'>): Review {
  const comments = over.comments ?? []
  const count = (s: Severity) => comments.filter((c) => c.severity === s).length
  return {
    prUrl: '', status: 'complete', summary: null, errorMessage: null, createdAt: hoursAgo(1), completedAt: null,
    counts: { error: count('error'), warning: count('warning'), suggestion: count('suggestion') },
    ...over,
    comments,
  }
}

const fromSample = (sample: DemoReview, id: string, hours: number): Review =>
  build({
    id, repoFullName: sample.repo, prNumber: sample.prNumber, prTitle: sample.title,
    summary: sample.summary, comments: toComments(sample), createdAt: hoursAgo(hours),
  })

const finding = (id: string, filePath: string, lineNumber: number, severity: Severity, comment: string, suggestion: string): ReviewComment =>
  ({ id, filePath, lineNumber, severity, comment, suggestion, postedToGithub: true })

const seed = (): Review[] => [
  fromSample(demoReviews[1], 'demo-transfer', 2),
  fromSample(demoReviews[0], 'demo-sql', 6),
  build({
    id: 'demo-cache', repoFullName: 'acme/payments-api', prNumber: 124, prTitle: 'Cache account permissions',
    createdAt: hoursAgo(27), summary: 'Adds an in-memory permission cache. Entries are never invalidated.',
    comments: [
      finding('c1', 'src/PermissionCache.java', 18, 'warning', 'Revoked access stays cached until the server restarts.', 'Give entries a time to live.'),
      finding('c2', 'src/PermissionCache.java', 9, 'suggestion', 'HashMap is not safe for concurrent writes.', 'Use ConcurrentHashMap.'),
    ],
  }),
  build({
    id: 'demo-clean', repoFullName: 'acme/wallet', prNumber: 54, prTitle: 'Rename balance helpers',
    createdAt: hoursAgo(50), summary: 'A rename with no change in behaviour.',
  }),
  build({
    id: 'demo-failed', repoFullName: 'acme/wallet', prNumber: 49, prTitle: 'Migrate the whole ledger schema',
    createdAt: hoursAgo(74), status: 'failed', errorMessage: 'The review was cut off. Try a smaller pull request.',
  }),
]

/** A self-contained, in-memory workspace. New reviews "run" for a few seconds, then show a sample result. */
export function createDemoSource(runMs = 4000): DataSource {
  const reviews = seed()
  const finishesAt = new Map<string, { at: number; result: Review }>()

  const settle = () => {
    for (const [id, job] of finishesAt) {
      if (Date.now() >= job.at) {
        reviews[reviews.findIndex((r) => r.id === id)] = job.result
        finishesAt.delete(id)
      }
    }
  }

  return {
    base: '/demo',
    example: { repository: 'acme/wallet', prNumber: '60' },
    getReviews: async () => {
      settle()
      return [...reviews]
    },
    getReview: async (id) => {
      settle()
      const review = reviews.find((r) => r.id === id)
      if (!review) throw new Error('Review not found')
      return review
    },
    createReview: async (repository, prNumber) => {
      const id = `demo-new-${reviews.length}`
      const sample = demoReviews[reviews.length % demoReviews.length]
      const identity = { id, repoFullName: repository, prNumber, prTitle: sample.title, createdAt: hoursAgo(0) }
      const pending = build({ ...identity, status: 'processing' })
      reviews.unshift(pending)
      finishesAt.set(id, {
        at: Date.now() + runMs,
        result: build({ ...identity, summary: `Sample result. ${sample.summary}`, comments: toComments(sample) }),
      })
      return pending
    },
  }
}
