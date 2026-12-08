/**
 * The app is served from the same origin as the API: Vite proxies to the backend in
 * development and the host (Vercel) rewrites in production. So API paths are relative.
 */
const GITHUB_APP_SLUG = import.meta.env.VITE_GITHUB_APP_SLUG ?? 'sean-ai-code-reviewer'

export const config = {
  githubLoginUrl: '/oauth2/authorization/github',
  githubInstallUrl: `https://github.com/apps/${GITHUB_APP_SLUG}/installations/new`,
} as const
