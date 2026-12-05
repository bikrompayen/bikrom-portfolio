# Portfolio Architecture (Phase 1)

Owner: Bikrom Payen
Goal: Immersive 3D developer portfolio with an infinite curved tunnel gallery as the signature visual.

## 1. Tech Stack

| Area | Choice |
|---|---|
| Framework | Next.js (App Router), React, TypeScript |
| Styling | Tailwind CSS |
| 3D | Three.js, React Three Fiber, Drei |
| Animation | GSAP + ScrollTrigger (scroll/3D), Framer Motion (UI transitions) |
| Icons | Lucide |
| Contact | Resend or EmailJS (added only when credentials exist) |
| Data | GitHub public API (with static fallback) |
| Deploy | Vercel |

## 2. Design Direction

- Background: `#050505` (dark default), warm white for light mode
- Typography: one display font (headline) + one clean sans (body), loaded with `next/font`
- Mood: minimal, cinematic, futuristic. Lots of empty space, small uppercase labels
- Accent: one subtle accent color only (decided in Phase 3)

## 3. Tunnel Concept (text version, to be matched with the reference screenshot)

- Camera sits inside a long curved tunnel looking toward a vanishing point
- Rectangular panels are placed on the tunnel walls in rings
- Panels near the camera are large; panels further away shrink toward the center
- Each ring is rotated around the tunnel axis, so the panels form a curved "wall"
- Thin borders and fixed gaps between panels
- Each panel = one project (image texture + metadata)
- Scroll moves the camera forward along the tunnel; mouse/touch adds slight parallax
- Hover = highlight + title/tech label; click = open project detail view

Implementation idea: a `Tunnel` component generates panel positions with math
(angle around the tunnel + depth along Z), renders them as meshes, and a camera
rig moves along Z using scroll progress.

## 4. Folder Structure

```
src/
  app/
    layout.tsx          # fonts, theme, global metadata
    page.tsx            # composes all sections
    sitemap.ts
    robots.ts
    api/
      contact/route.ts  # contact form endpoint (Phase 6)
      chat/route.ts     # AI assistant endpoint (Phase 7, optional)
  components/
    ui/                 # Button, MagneticButton, Cursor, ThemeToggle, Loader
    layout/             # Navbar, Footer, SoundToggle
    three/              # Tunnel, Panel, CameraRig, TunnelScene
    project/            # ProjectDetail, ProjectCard
    assistant/          # ChatWidget (Bikrom AI)
  sections/
    Hero.tsx
    Work.tsx
    About.tsx
    TechStack.tsx
    GitHubActivity.tsx
    Contact.tsx
  hooks/                # useReducedMotion, useWebGL, useMediaQuery, useScrollProgress
  animations/           # gsap setup, text reveal, stagger helpers
  data/
    projects.ts         # all project content lives here
    skills.ts
    site.ts             # name, tagline, social links
  lib/                  # github.ts (API + fallback), utils.ts, validators.ts
  types/                # shared TypeScript types
public/
  images/projects/      # WebP/AVIF project images
  audio/                # original ambient sound (optional)
  cv/                   # CV pdf
docs/
  ARCHITECTURE.md
```

## 5. Data Model (so projects can be added without touching UI)

```ts
type Project = {
  slug: string;
  title: string;
  summary: string;
  status: "concept" | "in-progress" | "completed"; // only "completed" when it really works
  tech: string[];
  image: string;
  githubUrl?: string;
  liveUrl?: string;
  highlights?: string[];
};
```

Placeholders are marked clearly (e.g. `TODO: add real screenshot`). No invented
experience, clients, or awards.

## 6. Key Decisions

1. Tunnel is real 3D (R3F), never a CSS grid.
2. 3D components are loaded with `next/dynamic` (`ssr: false`).
3. WebGL fallback: static responsive gallery if WebGL is unavailable.
4. Mobile: fewer panels, lower pixel ratio, simpler camera motion.
5. `prefers-reduced-motion`: disable scroll-driven camera and heavy effects.
6. Sound: off by default, never autoplays, toggled by the user.
7. AI assistant: frontend-first with scripted answers; clearly not pretending to be a live AI until a backend exists.
8. Theme: CSS variables + `data-theme`, dark default.

## 7. Phase Roadmap and Commit Messages

| Phase | Commit message |
|---|---|
| 1 | `docs: add architecture plan` |
| 2 | `chore: init nextjs project and install dependencies` |
| 3 | `feat: add layout, navbar and theme system` |
| 4 | `feat: build 3D tunnel` |
| 5 | `feat: add project gallery interactions` |
| 6 | `feat: add about, tech stack, github and contact sections` |
| 7 | `feat: add Bikrom AI assistant widget` |
| 8 | `feat: add advanced animations and transitions` |
| 9 | `perf: mobile, accessibility and SEO improvements` |
| 10 | `chore: test and prepare for vercel deployment` |
