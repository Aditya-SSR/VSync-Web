/* ─────────────────────────────────────────────────────────────────────────
 * VSync text engine: a small, hand-rolled splitter + the "settle" reveal.
 *
 * Why not SplitText? Two reasons. (1) Every word gets its OWN clipping mask,
 * so the text keeps reflowing naturally on resize: there is no line
 * detection to redo, nothing to re-split. (2) The reveal needs per-word and
 * per-line hooks that suit this site's bouncy sticker feel.
 *
 * Structure produced for each word:
 *   <span class="rv-w">            clip mask (inline-block, overflow hidden)
 *     <span class="rv-wi">         the word, the thing that moves
 *       <span class="rv-c">h</span> … (only in chars mode)
 *     </span>
 *   </span>
 * Nested inline elements (<strong>, <em>, spans with classes) are preserved
 * and recursed into; <br>, <svg> and <img> are left alone.
 * ───────────────────────────────────────────────────────────────────────── */

import { gsap } from 'gsap';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const SKIP = new Set(['BR', 'SVG', 'IMG', 'SCRIPT', 'STYLE', 'WBR']);

function wrapWord(text, chars) {
  const mask = document.createElement('span');
  mask.className = 'rv-w';
  const inner = document.createElement('span');
  inner.className = 'rv-wi';

  if (chars) {
    for (const ch of Array.from(text)) {
      const c = document.createElement('span');
      c.className = 'rv-c';
      c.textContent = ch;
      inner.appendChild(c);
    }
  } else {
    inner.textContent = text;
  }

  mask.appendChild(inner);
  return mask;
}

function walk(node, chars, out) {
  Array.from(node.childNodes).forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) {
      const parts = child.textContent.split(/(\s+)/);
      const frag = document.createDocumentFragment();
      parts.forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(' '));
          return;
        }
        const w = wrapWord(part, chars);
        out.push(w);
        frag.appendChild(w);
      });
      child.replaceWith(frag);
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      if (SKIP.has(child.tagName.toUpperCase())) return;
      walk(child, chars, out);
    }
  });
}

/**
 * Split an element's text into masked words (and optionally characters).
 * Returns handles plus a `revert()` that restores the original markup.
 */
export function splitText(el, { chars = false } = {}) {
  const original = el.innerHTML;
  const masks = [];
  walk(el, chars, masks);

  const words = masks.map((m) => m.firstElementChild);
  const glyphs = chars ? words.flatMap((w) => Array.from(w.children)) : [];

  // Which visual line is each word on? Read lazily, at play time, so it is
  // right for whatever width the page has by then.
  const lineIndexes = () => {
    const tops = [];
    return masks.map((m) => {
      const top = Math.round(m.getBoundingClientRect().top / 4) * 4;
      let idx = tops.findIndex((t) => Math.abs(t - top) < 8);
      if (idx === -1) {
        tops.push(top);
        idx = tops.length - 1;
      }
      return idx;
    });
  };

  return {
    el,
    masks,
    words,
    chars: glyphs,
    lineIndexes,
    revert() {
      el.innerHTML = original;
    },
  };
}

/** Park a split in its hidden "before" pose. */
export function primeSplit(split, { chars = true } = {}) {
  const targets = chars && split.chars.length ? split.chars : split.words;
  gsap.set(targets, {
    yPercent: 125,
    rotate: chars ? 9 : 4,
    skewY: chars ? 10 : 4,
    transformOrigin: '0% 100%',
  });
  split.el.classList.add('is-split');
}

/**
 * The "settle" reveal.
 * Characters (or words) rise out of their masks tilted and skewed, overshoot a
 * hair, then settle flat. Stagger is driven per LINE first and per glyph
 * second, so a paragraph reads as lines arriving, not as noise.
 */
export function settleIn(split, { chars = true, delay = 0, speed = 1 } = {}) {
  const useChars = chars && split.chars.length > 0;
  const targets = useChars ? split.chars : split.words;
  const lines = split.lineIndexes();

  // line index for every target
  const lineOf = useChars
    ? split.words.flatMap((w, wi) =>
        Array.from(w.children).map(() => lines[wi])
      )
    : lines;

  const perChar = useChars ? 0.018 : 0.045;
  const perLine = useChars ? 0.11 : 0.09;

  let n = 0;
  let lastLine = -1;
  const offsets = lineOf.map((ln) => {
    if (ln !== lastLine) {
      lastLine = ln;
      n = 0;
    }
    return ln * perLine + n++ * perChar;
  });

  const tl = gsap.timeline({
    delay,
    onComplete: () => {
      // Masks only exist for the reveal. Once everything has landed the clip
      // is released so descenders, hover lifts and stickers can overhang.
      split.el.classList.add('is-done');
    },
  });

  tl.to(
    targets,
    {
      yPercent: 0,
      rotate: 0,
      skewY: 0,
      duration: 1.15 / speed,
      ease: 'expo.out',
      stagger: (i) => offsets[i] / speed,
    },
    0
  );

  // The settle: a quick squash on landing, staggered in the same order.
  tl.fromTo(
    targets,
    { scaleY: 1.12 },
    {
      scaleY: 1,
      duration: 0.5,
      ease: 'back.out(3)',
      stagger: (i) => offsets[i] / speed,
    },
    0.32 / speed
  );

  return tl;
}

/** Instantly show a split (reduced motion, or after a revert-less skip). */
export function showSplit(split) {
  split.el.classList.add('is-split', 'is-done');
  gsap.set(split.chars.length ? split.chars : split.words, { clearProps: 'all' });
}

/**
 * Scroll-scrubbed variant: words start as a ghost of themselves and fill in
 * with ink as the paragraph travels up the screen.
 */
export function scrubWords(split, scrollTrigger = {}) {
  split.el.classList.add('is-split', 'is-done', 'is-scrub');
  gsap.set(split.words, { opacity: 0.14 });
  return gsap.to(split.words, {
    opacity: 1,
    ease: 'none',
    stagger: 0.12,
    scrollTrigger: {
      trigger: split.el,
      start: 'top 82%',
      end: 'bottom 48%',
      scrub: 0.6,
      ...scrollTrigger,
    },
  });
}
