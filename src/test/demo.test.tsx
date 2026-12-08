import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import Demo from '../pages/Demo'
import Landing from '../pages/Landing'
import { demoReviews } from '../lib/demoData'

describe('Demo', () => {
  it('is reachable from the landing page', () => {
    render(<MemoryRouter><Landing /></MemoryRouter>)

    expect(screen.getByRole('link', { name: /try the demo/i })).toHaveAttribute('href', '/demo')
  })

  it('runs a sample review and shows findings on the code, then switches samples', async () => {
    render(<MemoryRouter><Demo stageMs={1} /></MemoryRouter>)
    expect(screen.queryByText(/allows SQL injection/)).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Run review' }))
    expect(await screen.findByText(/allows SQL injection/)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('tab', { name: /money transfer/i }))
    expect(screen.queryByText(/allows SQL injection/)).not.toBeInTheDocument()
  })

  it('only points findings at lines that exist in the sample', () => {
    for (const review of demoReviews) {
      for (const finding of review.findings) {
        expect(finding.line - review.firstLine).toBeGreaterThanOrEqual(0)
        expect(finding.line - review.firstLine).toBeLessThan(review.code.length)
      }
    }
  })
})
