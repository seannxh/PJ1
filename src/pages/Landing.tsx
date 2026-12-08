import { Lock, MessageSquareCode, Moon, Play, ShieldCheck, Sun, Workflow } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, ErrorBanner, Logo, SeverityBadge } from '../components/ui'
import { config } from '../config/env'
import { useTheme } from '../lib/useTheme'

const FEATURES = [
  { icon: Workflow, title: 'Automatic on every pull request', text: 'A GitHub App webhook starts a review when a pull request is opened or updated.' },
  { icon: MessageSquareCode, title: 'Inline, line-accurate findings', text: 'Issues are posted on the changed lines as a single review, ranked by severity.' },
  { icon: ShieldCheck, title: 'Access follows GitHub', text: 'You only see reviews for repositories GitHub says you can read.' },
]

export default function Landing() {
  const { dark, toggle } = useTheme()
  const loginFailed = new URLSearchParams(window.location.search).get('error') === 'login'

  return (
    <div className="min-h-screen">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <div className="flex items-center gap-2">
            <button onClick={toggle} aria-label={dark ? 'Use light theme' : 'Use dark theme'} className="rounded-md p-2 text-muted hover:bg-subtle hover:text-fg">
              {dark ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
            </button>
            <a href={config.githubLoginUrl} className="inline-flex h-9 items-center rounded-lg border border-line bg-surface px-3.5 text-sm font-medium hover:bg-subtle">Sign in</a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {loginFailed && <div className="pt-6"><ErrorBanner>GitHub sign-in didn’t complete. Please try again.</ErrorBanner></div>}

        <section className="grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Code review that starts the moment you open a pull request</h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              ReviewAI uses Claude to look for bugs and security problems in each change, then comments on the exact lines.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a href={config.githubLoginUrl} className="inline-flex h-11 items-center rounded-lg bg-brand px-5 text-sm font-semibold text-white hover:opacity-90 dark:text-bg">
                Sign in with GitHub
              </a>
              <Link to="/demo" className="inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-surface px-5 text-sm font-semibold hover:bg-subtle">
                <Play className="h-4 w-4" aria-hidden /> Try the demo
              </Link>
              <span className="inline-flex items-center gap-1.5 text-sm text-muted"><Lock className="h-4 w-4" aria-hidden /> Invite-only repositories</span>
            </div>
          </div>

          <Card className="overflow-hidden shadow-xl">
            <p className="border-b border-line bg-subtle/60 px-4 py-2.5 font-mono text-xs text-muted">Example · UserRepository.java</p>
            <pre className="overflow-x-auto px-4 py-3 font-mono text-xs leading-6">
{`  41   public User find(String id) {
  42 +   String sql = "SELECT * FROM users WHERE id = " + id;
  43 +   return jdbc.queryForObject(sql, mapper);`}
            </pre>
            <div className="space-y-2 border-t border-line p-4">
              <SeverityBadge severity="error" />
              <p className="text-sm">The query concatenates user input, which allows SQL injection.</p>
              <p className="text-sm text-muted">Use a parameter: <code className="font-mono">WHERE id = ?</code></p>
            </div>
          </Card>
        </section>

        <section aria-label="Features" className="grid gap-4 pb-24 sm:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <Card key={title} className="p-6">
              <Icon className="h-5 w-5 text-brand" aria-hidden />
              <h2 className="mt-4 font-semibold">{title}</h2>
              <p className="mt-2 text-sm text-muted">{text}</p>
            </Card>
          ))}
        </section>
      </main>
    </div>
  )
}
