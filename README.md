# Nipa Anjum · Research portfolio

[Website](https://nipaanjum.github.io/) · [GitHub Pages settings](https://github.com/NipaAnjum/NipaAnjum.github.io/settings/pages)

The repository contains the React and TypeScript source and a ready-to-publish copy in `docs/`. All project pages have permanent URLs, publication metadata, citations and locally hosted figures. The production pages include the article text in the initial response. JavaScript adds search, charts, navigation controls and animation.

## Publish on GitHub Pages

1. Extract the ZIP on your computer. In [NipaAnjum.github.io](https://github.com/NipaAnjum/NipaAnjum.github.io), choose **Add file → Upload files** or use the upload link on an empty repository.
2. Drag the extracted contents into the uploader. Check that `docs/`, `public/`, `src/`, `scripts/`, `README.md`, `package.json`, `package-lock.json` and `tsconfig.json` appear at the repository root. Commit to `main`. Keep the separate preview file on your own computer.
3. Under **Settings → Pages → Build and deployment**, select **Deploy from a branch**. Choose **main** and **/docs**, then **Save**. If you previously set the folder to the root, switch it to **/docs**.
4. Once the Pages deployment finishes, open the website and try a direct link such as [the walking study](https://nipaanjum.github.io/projects/walking/). Confirm the CV and paper links before posting on LinkedIn.

The supplied build works immediately, with no installation or custom workflow. The site uses paths rooted at the account domain. To preview without a server, open the separate downloadable preview in a browser. Opening the generated pages directly from disk will skip their web-root assets.

## Local development

Install Node.js 22 or newer with npm. From the top level of this repository, run

```sh
npm ci
npm test
npm run dev
```

Open [localhost on port 4173](http://127.0.0.1:4173/). Stop with Ctrl+C and restart the command after edits.

- `npm test` checks project paths, citations, assets, chart ranges and table dimensions.
- `npm run build` type-checks the project, regenerates the complete `docs/` directory and bundles the client with esbuild.
- `npm run preview` also creates the single-file offline preview, including embedded fonts, figures and CV.

## Update the portfolio

- Edit profile links, experience, education, honors and press in `src/data/profile.json`. The introduction is in `src/components/Home.tsx`.
- Edit the publication list in `src/data/papers.json`. To add a study, copy a similar entry, assign a unique lowercase slug, update all text, authors and identifiers, and remove any unused optional fields. Keep existing slugs unchanged to preserve shared links. The first four entries appear initially in the publication list, and the `featured` flag controls the research gallery.
- Put figures in `public/assets/`. A featured study uses a WebP cover and a JPG sharing image with the same base name. Keep meaningful figure descriptions. The website publishes every file in this directory, so keep private materials elsewhere.
- Replace the existing CV in `public/assets/` using the same filename. Theme colors and typography are in `src/styles/base.css`. Small-screen styles and reduced-motion rules are in `src/styles/mobile.css`.
- After edits run `npm test` and `npm run build`. Commit both your changes and the rebuilt `docs/` tree to `main`. The build replaces all files inside `docs/`, including generated HTML, CSS and JavaScript. Keep hand-written changes in the source folders.

The site uses locally served Manrope, DM Sans and IBM Plex Mono. Font licenses are included in the generated assets. Your theme preference is saved in your browser. Animation controls respect the device’s reduced-motion setting.
