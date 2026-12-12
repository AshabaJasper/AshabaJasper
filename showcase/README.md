# Portfolio showcase

The site builds four independent demos from the public revisions in [projects.json](projects.json). All models, fixtures and test results live in their source repositories. The showcase runs without a database, a sign-in or model credentials.

Use Git, Node 24 and npm. From this directory run `npm ci`, then `npm run build` and `npm run preview`. The build fetches only the four pinned revisions. Update the pins after checking their workflows. Recheck the published numbers, screenshots and dependency lock when updating.

Vercel and GitHub Pages serve the same relative paths under different origins. The individual apps retain their own licensing and dataset attribution. Geist is redistributed under the included OFL.
