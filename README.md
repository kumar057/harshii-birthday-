# Happy Birthday Harshini — Beyond Memories

A six-chapter, responsive birthday story with interactive memories, films, a birthday studio and special cinematic moments. No application server or build step is required.

## Development

Run a local static server from the repository root:

```bash
python -m http.server 8000
```

Open http://localhost:8000/. The current site is hosted on Vercel and GitHub Pages.

## Project structure

- `index.html`: semantic chapters, controls and dialogs.
- `assets/story.css`: responsive layout, themes and 3D motion.
- `assets/story.js`: gallery, navigation, video and loading of interactive experiences.
- `assets/studio.js` and `assets/cinema.js`: on-demand modules for the birthday studio and cinematic dialogs.
- `assets/*.jpg` and original video files: original media preserved for keepsakes and full-screen views.
- `assets/*-preview.webp`, `hero-*.webp` and `film-poster.webp`: lighter display assets. Update the corresponding preview when changing an original photograph.
- `.github/workflows/responsive-qa.yml`: browser layout, interaction, keyboard, accessibility and performance checks.
- `.github/workflows/deploy-pages.yml`: GitHub Pages deployment.

The Chapters menu includes a persistent Reduce animations setting; the site's motion always respects the operating system's reduced-motion preference. All personal recordings, wishes and time-capsule data remain in the browser. The site retains its existing noindex request; this does not make a publicly hosted site private.

### Fonts

Cormorant Garamond and Manrope are self-hosted Latin-subset variable WOFF2 files from the [Google Fonts repository](https://github.com/google/fonts), distributed under SIL Open Font License 1.1. License notices are in `assets/fonts/`.
