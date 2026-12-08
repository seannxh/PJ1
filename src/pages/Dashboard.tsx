import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Search } from 'lucide-react'
import { Button, Card, EmptyState, ErrorBanner, SeverityBadge, Skeleton, StatusBadge } from '../components/ui'
import NewReviewDialog from '../components/NewReviewDialog'
import { useDataSource } from '../lib/dataSource'
import { formatDateTime } from '../lib/formatDate'
import { config } from '../config/env'
import type { Review, ReviewStatus } from '../types'

const field = 'h-9 rounded-lg border border-line bg-surface px-3 text-sm focus:border-brand focus:outline-none'

function Stat({ label, value, hint }: { label: string; value: string | number; hint: string }) {
  return (
    <Card className="p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </Card>
  )
}

export default function Dashboard() {
  const { base, getReviews } = useDataSource()
  const [reviews, setReviews] = useState<Review[] | null>(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [repo, setRepo] = useState('all')
  const [status, setStatus] = useState<ReviewStatus | 'all'>('all')
  const [creating, setCreating] = useState(false)
  const navigate = useNavigate()

  const load = useCallback(
    () => getReviews()
      .then((data) => { setReviews(data); setError('') })
      .catch((e: Error) => setError(e.message)),
    [getReviews],
  )

  useEffect(() => { load() }, [load])

  // refresh while anything is still running
  const running = reviews?.some((r) => r.status === 'pending' || r.status === 'processing')
  useEffect(() => {
    if (!running) return
    const timer = setInterval(load, 5000)
    return () => clearInterval(timer)
  }, [running, load])

  const all = useMemo(() => reviews ?? [], [reviews])
  const repos = useMemo(() => [...new Set(all.map((r) => r.repoFullName))].sort(), [all])
  const visible = all.filter((r) =>
    (repo === 'all' || r.repoFullName === repo)
    && (status === 'all' || r.status === status)
    && `${r.prTitle} ${r.repoFullName} #${r.prNumber}`.toLowerCase().includes(query.trim().toLowerCase()))

  const finished = all.filter((r) => r.status === 'complete' || r.status === 'failed')
  const completed = finished.filter((r) => r.status === 'complete')
  const total = (key: 'error' | 'warning') => completed.reduce((sum, r) => sum + r.counts[key], 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Reviews</h1>
          <p className="mt-1 text-sm text-muted">Pull request reviews for repositories you have access to.</p>
        </div>
        <Button onClick={() => setCreating(true)}><Plus className="h-4 w-4" aria-hidden /> New review</Button>
      </div>

      {error && <ErrorBanner>{error} <button onClick={load} className="font-medium underline">Retry</button></ErrorBanner>}

      <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {reviews === null && !error ? (
          [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)
        ) : (
          <>
            <Stat label="Reviews" value={all.length} hint={`${repos.length} ${repos.length === 1 ? 'repository' : 'repositories'}`} />
            <Stat label="Errors found" value={total('error')} hint="Across completed reviews" />
            <Stat label="Warnings found" value={total('warning')} hint="Across completed reviews" />
            <Stat label="Success rate" value={finished.length ? `${Math.round((completed.length / finished.length) * 100)}%` : '—'} hint="Completed vs. failed" />
          </>
        )}
      </section>

      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-3">
          <div className="relative min-w-48 flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" aria-hidden />
            <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search reviews" placeholder="Search title, repository or number" className={`${field} w-full pl-9`} />
          </div>
          <select value={repo} onChange={(e) => setRepo(e.target.value)} aria-label="Repository" className={field}>
            <option value="all">All repositories</option>
            {repos.map((r) => <option key={r}>{r}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value as ReviewStatus | 'all')} aria-label="Status" className={field}>
            <option value="all">Any status</option>
            <option value="pending">Queued</option>
            <option value="processing">Reviewing</option>
            <option value="complete">Complete</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        {reviews === null ? (
          error ? null : <div className="space-y-3 p-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : all.length === 0 ? (
          <EmptyState
            title="No reviews yet"
            action={<a href={config.githubInstallUrl} className="text-sm font-medium text-brand hover:underline">Install the GitHub App</a>}
          >
            Open a pull request on a connected repository, or start a review yourself.
          </EmptyState>
        ) : visible.length === 0 ? (
          <EmptyState title="Nothing matches">Try a different search or filter.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Pull request</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Findings</th>
                  <th className="px-4 py-3 font-medium">Started</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visible.map((r) => (
                  <tr key={r.id} className="hover:bg-subtle/60">
                    <td className="px-4 py-3">
                      <Link to={`${base}/reviews/${r.id}`} className="font-medium hover:text-brand">{r.prTitle}</Link>
                      <p className="mt-0.5 font-mono text-xs text-muted">{r.repoFullName} #{r.prNumber}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3"><StatusBadge status={r.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        {r.status !== 'complete' ? <span className="text-muted">—</span>
                          : r.counts.error + r.counts.warning + r.counts.suggestion === 0 ? <span className="text-muted">None</span>
                          : (['error', 'warning', 'suggestion'] as const).filter((s) => r.counts[s] > 0).map((s) => <SeverityBadge key={s} severity={s} count={r.counts[s]} />)}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted">{formatDateTime(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {creating && <NewReviewDialog onClose={() => setCreating(false)} onCreated={(r) => navigate(`${base}/reviews/${r.id}`)} />}
    </div>
  )
}
