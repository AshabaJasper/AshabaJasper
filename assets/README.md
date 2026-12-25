# Profile artwork

SVG artwork for the profile README.

[`showcase/profile-art.mjs`](../showcase/profile-art.mjs) draws the cards (`pearl-ai`, `card-<slug>` and `teaching`, each with a `-mobile` version) and adds motion to the cover (`hero.svg` and `hero-mobile.svg`). Run `npm run profile-art` in `showcase/` to draw them again. The chart numbers in that file come from the result files of each demo repository.

The text is Space Grotesk and Inter, converted to outlines, so no font is downloaded and no script runs when an image loads. The font licences are in `licenses/`. Motion is CSS inside each file and is switched off for viewers who ask for reduced motion.

`apps/` holds screenshots of four live apps. `<slug>.png` files are copies of `docs/demo.png` from each demo repository. Run `npm run sync-screenshots` in `showcase/` to update them.
