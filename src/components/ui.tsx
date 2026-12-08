import { useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { AlertOctagon, CheckCircle2, Clock, Loader2, ScanSearch, X, XCircle } from 'lucide-react'
import { cn } from '../lib/cn'
import { severityStyle } from '../lib/severity'
import type { ReviewStatus, Severity } from '../types'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost'; loading?: boolean }

const buttonVariants = {
  primary: 'bg-brand text-white dark:text-bg hover:opacity-90',
  secondary: 'border border-line bg-surface hover:bg-subtle',
  ghost: 'text-muted hover:bg-subtle hover:text-fg',
}

export function Button({ variant = 'primary', loading, disabled, className, children, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={cn(
        'inline-flex h-9 items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60',
        buttonVariants[variant],
        className,
      )}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  )
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('rounded-xl border border-line bg-surface', className)}>{children}</div>
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-white dark:text-bg">
        <ScanSearch className="h-4 w-4" aria-hidden />
      </span>
      <span className="text-[15px] font-semibold tracking-tight">ReviewAI</span>
    </span>
  )
}

const statusStyle: Record<ReviewStatus, { label: string; className: string; icon: typeof Clock }> = {
  pending: { label: 'Queued', className: 'text-muted', icon: Clock },
  processing: { label: 'Reviewing', className: 'text-info', icon: Loader2 },
  complete: { label: 'Complete', className: 'text-ok', icon: CheckCircle2 },
  failed: { label: 'Failed', className: 'text-danger', icon: XCircle },
}

export function StatusBadge({ status }: { status: ReviewStatus }) {
  const { label, className, icon: Icon } = statusStyle[status]
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-sm font-medium', className)}>
      <Icon className={cn('h-4 w-4', status === 'processing' && 'animate-spin')} aria-hidden />
      {label}
    </span>
  )
}

export function SeverityBadge({ severity, count }: { severity: Severity; count?: number }) {
  const { label, className, icon: Icon } = severityStyle[severity]
  return (
    <span
      className={cn('inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium', className)}
      title={count === undefined ? undefined : `${count} ${label.toLowerCase()}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {count ?? label}
      {count !== undefined && <span className="sr-only"> {label.toLowerCase()}</span>}
    </span>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-lg bg-subtle', className)} aria-hidden />
}

export function ErrorBanner({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
      <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  )
}

export function EmptyState({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-subtle text-muted">
        <ScanSearch className="h-6 w-6" aria-hidden />
      </span>
      <p className="mt-4 font-medium">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted">{children}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={title} className="relative w-full max-w-md rounded-xl border border-line bg-surface p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-md p-1 text-muted hover:bg-subtle hover:text-fg">
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
