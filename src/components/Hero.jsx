'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE } from '@/lib/site';
import {
  prefersReducedMotion,
  primeSplit,
  settleIn,
  showSplit,
  splitText,
} from '@/lib/text';

gsap.registerPlugin(ScrollTrigger);

const LINES = [
  ['a', 'minimalistic,'],
  ['lightweight,', 'unopinionated,'],
  ['open-source', 'academic'],
  ['companion', 'for', 'VIT-AP', 'students'],
];

export default function Hero() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const q = (sel) => root.querySelector(sel);
    const title = q('.vs-hero__title');
    const panel = q('.vs-hero__panel');
    const content = q('.vs-hero__content');
    const cta = q('.vs-hero__cta');
    const scribble = q('.vs-hero__scribble path');
    const stickers = root.querySelectorAll('.vs-hero__sticker');

    const reduced = prefersReducedMotion();
    const split = splitText(title, { chars: true });

    if (reduced) {
      showSplit(split);
      return () => split.revert();
    }

    const cleanups = [];
    const ctx = gsap.context(() => {
      // ── starting poses ────────────────────────────────────────────────
      primeSplit(split, { chars: true });
      gsap.set(cta, { y: 26, opacity: 0 });
      gsap.set(stickers, { scale: 0, opacity: 0 });
      gsap.set(panel, { scale: 0.965, transformOrigin: '50% 100%' });

      let len = 0;
      if (scribble) {
        len = scribble.getTotalLength();
        gsap.set(scribble, { strokeDasharray: len, strokeDashoffset: len });
      }

      // ── entrance, once the preloader hands over ───────────────────────
      let played = false;
      const play = () => {
        if (played) return;
        played = true;

        const tl = gsap.timeline();
        tl.to(panel, { scale: 1, duration: 1.5, ease: 'expo.out' }, 0);
        tl.add(settleIn(split, { chars: true, speed: 1 }), 0.08);
        if (scribble) {
          tl.to(
            scribble,
            { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut' },
            0.85
          );
        }
        tl.to(
          cta,
          { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out' },
          0.7
        );
        tl.to(
          stickers,
          {
            scale: 1,
            opacity: 1,
            duration: 1.6,
            stagger: 0.15,
            ease: 'elastic.out(1, 0.42)',
          },
          1
        );
        tl.call(startLife, null, 1.6);
      };

      // ── things that keep moving after the entrance ────────────────────
      const startLife = () => {
        // stickers drift forever, out of phase
        stickers.forEach((el, i) => {
          gsap.to(el, {
            y: i % 2 ? 9 : -9,
            rotation: `+=${i % 2 ? -6 : 6}`,
            duration: 2.8 + i * 0.7,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
          });
        });

        enableProximity();
      };

      // Letters near the pointer lift and lean away. Centres are measured
      // once, relative to the title, so the hot path is one rect read.
      let centres = [];
      let qy = [];
      let qr = [];
      const measure = () => {
        const base = title.getBoundingClientRect();
        centres = split.chars.map((c) => {
          const r = c.getBoundingClientRect();
          return {
            x: r.left - base.left + r.width / 2,
            y: r.top - base.top + r.height / 2,
          };
        });
      };

      let proximityOn = false;
      let raf = 0;
      let pointer = null;

      const onMoveTitle = (e) => {
        pointer = e;
        if (!raf) raf = requestAnimationFrame(applyProximity);
      };

      const applyProximity = () => {
        raf = 0;
        if (!pointer) return;
        const base = title.getBoundingClientRect();
        const px = pointer.clientX - base.left;
        const py = pointer.clientY - base.top;

        split.chars.forEach((c, i) => {
          const ctr = centres[i];
          if (!ctr) return;
          const dx = px - ctr.x;
          const dy = py - ctr.y;
          const d = Math.hypot(dx, dy);
          const k = Math.max(0, 1 - d / 150);
          if (!qy[i]) {
            qy[i] = gsap.quickTo(c, 'y', { duration: 0.45, ease: 'power3.out' });
            qr[i] = gsap.quickTo(c, 'rotation', {
              duration: 0.5,
              ease: 'power3.out',
            });
          }
          qy[i](-k * 16);
          qr[i](-Math.sign(dx) * k * 9);
        });
      };

      const resetProximity = () => {
        pointer = null;
        split.chars.forEach((c, i) => {
          if (qy[i]) {
            qy[i](0);
            qr[i](0);
          }
        });
      };

      const enableProximity = () => {
        if (proximityOn || !window.matchMedia('(hover: hover)').matches) return;
        proximityOn = true;
        measure();
        title.addEventListener('mousemove', onMoveTitle);
        title.addEventListener('mouseleave', resetProximity);
        window.addEventListener('resize', measure);
      };

      cleanups.push(() => {
        cancelAnimationFrame(raf);
        title.removeEventListener('mousemove', onMoveTitle);
        title.removeEventListener('mouseleave', resetProximity);
        window.removeEventListener('resize', measure);
      });

      // ── pointer: sticker parallax, magnetic CTA ────────────
      if (window.matchMedia('(hover: hover)').matches) {
        const stickerMove = Array.from(stickers).map((el, i) => ({
          x: gsap.quickTo(el, 'xPercent', { duration: 1.1, ease: 'power3' }),
          y: gsap.quickTo(el, 'yPercent', { duration: 1.1, ease: 'power3' }),
          depth: i === 0 ? 38 : -52,
        }));
        const mx = gsap.quickTo(cta, 'x', { duration: 0.6, ease: 'power3' });
        const my = gsap.quickTo(cta, 'y', { duration: 0.6, ease: 'power3' });

        const onMove = (e) => {
          const r = panel.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          stickerMove.forEach((m) => {
            m.x(nx * m.depth);
            m.y(ny * m.depth);
          });

          const c = cta.getBoundingClientRect();
          const cx = c.left + c.width / 2;
          const cy = c.top + c.height / 2;
          const d = Math.hypot(e.clientX - cx, e.clientY - cy);
          if (d < 190) {
            mx((e.clientX - cx) * 0.22);
            my((e.clientY - cy) * 0.28);
          } else {
            mx(0);
            my(0);
          }
        };
        const onLeave = () => {
          mx(0);
          my(0);
          stickerMove.forEach((m) => {
            m.x(0);
            m.y(0);
          });
        };

        panel.addEventListener('mousemove', onMove);
        panel.addEventListener('mouseleave', onLeave);
        cleanups.push(() => {
          panel.removeEventListener('mousemove', onMove);
          panel.removeEventListener('mouseleave', onLeave);
        });
      }

      // ── scroll: the block drifts up and dims as the panel leaves ──────
      gsap.to(content, {
        yPercent: -9,
        opacity: 0.15,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      if (document.documentElement.dataset.vsReady === '1') {
        requestAnimationFrame(play);
      } else {
        window.addEventListener('vs:ready', play, { once: true });
        cleanups.push(() => window.removeEventListener('vs:ready', play));
      }
    }, root);

    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
      split.revert();
      title.classList.remove('is-split', 'is-done');
    };
  }, []);

  return (
    <section className="vs-hero" ref={rootRef}>
      <div className="vs-hero__panel">
        <div className="vs-hero__fade" aria-hidden="true" />

        <div className="vs-hero__content">
          <h1 className="vs-hero__title" data-reveal="chars">
            {LINES.map((line) => (
              <span className="vs-hero__row" key={line.join('-')}>
                <span className="vs-hero__row-inner">
                  {line.map((word) => {
                    if (word === 'lightweight,') {
                      return (
                        <span className="vs-hero__word" key={word}>
                          <span className="vs-hero__mark">{word}</span>
                          <svg
                            className="vs-hero__scribble"
                            viewBox="0 0 300 84"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="M148 6C86 8 26 22 12 42c-12 17 30 32 116 34 86 2 152-8 162-26 9-16-30-33-108-35"
                              stroke="var(--vs-pink-solid)"
                              strokeWidth="5"
                              strokeLinecap="round"
                            />
                          </svg>
                        </span>
                      );
                    }

                    return (
                      <span className="vs-hero__word" key={word}>
                        {word}
                      </span>
                    );
                  })}
                </span>
              </span>
            ))}
          </h1>

          {/* Doodles hang off the centred block rather than individual words,
              so they stay put at every width. */}
          <img
            className="vs-hero__sticker vs-hero__sticker--smiley"
            src="/assets/deco/smiley-face.svg"
            alt=""
            aria-hidden="true"
          />
          <img
            className="vs-hero__sticker vs-hero__sticker--star"
            src="/assets/deco/pink-star.svg"
            alt=""
            aria-hidden="true"
          />

          <div className="vs-hero__cta">
            <a
              href={SITE.play}
              className="vs-hero__btn"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="vs-hero__btn-glyph" aria-hidden="true">
                <svg viewBox="0 0 466 512" width="20" height="22">
                  <path
                    d="M1.4 41.86C6.98 18.14 30.7 0 57.2 0L329.27 145.1 217 256 1.4 41.86Z"
                    fill="#34A853"
                  />
                  <path
                    d="M0 57.2v397.64c0 5.57 0 9.76 1.4 15.34L217 256 1.4 41.86 0 57.2Z"
                    fill="#4285F4"
                  />
                  <path
                    d="M1.4 470.14 217 256l113.6 110.9-242.7 136.73C68.36 511.98 30.7 511.98 1.4 470.14Z"
                    fill="#EA4335"
                  />
                  <path
                    d="M329.27 145.1 217 256l113.6 110.9L434 288.4c22.9-12.4 22.9-52.4 0-64.8L329.27 145.1Z"
                    fill="#FBBC04"
                  />
                </svg>
              </span>

              <span className="vs-hero__btn-copy">
                <span className="vs-hero__btn-kicker">get it on</span>
                <span className="vs-hero__btn-store">google play</span>
              </span>

              <svg
                className="vs-hero__btn-arrow"
                viewBox="0 0 24 24"
                width="15"
                height="15"
                aria-hidden="true"
              >
                <path
                  d="M5 12h13m0 0-5.2-5.2M18 12l-5.2 5.2"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
