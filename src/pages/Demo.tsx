import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, FileCode, Loader2, Moon, Play, RotateCcw, Sun } from 'lucide-react'
import { Button, Card, Logo, SeverityBadge } from '../components/ui'
import { demoReviews, type DemoReview } from '../lib/demoData'
import { config } from '../config/env'
import { useTheme } from '../lib/useTheme'
import { cn } from '../lib/cn'

const STAGES = ['Webhook received', 'Reading the diff', 'Reviewing with the model', 'Posting comments']
type Phase = 'ready' | 'running' | 'done'

function Walkthrough({ review, stageMs }: { review: DemoReview; stageMs: number }) {
  const [phase, setPhase] = useState<Phase>('ready')
  const [stage, setStage] = useState(0)

  useEffect(() => {
    if (phase !== 'running') return
    const timer = setTimeout(() => {
      if (stage < STAGES.length - 1) setStage(stage + 1)
      else setPhase('done')
    }, stageMs)
    return () => clearTimeout(timer)
  }, [phase, stage, stageMs])

  const run = () => {
    setStage(0)
    setPhase('running')
  }

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="min-w-0">
          <p className="font-mono text-xs text-muted">{review.repo} #{review.prNumber}</p>
          <h2 className="mt-1 text-lg font-semibold">{review.title}</h2>
        </div>
        {phase === 'running' ? (
          <p role="status" className="flex items-center gap-2 text-sm text-info">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> {STAGES[stage]}…
          </p>
        ) : (
          <Button onClick={run}>
            {phase === 'done' ? <RotateCcw className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
            {phase === 'done' ? 'Replay' : 'Run review'}
          </Button>
        )}
      </Card>

      {phase === 'done' && (
        <Card className="p-5">
          <h3 className="text-sm font-semibold">Summary</h3>
          <p className="mt-2 text-sm text-muted">{review.summary}</p>
          <div className="mt-3 flex gap-2">
            {(['error', 'warning', 'suggestion'] as const).map((s) => {
              const count = review.findings.filter((f) => f.severity === s).length
              return count > 0 && <SeverityBadge key={s} severity={s} count={count} />
            })}
          </div>
        </Card>
      )}

      <Card className="overflow-hidden">
        <p className="flex items-center gap-2 border-b border-line bg-subtle/60 px-4 py-2.5 font-mono text-xs">
          <FileCode className="h-4 w-4 text-muted" aria-hidden /> {review.file}
        </p>
        <div className="overflow-x-auto py-2">
          {review.code.map((text, i) => {
            const line = review.firstLine + i
            const added = text.startsWith('+')
            return (
              <div key={line}>
                <div className={cn('flex whitespace-pre px-4 font-mono text-xs leading-6', added && 'bg-ok/10')}>
                  <span className="w-10 shrink-0 select-none text-muted">{line}</span>
                  <code>{text}</code>
                </div>
                {phase === 'done' && review.findings.filter((f) => f.line === line).map((f) => (
                  <div key={f.comment} className="my-2 ml-4 mr-4 space-y-2 rounded-lg border border-line bg-surface p-3 sm:ml-14">
                    <SeverityBadge severity={f.severity} />
                    <p className="text-sm">{f.comment}</p>
                    <p className="text-sm text-muted"><span className="font-medium text-fg">Suggested fix:</span> {f.suggestion}</p>
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}

/** Public, self-contained walkthrough: no sign-in, no server, no AI calls. */
export default function Demo({ stageMs = 700 }: { stageMs?: number }) {
  const [selected, setSelected] = useState(demoReviews[0].id)
  const { dark, toggle } = useTheme()
  const review = demoReviews.find((r) => r.id === selected) ?? demoReviews[0]

  return (
    <div className="min-h-screen">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link to="/demo" aria-label="Demo home"><Logo /></Link>
          <div className="flex items-center gap-2">
            <button onClick={toggle} aria-label={dark ? 'Use light theme' : 'Use dark theme'} className="rounded-md p-2 text-muted hover:bg-subtle hover:text-fg">
              {dark ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
            </button>
            <a href={config.githubLoginUrl} className="inline-flex h-9 items-center rounded-lg border border-line bg-surface px-3.5 text-sm font-medium hover:bg-subtle">Sign in</a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <Link to="/demo" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back
        </Link>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Demo: how a review works</h1>
          <p className="mt-1 text-sm text-muted">
            Pick a sample pull request and run it. These are pre-written examples, so no sign-in or live AI call is needed.
            On connected repositories the same comments are posted to GitHub by Claude.
          </p>
        </div>
        <div role="tablist" aria-label="Sample pull requests" className="flex flex-wrap gap-2">
          {demoReviews.map((r) => (
            <button key={r.id} role="tab" aria-selected={r.id === selected} onClick={() => setSelected(r.id)}
              className={cn('rounded-full border px-3 py-1 text-sm font-medium transition',
                r.id === selected ? 'border-brand bg-brand/10 text-brand' : 'border-line text-muted hover:text-fg')}>
              {r.label}
            </button>
          ))}
        </div>
        <Walkthrough key={review.id} review={review} stageMs={stageMs} />
      </main>
    </div>
  )
}
