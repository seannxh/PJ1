import { useState } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import AppShell from '../components/AppShell'
import Dashboard from './Dashboard'
import ReviewDetail from './ReviewDetail'
import Install from './Install'
import { DataSourceContext } from '../lib/dataSource'
import { createDemoSource, demoUser } from '../lib/demoSource'

/** The real app screens, running on sample data under /demo. */
export default function DemoApp({ runMs }: { runMs?: number }) {
  const [source] = useState(() => createDemoSource(runMs))
  const navigate = useNavigate()

  return (
    <DataSourceContext.Provider value={source}>
      <Routes>
        <Route
          element={
            <AppShell
              user={demoUser}
              signOutLabel="Exit demo"
              extraLink={{ to: '/walkthrough', label: 'Review on code' }}
              onSignOut={() => navigate('/')}
              notice="Demo mode: sample data only. Nothing is sent to GitHub or an AI model."
            />
          }
        >
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="reviews/:id" element={<ReviewDetail />} />
          <Route path="install" element={<Install />} />
        </Route>
        <Route path="*" element={<Navigate to="/demo/dashboard" replace />} />
      </Routes>
    </DataSourceContext.Provider>
  )
}
