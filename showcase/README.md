# Portfolio showcase

The static site at <https://ashabajasper.github.io/AshabaJasper/>. It has a home page, four live demos and one deep-dive page for each demo. It needs no database, sign-in or API key, and it makes no third-party requests.

## Build it

You need Git, Node 24 and npm.

```sh
npm ci
npm run build
npm run preview
```

The build fetches the four demo repositories at the commits pinned in [projects.json](projects.json), compiles each one with Vite, and writes everything to `dist/`.

### Preview local changes to the demos

Set `SHOWCASE_LOCAL` to the folder that holds the four demo repositories. The build then copies each demo as it is on disk, committed or not, and never writes to those folders.

```sh
SHOWCASE_LOCAL=C:/Users/me/Repos npm run build
```

In PowerShell:

```powershell
$env:SHOWCASE_LOCAL = "C:/Users/me/Repos"; npm run build; Remove-Item Env:SHOWCASE_LOCAL
```

In this mode, a demo that does not build gives a warning and not an error. Links to code still point at the pinned commits, so line numbers can be wrong until the pins are updated. CI never sets this variable.

## Release order

1. Push the demo repositories, and wait for their checks to pass.
2. Put the four new commit SHAs in `projects.json`. Update `result` if a number changed.
3. Run `npm run build` without `SHOWCASE_LOCAL`. The list of warnings at the end must be empty: any warning stops this build, and the release with it, so a deep dive with a missing section or code excerpt is never published. To build anyway, set `SHOWCASE_ALLOW_WARNINGS=1`.
4. Run `npm run sync-screenshots` to copy each `docs/demo.png` to `../assets/<slug>.png`. If a result shown on a README card changed, update it in [profile-art.mjs](profile-art.mjs) and run `npm run profile-art`.
5. Push this repository. A push to `main` that changes `showcase/` publishes the site.

## Where each part comes from

| Page part | Source |
| --- | --- |
| Pearl AI, at the top of "ML and data projects" | [live.json](live.json). It is a live system with a private repository, so it has no demo build and no deep dive. |
| The four demos | [projects.json](projects.json) |
| Built for real organisations | [selected.json](selected.json), with previews in `screenshots/` |
| More code | [repositories.json](repositories.json), machine learning first |
| Apps and games | [apps.json](apps.json) |
| `how/<slug>/` | The demo's own files, see below |

Each deep dive is made at build time from the demo repository:

- **The answer**, **What is real and what is simulated**, **Limits** and **Run it yourself** are the README sections with those titles.
- **How it works** is `docs/how-it-works.md`. Images are copied across. If the file has no Mermaid diagram, the one in the README's "How it works" section is shown first. If the file is missing, `docs/design.md` is used.
- **The code that matters** uses the `excerpts` list in `projects.json`. Each entry has a file, a string to `find` and a caption. The build cuts out the whole function that contains the string, so edits do not break the line numbers. A string that is not found gives a warning, and the excerpt is left out.
- The share image is the demo's `public/og.png` if it is 1200 x 630. Otherwise it is [og.png](og.png).

`result` is one sentence with the main number of a project. It is shown only when it is not empty. The profile README has a matching marker, such as `<!-- result:quorumbench -->`.

## Rules to keep

- Addresses that other sites use: `/<slug>/`, `/how/<slug>/`, and `#demos`, `#projects`, `#repositories`, `#apps` and `#client-work` on the home page.
- The demos have no `node_modules` here. They use the packages in this folder, so keep `react`, `react-dom`, `lucide-react`, `@fontsource-variable/inter` and `vite` at the versions the demos use.
- The profile README uses `screenshots/*-640.webp` and `../assets/`.

`npm run art` draws the share image `og.png` again from [art.mjs](art.mjs) and [drawings.mjs](drawings.mjs). `npm run profile-art` draws the profile cover and the README cards into `../assets/` from [profile-art.mjs](profile-art.mjs); the untouched cover drawings it starts from are in [cover/](cover/).

## Licences

Text is set in Schibsted Grotesk and code in JetBrains Mono, both under the SIL Open Font License. Mermaid draws the diagrams, under the MIT license. The build copies each licence next to the files. Each demo keeps its own licence and data credits.
