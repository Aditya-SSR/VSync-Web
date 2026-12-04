'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

const HARD_STOP = 6500; // nothing outlives this, whatever the ticker does

/* Just the wordmark. It fills with ink left to right as the page loads, the
 * blue dot pops, and then the whole word flies to the logo in the navbar and
 * lands on it exactly, so the intro hands over to the page instead of
 * disappearing in front of it.
 *
 * The word is built the same way as `.vs-nav__logo` (one text node, same
 * weight, tracking and dot proportions), so the landing is seamless.
 */
export default function Preloader() {
  const rootRef = useRef(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    // Second visit this session: skip the intro. Deferred a tick so first
    // paint matches the server render.
    if (document.documentElement.dataset.vsReady === '1') {
      const id = window.setTimeout(() => setGone(true), 0);
      return () => window.clearTimeout(id);
    }

    const finish = () => {
      if (document.documentElement.dataset.vsReady === '1') return;
      document.documentElement.dataset.vsReady = '1';
      window.dispatchEvent(new Event('vs:ready'));
    };

    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      finish();
      const id = window.setTimeout(() => setGone(true), 0);
      return () => window.clearTimeout(id);
    }

    const root = rootRef.current;
    if (!root) return;

    const navLogo = document.querySelector('.vs-nav__logo');
    const showLogo = () => {
      if (navLogo) gsap.set(navLogo, { clearProps: 'opacity' });
    };
    // The real logo waits under the intro until the word lands on it.
    if (navLogo) gsap.set(navLogo, { opacity: 0 });

    // Plain timeout, not part of the timeline: if the rAF ticker stalls the
    // loader still gets out of the way and the real logo comes back.
    const hardStop = window.setTimeout(() => {
      finish();
      showLogo();
      setGone(true);
    }, HARD_STOP);

    const ctx = gsap.context(() => {
      const word = root.querySelector('.vs-preloader__word');
      const mask = root.querySelector('.vs-preloader__mask');
      const text = root.querySelector('.vs-preloader__text');
      const dot = root.querySelector('.vs-preloader__dot');
      const panel = root.querySelector('.vs-preloader__panel');
      const curve = root.querySelector('.vs-preloader__curve path');

      gsap.set(word, { xPercent: -50, yPercent: -50 });
      gsap.set(text, { yPercent: 112 });
      gsap.set(dot, { scale: 0, transformOrigin: '50% 100%' });

      const progress = { v: 0 };
      const paint = () => text.style.setProperty('--p', progress.v + '%');
      paint();

      const tl = gsap.timeline();

      tl.to(text, { yPercent: 0, duration: 0.9, ease: 'expo.out' }, 0.1)
        // loading happens inside the letters themselves
        .to(
          progress,
          { v: 100, duration: 1.9, ease: 'power2.inOut', onUpdate: paint },
          0.35
        )
        .to(dot, { scale: 1, duration: 0.9, ease: 'elastic.out(1, 0.4)' }, '>-0.05');

      // ── flight to the navbar ────────────────────────────────────────────
      tl.addLabel('fly', '>+0.2').call(
        // ctx.add keeps this delayed timeline inside the context, so the
        // cleanup below kills it too
        () => ctx.add(() => {
          // swap the gradient fill for a plain colour so it can be tweened
          text.style.backgroundImage = 'none';
          text.style.webkitTextFillColor = 'currentColor';
          text.style.color = '#1a1a1a';
          mask.style.overflow = 'visible';

          const from = word.getBoundingClientRect();
          const to = navLogo
            ? navLogo.getBoundingClientRect()
            : { left: from.left, top: 26, width: from.width, height: from.height };

          const scale = to.width / from.width;
          const dx = to.left + to.width / 2 - (from.left + from.width / 2);
          const dy = to.top + to.height / 2 - (from.top + from.height / 2);

          const fly = gsap.timeline();
          fly
            .to(
              word,
              {
                x: dx,
                y: dy,
                scale,
                duration: 1.15,
                ease: 'expo.inOut',
              },
              0
            )
            // ink on the beige curtain, white once it is over the dark hero
            .to(text, { color: '#ffffff', duration: 0.5, ease: 'power1.inOut' }, 0.45)
            .to(
              curve,
              { attr: { d: 'M0 0H100V0Q50 46 0 0Z' }, duration: 0.5, ease: 'power2.out' },
              0.05
            )
            .to(panel, { yPercent: -100, duration: 1.05, ease: 'expo.inOut' }, 0.05)
            .to(
              curve,
              { attr: { d: 'M0 0H100V0Q50 0 0 0Z' }, duration: 0.5, ease: 'power2.in' },
              0.6
            )
            // the hero starts writing itself while the word is still flying
            .call(finish, null, 0.7)
            .call(
              () => {
                showLogo();
                setGone(true);
              },
              null,
              1.18
            );
        }),
        null,
        'fly'
      );
    }, root);

    return () => {
      window.clearTimeout(hardStop);
      ctx.revert();
      showLogo();
    };
  }, []);

  if (gone) return null;

  return (
    <div className="vs-preloader" ref={rootRef} aria-hidden="true">
      <div className="vs-preloader__panel">
        <svg
          className="vs-preloader__curve"
          viewBox="0 0 100 40"
          preserveAspectRatio="none"
        >
          <path d="M0 0H100V0Q50 0 0 0Z" />
        </svg>
      </div>

      <div className="vs-preloader__word">
        <span className="vs-preloader__mask">
          <span className="vs-preloader__text">vsync</span>
        </span>
        <span className="vs-preloader__dot" />
      </div>
    </div>
  );
}
