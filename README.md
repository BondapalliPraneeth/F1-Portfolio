# Bondapalli Praneeth · F1-inspired portfolio

A cinematic, motorsport-inspired personal portfolio built with React, TypeScript, Three.js (React Three Fiber), GSAP and Tailwind CSS.

> Not affiliated with Formula 1, the FIA or any Formula 1 team. The car, logo and emblem are original designs. The telemetry on the site is illustrative and clearly labelled as such.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # TypeScript only
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build locally
```

You need Node.js 18 or newer.

## Project structure

```
src/
  App.tsx                 routes, layout, page transitions, smooth scroll
  data/                   ALL personal content (edit these first)
    profile.ts            name, roles, email, links, education, interests
    experience.ts         timeline entries
    projects.ts           projects, status, stack, links
    skills.ts             skill groups
    teams.ts              the 10-team showcase: colours, study-car shape, base and power unit
    carComponents.ts      the 10 inspectable components (general F1 engineering text)
  styles/index.css        colour tokens + shared component classes
  utils/theme.ts          colours used inside the 3D scene
  components/
    hero/                 hero, intro loader, 3D loader + 2D fallback
    scenes/               homepage sections (mindset, garage, ticker, finish line)
    showcase/             team showcase, team info, car inspection, component info, project links
    navigation/ ui/ ...   navbar, footer, buttons, labels
  three/                  3D: procedural car, garage scene, camera rig, controls
    models/carConfig.ts   car shape + paint options (no three.js import)
    showcase/             showcase and inspection canvases (lazy-loaded)
  pages/                  one file per route
