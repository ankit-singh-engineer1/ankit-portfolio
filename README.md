# Ankit Singh | Shipped work

A fast, static portfolio for GitHub Pages. It lists the browser extensions and apps published by Ankit Singh, links each one to its public store listing, and is built so that adding the next app means editing a single file.

- No build step, no framework, no dependencies and no trackers
- 16 themes with a circular reveal when you switch. Pick one from the wall at the top of the page, or press `Alt+Shift+.` and `Alt+Shift+,`
- Keyboard friendly, honors reduced motion, and text contrast is checked against WCAG AA in every theme
- Fonts are self-hosted (Archivo, SIL Open Font License), so the page makes no third-party requests

## Preview it on your computer

Use a small local server rather than double-clicking `index.html`. Straight from disk the page still works, but the browser blocks the font preload and logs an error:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>. The VS Code "Live Server" extension works too.

## Publish it on GitHub Pages

The site uses only relative paths, so it works at the root of a domain and inside a project folder alike.

**Option A: a user site at `https://YOUR-NAME.github.io/`**

1. Create a public repository named exactly `YOUR-NAME.github.io`.
2. Put the *contents* of this folder in it, so `index.html` sits at the top level of the repository.
3. Open Settings, then Pages. Under "Build and deployment" choose "Deploy from a branch", pick `main` and `/ (root)`, and save.
4. After a minute or two the site is live.

Or from a terminal. Create the empty repository on GitHub first, then run this inside the folder:

```bash
git init -b main
git add .
git commit -m "Add portfolio site"
git remote add origin https://github.com/YOUR-NAME/YOUR-NAME.github.io.git
git push -u origin main
```

Then continue with step 3. `git add .` picks up the hidden `.nojekyll` file too.

**Option B: a project site at `https://YOUR-NAME.github.io/REPO-NAME/`**

Same steps, with any repository name. The `.nojekyll` file tells GitHub to serve the files as they are.

**Custom domain:** add it under Settings, then Pages. GitHub creates a `CNAME` file for you.

## Add a new app

Everything on the page that comes from your projects lives in `projects.js`.

1. Open `projects.js` and copy the template at the bottom of the file into the list.
2. Fill in the fields. The comment at the top of the file explains each one.
3. Commit and push. GitHub Pages updates itself, and the project count, the footer notes and the filter bar update on their own.

Supported stores are `chrome`, `edge`, `firefox`, `play`, `appstore`, `web` and `github`. The first entry in `stores` becomes the main button. To support another store, add a line to `STORES` in `assets/js/app.js`.

When you have more than one kind of project (for example extensions and Android apps), a filter appears above the list by itself.

## Make the page richer

These three additions make the biggest difference, and none of them need code changes beyond `projects.js`.

- **Real icons.** Copy the 128 px icon from each extension package (usually `icons/icon128.png`) into `assets/img/`, then add `icon: "assets/img/theme-studio-github.png"` to the project. Until then, each project shows a drawn glyph that follows the theme.
- **Screenshots.** Save 3 to 5 screenshots from the store listing in `assets/img/shots/` and list them under `screenshots`. They appear as a scrolling strip beneath the project.
- **A demo video.** Add `{ label: "Watch the demo", url: "https://www.youtube.com/watch?v=..." }` to `links`.

## Keep it current

When you ship a release, update `Version` and `Updated` in that project's `facts`. The store pages are the source of truth, and the site does not read them live.

The details on the page (version, dates, sizes, ratings, feature lists) were taken from the store listings on 19 December 2026.

## Customize

| What | Where |
| --- | --- |
| Headline and intro | `index.html`, inside the hero section |
| Engineering notes | `index.html`, the `notes` list |
| About text and your links | `index.html`, the About section |
| Themes | `assets/css/themes.css`, plus the `THEMES` list in `assets/js/app.js` |
| Which theme a visitor sees first | `DEFAULT_THEME` in `assets/js/app.js`, and the small script in the `<head>` of `index.html` |
| Type, spacing, layout | `assets/css/site.css` |

The About section links to `github.com/ASNR1010`, while the privacy policies in your store listings live under `github.com/ankit-singh-engineer1`. Point the link at whichever account you want visitors to see.

The `<noscript>` block in `index.html` lists the five current store links for visitors with JavaScript turned off. Update it if you want it to stay complete.

## Social preview

LinkedIn, Slack and X need absolute URLs for the preview image. Once you know where the site lives, change this line in `index.html`:

```html
<meta property="og:image" content="https://YOUR-NAME.github.io/assets/img/og.png">
```

and add `<meta property="og:url" content="https://YOUR-NAME.github.io/">` beside it. The image itself is `assets/img/og.png` (1200 by 630).

## Fine print

- Theme Studio for GitHub and Theme Studio for Claude carry the same independence notices as their store listings. They appear in the footer, assembled from each project's `legal` field.
- Store names appear only to say where something is available. The site uses no logos or brand artwork from GitHub, Anthropic, Google or Microsoft.
- The site sets no cookies. The only thing it stores is the visitor's theme choice, in their own browser.

## What is in the folder

```
index.html            the page
projects.js           your projects: the file you edit
assets/css/themes.css the 16 themes
assets/css/site.css   layout and type
assets/js/app.js      renders the projects and runs the theme wall
assets/fonts/         Archivo variable font and its license
assets/img/           favicon, home-screen icon, social preview
.nojekyll             tells GitHub Pages to serve files as they are
robots.txt
```

## Licenses

The Archivo font is licensed under the SIL Open Font License 1.1 (see `assets/fonts/Archivo-OFL-LICENSE.txt`). Choose a license for the rest of the code if you plan to make the repository public.
