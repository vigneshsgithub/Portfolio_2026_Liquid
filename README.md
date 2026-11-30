# Vignesh S — Portfolio v2 "Liquid"

A light-first, highly interactive portfolio. A real-time WebGL2 fluid simulation runs behind the whole site, and the hero portrait is rendered inside it, so it ripples and refracts as you stir the page.

Previous version (ASCII portrait, "Still Loading"): https://portfolio-2026-mu-dusky.vercel.app · [repo](https://github.com/vigneshsgithub/Portfolio_2026)

**Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, raw WebGL2 + GLSL (fluid), matter-js (physics), GSAP + ScrollTrigger, Lenis, Framer Motion.

## Setup

```bash
npm i
npm run dev        # http://localhost:3000
npm run build && npm start
```

Deploy: import the repo in Vercel (no configuration needed). Live at https://my-portfolio-liquid.vercel.app. Set `NEXT_PUBLIC_SITE_URL` if you move to a custom domain for canonical URLs, the sitemap and Open Graph tags.

## Editing content

All copy lives in **`data/profile.ts`**: profile, experience, BeeHub modules, tech stack, AI toolkit, projects, credentials and interests.

## Interactions

| Where | What |
| --- | --- |
| Everywhere | Move to stir the ink and click to splash; scrolling drags the fluid |
| Hero | Portrait refracts in the fluid; the giant name swells toward the cursor (variable font) |
| Dock | macOS-style magnification, active-section dot, scroll progress, theme / sound / ⌘K |
| ⌘K / Ctrl+K | Command menu: jump to sections, copy email, call, WhatsApp, LinkedIn, open projects. **T** = theme, **S** = sound |
| About | Words light up as you scroll; stats roll like odometers |
| Experience | Stacked sticky cards that deal like a deck |
| BeeHub | Animated bento tiles; click to expand into a detail view (shared-element morph) |
| Stack | Physics playground (matter-js): drag, throw, Shake, Zero-G, Reset |
| AI workflow | Run the spec → agent → review → test → ship pipeline; drag the tool rows |
| Projects | A preview card follows the cursor over each row |
| Credentials | Swipeable card deck |
| Beyond code | Move a chess knight, serve a shuttle, hold to lift reps |
| Contact | Kinetic "LET'S TALK"; copying the email makes an ink splash |

## Architecture

```
app/                    layout (fonts, theme bootstrap, metadata, JSON-LD), page, sitemap, robots, OG image
components/
  fluid/FluidCanvas     fixed WebGL2 canvas: input → splats, portrait compositing, theme sync
  kinetic/              KineticText (variable-font letters), Odometer
  layout/               Dock, Footer
  sections/             Hero, About, Experience, BeeHub, TechStack, AiWorkflow, Projects, Education, BeyondCode, Contact
  ui/                   Preloader, Cursor, CommandPalette, Magnetic, Icons
lib/
  fluid/                Fluid (simulation driver), shaders (commented GLSL), bus (splash from anywhere)
  animations/           GSAP setup, Lenis smooth scroll, reveal helpers
  store.ts, sound.ts, theme.ts, hooks/
data/profile.ts         all content
```

### Fluid simulation

`lib/fluid/Fluid.ts` implements a stable-fluids solver on half-float framebuffers. Each frame runs curl, vorticity confinement, divergence, a Jacobi pressure solve, gradient subtraction, then advects velocity and dye. The display pass composites the background, then the portrait (UV-offset by the local velocity, with an RGB split that grows with flow speed), then the dye: ink on paper in light mode, glow in dark mode. The portrait follows the DOM element `[data-portrait-anchor]`, so GSAP can animate it like any element.

## Performance and accessibility

- The hero needs no three.js. matter-js loads only when the playground comes into view, and the fluid pauses when the tab is hidden.
- With `prefers-reduced-motion`, or without WebGL2, the site shows a static portrait and simple fades, and skips the fluid, physics and kinetic motion.
- Every toy and control is a real button; the command menu and dialogs have keyboard support and focus handling; animated text keeps its full content for screen readers.
