/** Accepts "owner/name" plus a number, or a pasted pull request URL. */
export function parsePullRequest(repository: string, number: string) {
  const url = repository.trim().match(/github\.com\/([^/]+\/[^/]+)\/pull\/(\d+)/)
  if (url) return { repository: url[1], prNumber: Number(url[2]) }
  return { repository: repository.trim(), prNumber: Number(number) }
}
