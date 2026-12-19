# Portfolio showcase

The site includes four collections. The first builds four independent demos from the public revisions in [projects.json](projects.json). All models, fixtures and test results live in their source repositories. The showcase runs without a database, a sign-in or model credentials.

Use Git, Node 24 and npm. From this directory run `npm ci`, then `npm run build` and `npm run preview`. The build fetches only the four pinned revisions. Update the pins after checking their workflows. Recheck the published numbers, screenshots and dependency lock when updating.

Vercel and GitHub Pages serve the same relative paths under different origins. The individual apps retain their own licensing and dataset attribution. The build includes Inter with its Open Font License. Technology icons come from [Devicon 2.17.0](https://github.com/devicons/devicon/tree/v2.17.0) under the [MIT license](icons/LICENSE.txt). The decorative trefoil is drawn once with Canvas.

## Maintaining the other collections

- [Apps and games](apps.json) lists 15 public browser demos across three categories. Each slug maps to its live Vercel site. For a featured app, include its desktop preview in the screenshots directory with the same slug and a .webp extension. Check the search, category and launch links after changing an entry.

- [GitHub projects](repositories.json) lists selected public repositories. Each entry includes the repository name, project name, type, stack and short description. Check the public repository before adding it.
- [Selected projects](selected.json) uses the public [Persmon project list](https://github.com/AshabaJasper/ashabajasper.dev/blob/6f67db06d223afb5a4a06a8d6bd9008743ce1177/src/data/work.ts) with concise summaries. The five featured rows use the portfolio’s existing WebP previews and link to case studies. Other entries link to matching anchors on the portfolio Work page.
- The static build renders every entry. Browser JavaScript shows the five featured projects first. Search and type filters cover the full directory, including collapsed entries. Share a collection with `#apps`, `#demos`, `#repositories` or `#projects`. Old project bookmarks and individual demo links remain valid.
