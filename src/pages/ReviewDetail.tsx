import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink, FileCode, RefreshCw } from 'lucide-react'
import { Button, Card, EmptyState, ErrorBanner, SeverityBadge, Skeleton, StatusBadge } from '../components/ui'
import { severityStyle } from '../lib/severity'
import { useDataSource } from '../lib/dataSource'
import { formatDateTime } from '../lib/formatDate'
import { cn } from '../lib/cn'
import type { Review, ReviewComment, Severity } from '../types'

const SEVERITIES: Severity[] = ['error', 'warning', 'suggestion']

function Finding({ comment }: { comment: ReviewComment }) {
  return (
    <li className="space-y-2 px-4 py-4">
      <div className="flex items-center gap-2">
        <SeverityBadge severity={comment.severity} />
        {comment.lineNumber != null && <span className="font-mono text-xs text-muted">Line {comment.lineNumber}</span>}
      </div>
      <p className="whitespace-pre-wrap text-sm leading-relaxed">{comment.comment}</p>
      {comment.suggestion && (
        <div className="rounded-lg bg-subtle px-3 py-2 text-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Suggested fix</p>
          <p className="mt-1 whitespace-pre-wrap leading-relaxed">{comment.suggestion}</p>
        </div>
      )}
    </li>
  )
}

export default function ReviewDetail() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { base, getReview, createReview } = useDataSource()
  const [loaded, setLoaded] = useState<Review | null>(null)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState<Severity | 'all'>('all')
  const [retrying, setRetrying] = useState(false)

  const load = useCallback(
    () => getReview(id)
      .then((r) => { setLoaded(r); setError('') })
      .catch((e: Error) => setError(e.message)),
    [id, getReview],
  )

  useEffect(() => { load() }, [load])

  // ignore a previously viewed review while the new one loads
  const review = loaded?.id === id ? loaded : null
  const running = review?.status === 'pending' || review?.status === 'processing'
  useEffect(() => {
    if (!running) return
    const timer = setInterval(load, 4000)
    return () => clearInterval(timer)
  }, [running, load])

  const retry = async () => {
    if (!review) return
    setRetrying(true)
    try {
      const next = await createReview(review.repoFullName, review.prNumber)
      navigate(`${base}/reviews/${next.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not start the review.')
    } finally {
      setRetrying(false)
    }
  }

  const comments = review?.comments ?? []
  const shown = comments.filter((c) => filter === 'all' || c.severity === filter)
  const files = [...new Set(shown.map((c) => c.filePath))]

  return (
    <div className="space-y-6">
      <Link to={`${base}/dashboard`} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="h-4 w-4" aria-hidden /> All reviews
      </Link>

      {error && <ErrorBanner>{error}</ErrorBanner>}
      {!review && !error && <div className="space-y-3"><Skeleton className="h-20" /><Skeleton className="h-40" /></div>}

      {review && (
        <>
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="font-mono text-xs text-muted">{review.repoFullName} #{review.prNumber}</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight">{review.prTitle}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-4">
                <StatusBadge status={review.status} />
                <span className="text-sm text-muted">{formatDateTime(review.createdAt)}</span>
              </div>
            </div>
            <div className="flex gap-2">
              {!running && (
                <Button variant="secondary" onClick={retry} loading={retrying}>
                  <RefreshCw className="h-4 w-4" aria-hidden /> Review again
                </Button>
              )}
              {review.prUrl && <a href={review.prUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-2 rounded-lg border border-line bg-surface px-3.5 text-sm font-medium hover:bg-subtle">
                <ExternalLink className="h-4 w-4" aria-hidden /> Open on GitHub
              </a>}
            </div>
          </header>

          {review.status === 'failed' && <ErrorBanner>{review.errorMessage ?? 'The review failed.'}</ErrorBanner>}

          {running && (
            <Card><EmptyState title="Review in progress">Claude is reading the changes. This page updates on its own.</EmptyState></Card>
          )}

          {review.summary && (
            <Card className="p-5">
              <h2 className="text-sm font-semibold">Summary</h2>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted">{review.summary}</p>
            </Card>
          )}

          {review.status === 'complete' && (comments.length === 0 ? (
            <Card><EmptyState title="No issues found">Nothing in this change needed a comment.</EmptyState></Card>
          ) : (
            <section aria-label="Findings" className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {(['all', ...SEVERITIES] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setFilter(s)}
                    aria-pressed={filter === s}
                    className={cn('rounded-full border px-3 py-1 text-sm font-medium transition',
                      filter === s ? 'border-brand bg-brand/10 text-brand' : 'border-line text-muted hover:text-fg')}
                  >
                    {s === 'all' ? `All ${comments.length}` : `${severityStyle[s].label} ${comments.filter((c) => c.severity === s).length}`}
                  </button>
                ))}
              </div>
              {files.map((file) => (
                <Card key={file} className="overflow-hidden">
                  <h3 className="flex items-center gap-2 border-b border-line bg-subtle/60 px-4 py-2.5 font-mono text-xs">
                    <FileCode className="h-4 w-4 text-muted" aria-hidden /> <span className="truncate">{file || 'General'}</span>
                  </h3>
                  <ul className="divide-y divide-line">
                    {shown.filter((c) => c.filePath === file).map((c) => <Finding key={c.id} comment={c} />)}
                  </ul>
                </Card>
              ))}
            </section>
          ))}
        </>
      )}
    </div>
  )
}
