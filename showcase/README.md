# Portfolio showcase

The site includes three collections. The first builds four independent demos from the public revisions in [projects.json](projects.json). All models, fixtures and test results live in their source repositories. The showcase runs without a database, a sign-in or model credentials.

Use Git, Node 24 and npm. From this directory run `npm ci`, then `npm run build` and `npm run preview`. The build fetches only the four pinned revisions. Update the pins after checking their workflows. Recheck the published numbers, screenshots and dependency lock when updating.

Vercel and GitHub Pages serve the same relative paths under different origins. The individual apps retain their own licensing and dataset attribution. Geist is redistributed under the included OFL.

## Maintaining the other collections

- [GitHub projects](repositories.json) lists selected public repositories. Each entry includes the repository name, project name, type, stack and short description. Check the public repository before adding it.
- [Client work](client-work.json) uses the public [Persmon project list](https://github.com/AshabaJasper/ashabajasper.dev/blob/6f67db06d223afb5a4a06a8d6bd9008743ce1177/src/data/work.ts) with concise summaries. The five featured rows use the portfolio’s existing WebP previews and link to case studies. Other entries link to matching anchors on the portfolio Work page.
- The static build renders every entry. Browser JavaScript adds category navigation, text search and filters. Share a collection with `#demos`, `#repositories` or `#client-work`. Existing links to individual demos remain valid.
