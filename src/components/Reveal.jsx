'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  prefersReducedMotion,
  primeSplit,
  scrubWords,
  settleIn,
  splitText,
} from '@/lib/text';

gsap.registerPlugin(ScrollTrigger);

/**
 * <Reveal as="h2" mode="chars" when="scroll">text</Reveal>
 *
 *   mode  'chars'  per-glyph settle: for display headlines
 *         'words'  per-word settle: for sentences and body copy
 *         'scrub'  words fill from ghost to ink as you scroll past
 *   when  'scroll' play as it enters the viewport (default)
 *         'ready'  play once the preloader has lifted (first-fold copy)
 *         'now'    play immediately
 *
 * Markup is rendered plain on the server, so it is fully readable without
 * JS; the CSS in globals.css only hides it once JS is on and has a timed
 * fallback that shows it regardless.
 */
export default function Reveal({
  as: Tag = 'span',
  mode = 'words',
  when = 'scroll',
  delay = 0,
  speed = 1,
  start = 'top 90%',
  className,
  children,
  ...rest
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (prefersReducedMotion()) {
      el.classList.add('is-split', 'is-done');
      return;
    }

    const chars = mode === 'chars';
    const split = splitText(el, { chars });
    let tl = null;
    let st = null;
    let scrubTween = null;
    let waiting = false;

    const play = () => {
      waiting = false;
      tl = settleIn(split, { chars, delay, speed });
    };

    if (mode === 'scrub') {
      scrubTween = scrubWords(split, { start });
    } else {
      primeSplit(split, { chars });

      if (when === 'now') {
        play();
      } else if (when === 'ready') {
        const ready = document.documentElement.dataset.vsReady === '1';
        const hasLoader = !!document.querySelector('.vs-preloader');
        if (ready || !hasLoader) {
          play();
        } else {
          waiting = true;
          window.addEventListener('vs:ready', play, { once: true });
        }
      } else {
        st = ScrollTrigger.create({
          trigger: el,
          start,
          once: true,
          onEnter: play,
        });
      }
    }

    return () => {
      if (waiting) window.removeEventListener('vs:ready', play);
      st?.kill();
      tl?.kill();
      scrubTween?.scrollTrigger?.kill();
      scrubTween?.kill();
      split.revert();
      el.classList.remove('is-split', 'is-done', 'is-scrub');
    };
  }, [mode, when, delay, speed, start]);

  return (
    <Tag ref={ref} className={className} data-reveal={mode} {...rest}>
      {children}
    </Tag>
  );
}
