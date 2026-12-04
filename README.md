# VSync

A minimal college companion for VIT-AP students: attendance, marks, timetable, calendar, GPA and more from VTOP, in one calm place.

This repository is the **website** for VSync. The app lives in its own repository.

## The app, in short

- **Native Android**: Kotlin + Jetpack Compose. It began as a fork of the VIT-AP Student App (Flutter/Dart) and was remade natively.
- **Rust scraper**: `lib_vtop` does the VTOP work on the phone (sign-in, captcha, page parsing) and is called straight through JNI.
- **Automatic OTP**: optional. Reads the login code VTOP emails you from your own Gmail (read-only IMAP, one sender only), with credentials kept encrypted in the Android Keystore.
- **Skip planner**: pick when you leave and return; see which classes you would miss and whether you stay above 75%.
- Offline first, no servers, no trackers.

## This site

- **Next.js 16** (App Router), **React 19**
- **GSAP** (ScrollTrigger, Inertia) + **Lenis** smooth scroll
- Plain CSS, self-hosted Epilogue + DM Sans

### Motion system

| Piece | Where |
|---|---|
| Text engine: per-word masks, per-glyph "settle" reveal, scrub reveal | `src/lib/text.js` |
| `<Reveal>` component (`mode`: chars / words / scrub, `when`: scroll / ready / now) | `src/components/Reveal.jsx` |
| Preloader (wordmark fills as it loads, then flies into the navbar logo) | `src/components/Preloader.jsx` |
| Hero (proximity lift, sticker parallax, magnetic CTA) | `src/components/Hero.jsx` |
| Pinned, scrubbed OTP walkthrough | `src/components/OtpFlow.jsx` |

Everything respects `prefers-reduced-motion`. Reveal copy is plain HTML until JS runs, with a timed CSS fallback.

### Links and facts

Store link, repo URL, portfolio and contact email live in `src/lib/site.js`. Change them there.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build
npm run lint
```
