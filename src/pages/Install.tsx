import { ExternalLink } from 'lucide-react'
import { Card } from '../components/ui'
import { config } from '../config/env'

const STEPS = [
  { title: 'Install the GitHub App', text: 'Choose which repositories it can see. It needs to read code and write pull request reviews.' },
  { title: 'Open a pull request', text: 'New and updated pull requests are reviewed automatically. Drafts wait until they are ready.' },
  { title: 'Read the findings', text: 'Inline comments appear on the pull request, and every review is listed in this dashboard.' },
]

export default function Install() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Setup</h1>
        <p className="mt-1 text-sm text-muted">Connect a repository in three steps.</p>
      </div>
      <Card>
        <ol className="divide-y divide-line">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-4 p-5">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand/10 text-sm font-semibold text-brand">{i + 1}</span>
              <div>
                <p className="font-medium">{step.title}</p>
                <p className="mt-1 text-sm text-muted">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Card>
      <a href={config.githubInstallUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand px-3.5 text-sm font-medium text-white hover:opacity-90 dark:text-bg">
        Install the GitHub App <ExternalLink className="h-4 w-4" aria-hidden />
      </a>
      <p className="text-sm text-muted">
        Reviews run only for repository owners enabled on this server. If your pull requests are ignored, ask the
        administrator to add your account.
      </p>
    </div>
  )
}
