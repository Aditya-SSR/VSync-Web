'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Reveal from '@/components/Reveal';

gsap.registerPlugin(InertiaPlugin, ScrollTrigger);

const CARDS = [
  {
    number: '01',
    title: 'Auto OTP & calculators',
    accent: '#29725f',
    items: [
      ['Automatic OTP', 'Reads your login code from Gmail'],
      ['Attendance calculator', 'Plan skips, stay above 75%'],
      ['Grade calculator', 'Watch your CGPA move'],
    ],
  },
  {
    number: '02',
    title: 'Mess menu & native build',
    accent: '#4b69f0',
    items: [
      ['Mess menu reader', 'Upload the .xlsx, browse every meal'],
      ['Made in Kotlin', 'Native Android on a Rust scraper'],
    ],
  },
  {
    number: '03',
    title: 'Stay on schedule',
    accent: '#f5693c',
    items: [
      ['Countdowns', 'CATs, quizzes and deadlines'],
      ['Academic calendar', 'Holidays and your classes'],
      ['Outings', 'Apply right from the app'],
    ],
  },
  {
    number: '04',
    title: 'Make it yours',
    accent: '#a0325a',
    items: [
      ['Nine palettes', 'And a choice of app icons'],
      ['Thumb dock', 'Jump to any page one-handed'],
      ['Class widget', 'Your next class at a glance'],
      ['Offline first', 'Works from what it saved'],
    ],
  },
];

/**
 * Throw a card (or label) in the direction the pointer was leaving in, then
 * let InertiaPlugin settle it back to where it started. Same mechanic as the
 * reference site.
 */
function attachInertia(els, { throwX, throwY, spin }) {
  els.forEach((el) => {
    let lastX = 0;
    let lastY = 0;
    let velX = 0;
    let velY = 0;

    const homeX = gsap.getProperty(el, 'x');
    const homeY = gsap.getProperty(el, 'y');
    const homeRotation = gsap.getProperty(el, 'rotation');
    const homeZ = gsap.getProperty(el, 'zIndex') || 0;

    el.addEventListener('mousemove', (e) => {
      velX = e.clientX - lastX;
      velY = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
    });

    el.addEventListener('mouseenter', (e) => {
      gsap.killTweensOf(el);
      gsap.set(el, { zIndex: 20 });
      gsap.to(el, { scale: 1.045, duration: 0.45, ease: 'back.out(2.2)' });
      velX = 0;
      velY = 0;
      lastX = e.clientX;
      lastY = e.clientY;
    });

    el.addEventListener('mouseleave', () => {
      gsap.to(el, {
        scale: 1,
        duration: 0.5,
        ease: 'power3.out',
        inertia: {
          x: { velocity: velX * throwX, end: homeX },
          y: { velocity: velY * throwY, end: homeY },
          rotation: { velocity: velX * spin, end: homeRotation },
        },
        onComplete: () => gsap.set(el, { zIndex: homeZ }),
      });
    });
  });
}

export default function Features() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('.vs-features__card');
      
      if (!reduced) {
        attachInertia(cards, { throwX: 20, throwY: 20, spin: 1.5 });
      }

      // Cards fan out of the blob as the section arrives.
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section.querySelector('.vs-features__stage'),
          start: 'top 82%',
          toggleActions: 'play none none reverse',
        },
      });

      const sticker = section.querySelector('.vs-features__sticker img');
      if (sticker) {
        gsap.set(sticker, { scale: 0, opacity: 0, rotation: -30 });
        gsap.to(sticker, {
          scale: 1,
          opacity: 1,
          rotation: 0,
          duration: 1.7,
          ease: 'elastic.out(1, 0.4)',
          scrollTrigger: { trigger: section, start: 'top 70%' },
        });
      }

      const path = section.querySelector('.vs-features__underline path');
      if (path) {
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(path, {
          strokeDashoffset: 0,
          duration: 1.5,
          ease: 'power2.out',
          scrollTrigger: { trigger: path, start: 'top 92%' },
        });
      }

      if (!reduced) {
        const blob = section.querySelector('.vs-features__blob img');
        gsap.set(cards, { transformOrigin: '50% 100%' });
        tl.from(
          blob,
          { scale: 0.4, opacity: 0, duration: 1.2, ease: 'expo.out' },
          0
        ).from(
          cards,
          {
            y: 130,
            x: (i) => (i - 1.5) * -60,
            rotation: (i) => gsap.getProperty(cards[i], 'rotation') + (i % 2 ? 18 : -18),
            opacity: 0,
            scale: 0.7,
            duration: 1.25,
            stagger: 0.11,
            ease: 'expo.out',
          },
          0.12
        );

        // card copy rises in behind its card
        cards.forEach((card, i) => {
          tl.from(
            card.querySelectorAll('.vs-features__card-num, .vs-features__card-title, .vs-features__card-item'),
            { y: 18, opacity: 0, duration: 0.7, stagger: 0.07, ease: 'power3.out' },
            0.5 + i * 0.11
          );
        });

        // the blob keeps turning slowly while the section is on screen
        gsap.to(blob, {
          rotation: 16,
          yPercent: -7,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        });
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section className="vs-features" ref={sectionRef}>
      <div className="vs-features__heading">
        <Reveal as="h2" mode="chars" className="vs-features__title">
          everything you
        </Reveal>
        <Reveal
          as="p"
          mode="chars"
          delay={0.25}
          className="vs-features__subtitle"
        >
          actually need.
        </Reveal>

        <svg
          className="vs-features__underline"
          viewBox="0 0 634 28"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M2 26C41.0237 23.1556 79.9927 19.9419 118.634 15.5521C169.106 9.98633 227.314 2.42393 275.206 2C280.46 2.57436 264.768 4.99488 262.462 5.55556C257.837 6.43078 252.529 7.47009 247.317 8.59146C239.594 10.3556 212.496 15.8393 226.932 19.8051C239.594 22.6359 263.663 21.9521 280.978 21.3504C314.817 19.9829 349.311 16.7419 383.204 14.7863C465.931 9.5077 549.191 10.547 632 14.1436"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* sits in the section's top-right corner, not against the headline:
          the title is centred and grows with the viewport, so anything hung
          off it eventually lands on the words */}
      <span className="vs-features__sticker">
        <img src="/assets/deco/sticker-phone.svg" alt="" aria-hidden="true" />
      </span>

      <div className="vs-features__stage">
        <div className="vs-features__blob" aria-hidden="true">
          <img src="/assets/deco/blob.svg" alt="" />
        </div>

        <ul className="vs-features__cards">
          {CARDS.map((card, i) => (
            <li
              key={card.number}
              className={`vs-features__card vs-features__card--${i + 1}`}
              style={{ '--card-bg': card.accent }}
            >
              <span className="vs-features__card-num">{card.number}</span>
              <span className="vs-features__card-body">
                <span className="vs-features__card-title">{card.title}</span>
                <ul className="vs-features__card-list">
                  {card.items.map(([name, text]) => (
                    <li className="vs-features__card-item" key={name}>
                      <b>{name}</b>
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <Reveal as="p" mode="scrub" className="vs-features__desc">
        From attendance and grades to academic calendars, outings, digital
        assignment uploads, faculty information and the VTOP web view — VSync
        brings your academic essentials together in one place. No unnecessary
        layers. Just the tools you need, with the freedom to make them your
        own.
      </Reveal>
    </section>
  );
}
