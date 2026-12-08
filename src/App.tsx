import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import AppShell from './components/AppShell'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import ReviewDetail from './pages/ReviewDetail'
import Install from './pages/Install'
import { getMe } from './api/auth'
import type { User } from './types'

/** `undefined` while checking, `null` when signed out. */
type Session = User | null | undefined

export default function App() {
  const [user, setUser] = useState<Session>(undefined)

  useEffect(() => {
    getMe().then(setUser).catch(() => setUser(null))
  }, [])

  if (user === undefined) {
    return (
      <div className="grid min-h-screen place-items-center text-muted">
        <span className="flex items-center gap-3 text-sm"><Loader2 className="h-5 w-5 animate-spin" aria-hidden /> Loading… the server can take a minute to wake up</span>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <Landing />} />
        {user && (
          <Route element={<AppShell user={user} />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/reviews/:id" element={<ReviewDetail />} />
            <Route path="/install" element={<Install />} />
          </Route>
        )}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
