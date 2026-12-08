import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Dashboard from '../pages/Dashboard'
import ReviewDetail from '../pages/ReviewDetail'
import { parsePullRequest } from '../lib/parsePullRequest'
import { createReview, getReview, getReviews } from '../api/reviews'
import type { Review } from '../types'

vi.mock('../api/reviews')

const review = (over: Partial<Review>): Review => ({
  id: '1', repoFullName: 'octo/mine', prNumber: 7, prTitle: 'Add login', prUrl: 'https://github.com/octo/mine/pull/7',
  status: 'complete', summary: 'Adds login.', errorMessage: null, createdAt: '2026-12-01T10:00:00Z', completedAt: null,
  counts: { error: 2, warning: 1, suggestion: 0 }, comments: null, ...over,
})

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/reviews/:id" element={<ReviewDetail />} />
      </Routes>
    </MemoryRouter>,
  )

beforeEach(() => vi.resetAllMocks())

describe('parsePullRequest', () => {
  it('accepts a pull request URL or a repository and number', () => {
    expect(parsePullRequest('https://github.com/octo/mine/pull/12', '')).toEqual({ repository: 'octo/mine', prNumber: 12 })
    expect(parsePullRequest(' octo/mine ', '3')).toEqual({ repository: 'octo/mine', prNumber: 3 })
  })
})

describe('Dashboard', () => {
  it('lists reviews and filters them by search', async () => {
    vi.mocked(getReviews).mockResolvedValue([review({}), review({ id: '2', prTitle: 'Fix cache', prNumber: 8 })])
    renderAt('/dashboard')

    expect(await screen.findByText('Add login')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Search reviews'), 'cache')

    expect(screen.queryByText('Add login')).not.toBeInTheDocument()
    expect(screen.getByText('Fix cache')).toBeInTheDocument()
  })

  it('starts a manual review and shows server errors', async () => {
    vi.mocked(getReviews).mockResolvedValue([])
    vi.mocked(createReview).mockRejectedValue(new Error('Repository not found, or you don’t have write access'))
    renderAt('/dashboard')

    await userEvent.click(await screen.findByRole('button', { name: /new review/i }))
    await userEvent.type(screen.getByLabelText(/repository or pull request url/i), 'octo/mine')
    await userEvent.type(screen.getByLabelText(/pull request number/i), '7')
    await userEvent.click(screen.getByRole('button', { name: 'Start review' }))

    expect(createReview).toHaveBeenCalledWith('octo/mine', 7)
    expect(await screen.findByRole('alert')).toHaveTextContent('write access')
  })
})

describe('ReviewDetail', () => {
  it('groups findings and filters by severity', async () => {
    vi.mocked(getReview).mockResolvedValue(review({
      comments: [
        { id: 'a', filePath: 'A.java', lineNumber: 4, severity: 'error', comment: 'SQL injection', suggestion: 'Bind it', postedToGithub: true },
        { id: 'b', filePath: 'B.java', lineNumber: 9, severity: 'warning', comment: 'Leaked stream', suggestion: null, postedToGithub: true },
      ],
    }))
    renderAt('/reviews/1')

    expect(await screen.findByText('SQL injection')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Warning 1' }))

    expect(screen.queryByText('SQL injection')).not.toBeInTheDocument()
    expect(screen.getByText('Leaked stream')).toBeInTheDocument()
  })

  it('shows why a review failed', async () => {
    vi.mocked(getReview).mockResolvedValue(review({ status: 'failed', errorMessage: 'The AI service rejected the API key' }))
    renderAt('/reviews/1')

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('rejected the API key'))
  })
})
