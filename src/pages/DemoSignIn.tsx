import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Code2 } from 'lucide-react'
import { Button, Card, Logo } from '../components/ui'

/** The demo's front door. No credentials: one click opens a sample workspace. */
export default function DemoSignIn() {
  const navigate = useNavigate()

  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-sm space-y-6 text-center">
        <Link to="/" aria-label="Home" className="inline-block"><Logo /></Link>
        <Card className="p-6">
          <h1 className="text-xl font-semibold tracking-tight">Explore the demo</h1>
          <p className="mt-2 text-sm text-muted">
            A full workspace filled with sample reviews. No account or password needed, and nothing is sent to GitHub or an AI model.
          </p>
          <Button className="mt-5 w-full" onClick={() => navigate('/demo/dashboard')}>
            Continue as demo user <ArrowRight className="h-4 w-4" aria-hidden />
          </Button>
          <Link to="/demo/walkthrough" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline">
            <Code2 className="h-4 w-4" aria-hidden /> Watch a review on the code
          </Link>
        </Card>
        <Link to="/" className="text-sm text-muted hover:text-fg">Back to the home page</Link>
      </div>
    </div>
  )
}
