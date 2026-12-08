import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import AppShell from './components/AppShell'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import ReviewDetail from './pages/ReviewDetail'
import Install from './pages/Install'
import Demo from './pages/Demo'
import DemoSignIn from './pages/DemoSignIn'
import DemoApp from './pages/DemoApp'
import { getMe } from './api/auth'
import type { User } from './types'

/** `undefined` while checking, `null` when signed out. */
type Session = User | null | undefined

/** Everything that depends on whether someone is signed in. */
function SignedInRoutes() {
  const [user, setUser] = useState<Session>(undefined)
  const { pathname } = useLocation()

  useEffect(() => {
    getMe().then(setUser).catch(() => setUser(null))
  }, [])

  // show the public home page at once, even while a sleeping server wakes up
  if (user === undefined && pathname !== '/') {
    return (
      <div className="grid min-h-screen place-items-center text-muted">
        <span className="flex items-center gap-3 text-sm"><Loader2 className="h-5 w-5 animate-spin" aria-hidden /> Loading… the server can take a minute to wake up</span>
      </div>
    )
  }

  return (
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
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* the demo needs no server, so it sits outside the sign-in check */}
        <Route path="/demo" element={<DemoSignIn />} />
        <Route path="/demo/walkthrough" element={<Demo />} />
        <Route path="/demo/*" element={<DemoApp />} />
        <Route path="*" element={<SignedInRoutes />} />
      </Routes>
    </BrowserRouter>
  )
}
