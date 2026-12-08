import { useState, type FormEvent } from 'react'
import { Button, Dialog, ErrorBanner } from './ui'
import { useDataSource } from '../lib/dataSource'
import { parsePullRequest } from '../lib/parsePullRequest'
import type { Review } from '../types'

const field = 'h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm focus:border-brand focus:outline-none'

export default function NewReviewDialog({ onClose, onCreated }: { onClose: () => void; onCreated: (r: Review) => void }) {
  const { createReview, example } = useDataSource()
  const [repository, setRepository] = useState(example?.repository ?? '')
  const [number, setNumber] = useState(example?.prNumber ?? '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const target = parsePullRequest(repository, number)
    if (!target.repository || !Number.isInteger(target.prNumber) || target.prNumber < 1) {
      setError('Enter a repository and pull request number, or paste a pull request URL.')
      return
    }
    setSaving(true)
    setError('')
    try {
      onCreated(await createReview(target.repository, target.prNumber))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start the review.')
      setSaving(false)
    }
  }

  return (
    <Dialog title="New review" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <label className="block text-sm font-medium">
          Repository or pull request URL
          <input autoFocus value={repository} onChange={(e) => setRepository(e.target.value)} placeholder="owner/name" className={`${field} mt-1.5`} />
        </label>
        <label className="block text-sm font-medium">
          Pull request number
          <input value={number} onChange={(e) => setNumber(e.target.value)} inputMode="numeric" placeholder="42" className={`${field} mt-1.5`} />
        </label>
        <p className="text-xs text-muted">You need write access to the repository. Findings are posted to the pull request.</p>
        {error && <ErrorBanner>{error}</ErrorBanner>}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving}>Start review</Button>
        </div>
      </form>
    </Dialog>
  )
}
