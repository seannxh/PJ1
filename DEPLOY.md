# Deploying the web app on Vercel

`vercel.json` forwards `/api`, `/oauth2` and `/login` to the API on Render, so the browser only talks to one
address and session cookies work. Other paths load the app.

1. Deploy the API first (backend repository, `DEPLOY.md`).
2. **Check the Render address.** `vercel.json` assumes `https://ai-code-reviewer-api-lp9s.onrender.com`. Render adds a
   suffix if the name is taken; if so, replace all three destinations and commit.
3. In Vercel: **Add New → Project**, import this repository. Vite is detected automatically.
4. Optional variable: `VITE_GITHUB_APP_SLUG` = your GitHub App's slug.
5. Give the Vercel address to the API as `APP_PUBLIC_URL`, and set the GitHub App callback URL to
   `<that address>/login/oauth2/code/github`.