public/                   favicon, robots.txt, sitemap.xml, og image
```

## Changing the colours

Every colour in the UI comes from CSS variables in `src/styles/index.css`:

```css
:root {
  --c-bg: 5 7 13;         /* midnight background  #05070D */
  --c-accent: 8 123 255;  /* electric blue accent #087BFF */
  --c-accent2: 0 183 255; /* racing blue          #00B7FF */
  --c-ice: 125 211 252;   /* ice blue highlight   #7DD3FC */
  ...
}
```

Values are space-separated RGB so Tailwind opacity modifiers (`bg-race/20`) keep working. Change them there and the whole site updates.

The 3D scene (car paint, glow, floor) reads its colours from `src/utils/theme.ts`. Update that file as well if you change the accent colour.

## Intro experience

First-time visitors to the homepage see a short cinematic intro: click the car or **Enter the paddock**, then start lights, launch, the letters of the name racing into place and a finish-line wipe into the portfolio.

- It plays once per browser (stored in localStorage) and never on internal navigation or deep links.
- **Skip intro** or **Esc** skips it at any time. **Replay intro** in the footer, or `/?intro=1`, shows it again.
- Sound (engine, a pass-by for each letter of the name and a reveal hit) is synthesised in the browser, so there are no audio files. It is on by default, only starts after the visitor's click, and the **Sound** toggle turns it off (remembered).
- Visitors who prefer reduced motion skip it automatically. If WebGL is unavailable, a 2D car is shown and the intro still works.
- Code: `src/components/intro/IntroGate.tsx` (timeline), `src/hooks/useIntro.ts` (state).

## Team showcase ("The paddock")

A scroll-driven section on the homepage with 10 study cars, one for each team on the 2025 Formula 1 grid.

- **The cars are original.** Each car is generated from the site's own procedural model, with different bodywork (nose, sidepods, engine cover, fin, rear wing, front-wing elements) and paint in a colour scheme *inspired by* a team. They are not the teams' real cars, liveries or logos, and the site says so on screen. No team logos, sponsor marks or official livery graphics are used.
- **Team facts** are limited to well-known 2025 details (base and power-unit supplier). Add anything else to `src/data/teams.ts` only if you can cite it.
- **Scrolling** drives the car swap. The current car drives off, the next one drives in, and the UI accent, lighting and floor glow blend to the next team's colours. Prev/next buttons, the team rail and the left/right arrow keys jump between teams.
- **Explore car** opens a full-screen inspector. You can drag to rotate, zoom, switch between 3/4, front, side, rear and top views, and click 10 numbered components. Each component has a panel with its purpose, effect on performance, technical notes and a side-view diagram. The explanations describe modern F1 cars in general, not any team's car. Esc or **Back to showcase** closes it.
- **Performance:** both canvases are separate lazy chunks. The showcase loads when the section is near, mounts only the current team's car and its two neighbours, pauses rendering off-screen and while the inspector is open, and disposes geometry and materials on unmount. Quality settings and the adaptive pixel ratio apply.
- **Fallbacks:** if reduced motion is on, cars swap without driving and the camera jumps instead of flying. Without WebGL, a 2D side-view drawing in the team's colours is shown.
- Code: `src/components/showcase/`, `src/three/showcase/`, `src/data/teams.ts`, `src/data/carComponents.ts`.

## Placeholders to edit before going live

| What | Where |
| --- | --- |
| CV / resume PDF | put the file in `public/` and set `resumeUrl` in `src/data/profile.ts` |
| More project screenshots | put files in `public/images/projects/<slug>/` and list them in that project's `screenshots` in `src/data/projects.ts` |
| Live URL for a project deployed later | `src/data/projects.ts` → set `liveUrl` and change `status` to `'live'` |
| Site domain | `index.html` (canonical, Open Graph, Twitter), `public/sitemap.xml`, `public/robots.txt`: set to `f1-car-portfolio.netlify.app` |
| Certifications (hidden while empty) | `src/data/achievements.ts` → `certifications` |
| Social preview image | `public/images/og-image.svg`. Most social networks need PNG or JPG, so export a 1200×630 PNG and update the `og:image` tag |

## Features

- Skippable cinematic intro (press Esc or click Skip). It plays once per session and is skipped for users who prefer reduced motion.
- Procedurally modelled 3D car inside a garage scene. The camera moves with GSAP ScrollTrigger as you scroll.
- "Inspect car" mode: orbit, zoom, camera presets and clickable component hotspots.
- Quality selector (Auto / High / Med / Low), saved in localStorage. The canvas pauses when off-screen, and 3D resources are disposed on unmount.
- Automatic 2D fallback when WebGL is unavailable, the scene crashes or the WebGL context is lost.
- Responsive layout with a mobile menu, keyboard focus styles, a skip link and reduced-motion support.
- SEO: per-page titles and descriptions, Open Graph, JSON-LD, sitemap and robots.txt.

## Environment variables

None are required. `.env.example` documents an optional `VITE_SITE_URL`. Never commit `.env` files; they are already in `.gitignore`.

## Deploying to Vercel

1. Push this folder to your GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial portfolio"
   git branch -M main
   git remote add origin https://github.com/BondapalliPraneeth/F1-Portfolio.git
   git push -u origin main
   ```
2. In Vercel, choose **Add New → Project** and import the repository.
3. Vercel detects Vite automatically: build command `npm run build`, output directory `dist`.
4. Deploy. `vercel.json` already rewrites every route to `index.html`, so links like `/projects/race-strategy` work on refresh.
5. Replace `your-domain.vercel.app` in `index.html`, `sitemap.xml` and `robots.txt` with your real domain, then push again.

## Testing checklist

- `npm run typecheck`: passes.
- `npm run build`: passes. three.js is split into its own chunk and only loads when the 3D scene is needed.
- Showcase: all 10 teams scroll into view, prev/next work, the inspector opens (views, 10 components, markers), page scroll is locked while it is open, Esc closes it and focus returns to **Explore car**. Checked on desktop, mobile (390 px) and with reduced motion.
- Routes: `/`, `/about`, `/experience`, `/projects`, `/projects/f1-telemetry`, `/projects/race-strategy`, `/projects/ai-race-engineer`, `/projects/3d-car-explorer`, `/skills`, `/contact`, and an unknown URL (404 page).
