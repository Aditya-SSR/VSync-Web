'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Reveal from '@/components/Reveal';
import { SITE } from '@/lib/site';

const FAQS = [
  {
    number: '01',
    q: 'Is VSync an official VIT-AP app?',
    a: 'No. VSync is an independent, student-built project. It is not affiliated with, endorsed by, or operated by VIT-AP University.',
  },
  {
    number: '02',
    q: 'How does automatic OTP work?',
    a: `You create a Google app password and paste it into VSync once. When VTOP asks for a code, VSync connects to your Gmail over IMAP, read-only, looks only at mail from ${SITE.otpSender}, picks the newest six-digit code and enters it for you.

It is optional, and your Gmail details stay encrypted on your phone.`,
  },
  {
    number: '03',
    q: 'Is VSync a fork?',
    a: 'It started as one. We first worked on a fork of the VIT-AP Student App, then remade VSync in native Kotlin. That cut the app size by roughly 6 times and boosted performance, and we optimised the Rust scraper along the way.',
  },
  {
    number: '04',
    q: 'Why VSync, when other apps already exist?',
    a: 'Because it gives you what you actually use: a mess menu reader, a skip planner, GPA calculation and automatic OTP fetching. No bloat. It started as a personal project.',
  },
  {
    number: '05',
    q: 'Is VSync open source?',
    a: 'Yes. VSync is completely open source, and contributions are welcome.',
    cta: { text: 'view the source', href: SITE.repo },
  },
];

export default function FAQ() {
  const rootRef = useRef(null);
  // -1 = everything collapsed. Nothing is open on first paint.
  const [openIndex, setOpenIndex] = useState(-1);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const root = rootRef.current;
    if (!root) return;

    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (reduced) return;

      gsap.from('.vs-faq__item', {
        y: 26,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: root,
          start: 'top 78%',
          toggleActions: 'play none none reverse',
        },
      });

      const sticker = root.querySelector('.vs-faq__sticker img');
      if (sticker) {
        gsap.set(sticker, { scale: 0, rotation: -40 });
        gsap.to(sticker, {
          scale: 1,
          rotation: 0,
          duration: 1.6,
          ease: 'elastic.out(1, 0.45)',
          scrollTrigger: { trigger: root, start: 'top 78%' },
        });
      }
    }, root);

    return () => ctx.revert();
  }, []);

  /* ── Accordion ──────────────────────────────────────────────────────────
   * One open at a time. Height is tweened on a clipping wrapper and released
   * back to `auto` on open so long answers reflow when the window resizes;
   * the copy inside lifts and fades on its own, slightly behind the height.
   * React never writes style.height here — it and GSAP would fight.
   */
  const toggle = (index) => {
    const next = openIndex === index ? -1 : index;
    setOpenIndex(next);

    const panels = rootRef.current.querySelectorAll('.vs-faq__body');

    panels.forEach((panel, i) => {
      const inner = panel.firstElementChild;
      const opening = i === next;

      gsap.killTweensOf(panel);
      gsap.killTweensOf(inner.children);

      if (opening) {
        gsap.set(panel, { height: 0, visibility: 'visible' });
        gsap.to(panel, {
          height: inner.offsetHeight,
          duration: 0.55,
          ease: 'power3.inOut',
          onComplete: () => gsap.set(panel, { height: 'auto' }),
        });
        gsap.fromTo(
          inner.children,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            stagger: 0.06,
            ease: 'power3.out',
            delay: 0.12,
          }
        );
      } else {
        gsap.to(inner.children, {
          y: -10,
          opacity: 0,
          duration: 0.22,
          stagger: 0.03,
          ease: 'power2.in',
        });
        gsap.to(panel, {
          height: 0,
          duration: 0.42,
          ease: 'power3.inOut',
          onComplete: () => gsap.set(panel, { visibility: 'hidden' }),
        });
      }
    });
  };

  return (
    <section className="vs-faq" ref={rootRef}>
      <div className="vs-faq__panel">
        <header className="vs-faq__head">
          <p className="vs-faq__eyebrow">faq</p>
          <Reveal as="h2" mode="chars" className="vs-faq__title">
            questions,
            <br />
            answered.
            <span className="vs-faq__sticker">
              <img src="/assets/deco/pink-star.svg" alt="" aria-hidden="true" />
            </span>
          </Reveal>
        </header>

        <ul className="vs-faq__list">
          {FAQS.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <li
                key={faq.number}
                className={'vs-faq__item' + (isOpen ? ' is-open' : '')}
              >
                <h3 className="vs-faq__heading">
                  <button
                    type="button"
                    id={`faq-q-${faq.number}`}
                    className="vs-faq__trigger"
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${faq.number}`}
                    onClick={() => toggle(i)}
                  >
                    <span className="vs-faq__num">{faq.number}</span>
                    <span className="vs-faq__q">{faq.q}</span>
                    <span className="vs-faq__sign" aria-hidden="true">
                      <i className="vs-faq__sign-bar vs-faq__sign-bar--h" />
                      <i className="vs-faq__sign-bar vs-faq__sign-bar--v" />
                    </span>
                  </button>
                </h3>

                <div
                  id={`faq-a-${faq.number}`}
                  role="region"
                  aria-labelledby={`faq-q-${faq.number}`}
                  className="vs-faq__body"
                >
                  <div className="vs-faq__answer">
                    {faq.a.split('\n\n').map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}

                    {faq.cta && (
                      <a
                        href={faq.cta.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="vs-faq__cta"
                      >
                        <span>{faq.cta.text}</span>
                        <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true">
                          <path
                            d="M7 17L17 7M17 7H7M17 7V17"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            fill="none"
                          />
                        </svg>
                      </a>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
