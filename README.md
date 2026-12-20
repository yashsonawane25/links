# Yash Figures It Out — "The Figure-It-Out Desk"

A hand-built link-in-bio. Static HTML, CSS and vanilla JS. No build step, no frameworks, no external requests (fonts are local).

## Files
| Path | What it is |
|---|---|
| `index.html` | Markup, SEO/social metadata, JSON-LD Person data, inline SVG icon sprite |
| `style.css` | Design tokens (CSS custom properties), both themes, all components and breakpoints |
| `main.js` | Theme, share dialog, "What I'm figuring out" panel, portrait/book/tilt interactions, terminal typing |
| `assets/img/` | `profile.png` (original, kept as fallback), `portrait.webp` (cutout of the lime disc from profile.png), `english.webp`, `ai.webp`, `og-image.jpg` (1200x630) |
| `assets/fonts/` | Barlow Condensed Bold Italic (your font, subset), Space Grotesk, IBM Plex Mono, with OFL licences |
| `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | Favicons |

## Deploy to GitHub Pages (https://yashsonawane25.github.io/links/)
1. In the `links` repository, replace the old files with the contents of this folder (keep `index.html` at the repo root).
2. Commit and push to `main`.
3. Settings → Pages → Source: "Deploy from a branch", Branch: `main`, folder `/ (root)`. Save.
4. Open https://yashsonawane25.github.io/links/ after about a minute.

All asset paths are relative, so it also works from any other sub-path or a custom domain. If you change the address, update the `canonical`, `og:url`, `og:image`, `twitter:image` and JSON-LD URLs in `index.html` (social platforms need absolute URLs there).

## Adding your animated profile GIF
`linktree-profile-animated.gif` was not in the ZIP, so the site uses `profile.png`. To use the GIF:
1. Put the file at `assets/img/linktree-profile-animated.gif`.
2. In `index.html`, add `data-animated="assets/img/linktree-profile-animated.gif"` to the `<img id="portrait-img" ...>` tag.

The pause/play button next to the portrait then switches between the GIF and the still image. Visitors with reduced-motion enabled start paused.

## Editing content
- Links: the six `<a>` tags inside `<nav class="desk">`. URLs are unchanged from your original.
- Topics in the "?" panel: the `<li>` chips in `#figuring`.
- Colours and spacing: tokens at the top of `style.css`.
- Easter egg: tap the `Y!` logo five times.

## Notes
- Social previews are cached by WhatsApp/LinkedIn/Instagram. Use LinkedIn's Post Inspector to refresh after the first deploy.
- Fonts: Barlow Condensed, Space Grotesk and IBM Plex Mono are all SIL Open Font License 1.1 (licences in `assets/fonts/`).
