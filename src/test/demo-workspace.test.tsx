import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import DemoSignIn from '../pages/DemoSignIn'
import DemoApp from '../pages/DemoApp'
import * as api from '../api/reviews'

vi.mock('../api/reviews')

const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/demo" element={<DemoSignIn />} />
        <Route path="/demo/*" element={<DemoApp runMs={0} />} />
      </Routes>
    </MemoryRouter>,
  )

describe('demo workspace', () => {
  it('signs in with one click, browses a review and never calls the server', async () => {
    open('/demo')
    await userEvent.click(screen.getByRole('button', { name: /continue as demo user/i }))

    expect(await screen.findByText('Let users transfer funds between accounts')).toBeInTheDocument()
    expect(screen.getByRole('note')).toHaveTextContent('sample data only')
    expect(screen.getByRole('link', { name: 'Review on code' })).toHaveAttribute('href', '/demo/walkthrough')

    await userEvent.click(screen.getByRole('link', { name: 'Add user lookup and audit logging' }))
    expect(await screen.findByText(/allows SQL injection/)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /open on github/i })).not.toBeInTheDocument()
    expect(api.getReviews).not.toHaveBeenCalled()
    expect(api.getReview).not.toHaveBeenCalled()
  })

  it('runs a new sample review', async () => {
    open('/demo/dashboard')

    await userEvent.click(await screen.findByRole('button', { name: /new review/i }))
    // pre-filled, so a visitor only has to click Start
    expect(screen.getByLabelText(/repository or pull request url/i)).toHaveValue('acme/wallet')
    await userEvent.click(screen.getByRole('button', { name: 'Start review' }))

    expect(await screen.findByText(/Sample result/, {}, { timeout: 6000 })).toBeInTheDocument()
    expect(api.createReview).not.toHaveBeenCalled()
  }, 10000)
})
