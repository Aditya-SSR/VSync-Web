'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Reveal from '@/components/Reveal';
import { SITE } from '@/lib/site';
import { prefersReducedMotion } from '@/lib/text';

gsap.registerPlugin(ScrollTrigger);

const CODE = [4, 8, 2, 9, 1, 3];

const STEPS = [
  {
    n: '01',
    title: 'vtop emails you a code',
    text: `Same as always. It lands in your Gmail, sent from ${SITE.otpSender}.`,
  },
  {
    n: '02',
    title: 'vsync reads it, read-only',
    text: 'It opens your inbox without changing anything, looks only at that sender, and checks every few seconds.',
  },
  {
    n: '03',
    title: 'it types the code for you',
    text: 'The six digits go straight into VTOP and you are signed in. If anything fails, you can still type it.',
  },
];

const LOG = [
  'EXAMINE INBOX',
  `UID SEARCH FROM ${SITE.otpSender}`,
  'UID FETCH BODY.PEEK',
];

export default function OtpFlow() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = prefersReducedMotion();
    const q = (s) => root.querySelector(s);
    const qa = (s) => Array.from(root.querySelectorAll(s));

    const steps = qa('.vs-otp__step');
    const reels = qa('.vs-otp__reel');
    const cells = qa('.vs-otp__cell');
    const logLines = qa('.vs-otp__log-line');
    const mail = q('.vs-otp__mail');
    const log = q('.vs-otp__log');
    const login = q('.vs-otp__login');
    const fill = q('.vs-otp__line-fill');
    const pill = q('.vs-otp__pill');
    const tick = q('.vs-otp__tick path');
    const code = q('.vs-otp__mail-code');
    const clock = q('.vs-otp__clock');

    const finalState = () => {
      gsap.set(steps, { opacity: 1, x: 0 });
      gsap.set(fill, { scaleY: 1 });
      gsap.set(reels, {
        yPercent: (i) => -(10 + CODE[i]) * 5,
      });
      gsap.set(cells, { backgroundColor: '#29725f', color: '#fff' });
      gsap.set(pill, { opacity: 1, scale: 1 });
      if (tick) gsap.set(tick, { strokeDashoffset: 0 });
    };

    if (reduced) {
      finalState();
      return;
    }

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // The whole walkthrough is one timeline. On desktop it is scrubbed by
      // a pinned scroll; on small screens it simply plays when it arrives.
      const build = () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        const tickLen = tick ? tick.getTotalLength() : 0;

        // start poses
        gsap.set(steps, { opacity: 0.28, x: -14 });
        gsap.set(fill, { scaleY: 0, transformOrigin: '50% 0%' });
        gsap.set(mail, { xPercent: 70, rotate: 9, opacity: 0 });
        gsap.set(log, { opacity: 0, y: 30 });
        gsap.set(logLines, { opacity: 0, x: -10 });
        gsap.set(login, { y: 50, opacity: 0.4, rotate: 3 });
        gsap.set(reels, { yPercent: 0 });
        gsap.set(cells, { backgroundColor: '#ffffff', color: '#1a1a1a' });
        gsap.set(pill, { opacity: 0, scale: 0.6 });
        if (tick) gsap.set(tick, { strokeDasharray: tickLen, strokeDashoffset: tickLen });
        gsap.set(code, { backgroundColor: 'rgba(240,190,250,0)' });

        // 01 — the email arrives
        tl.addLabel('mail')
          .to(steps[0], { opacity: 1, x: 0, duration: 0.5 }, 'mail')
          .to(fill, { scaleY: 0.34, duration: 0.8, ease: 'none' }, 'mail')
          .to(
            mail,
            { xPercent: 0, rotate: -3, opacity: 1, duration: 0.9, ease: 'expo.out' },
            'mail'
          )
          .to(login, { y: 0, opacity: 1, rotate: 2, duration: 0.9 }, 'mail+=0.15');

        // 02 — it reads the mailbox
        tl.addLabel('read', '>+0.35')
          .to(steps[1], { opacity: 1, x: 0, duration: 0.5 }, 'read')
          .to(fill, { scaleY: 0.68, duration: 0.8, ease: 'none' }, 'read')
          .to(log, { opacity: 1, y: 0, duration: 0.6 }, 'read')
          .to(
            logLines,
            { opacity: 1, x: 0, duration: 0.4, stagger: 0.32 },
            'read+=0.25'
          )
          .to(
            code,
            { backgroundColor: 'rgba(240,190,250,1)', duration: 0.5, ease: 'none' },
            'read+=1.05'
          )
          .to(clock, { opacity: 1, duration: 0.3 }, 'read+=1.05');

        // 03 — it enters the code: six reels spin and lock in turn
        tl.addLabel('type', '>+0.3')
          .to(steps[2], { opacity: 1, x: 0, duration: 0.5 }, 'type')
          .to(fill, { scaleY: 1, duration: 0.9, ease: 'none' }, 'type')
          .to(
            reels,
            {
              yPercent: (i) => -(10 + CODE[i]) * 5,
              duration: 1.15,
              ease: 'expo.out',
              stagger: 0.12,
            },
            'type'
          )
          .to(
            cells,
            {
              backgroundColor: '#29725f',
              color: '#ffffff',
              duration: 0.4,
              stagger: 0.06,
              ease: 'none',
            },
            'type+=1.1'
          )
          .to(
            pill,
            { opacity: 1, scale: 1, duration: 0.8, ease: 'elastic.out(1, 0.45)' },
            'type+=1.55'
          );
        if (tick) {
          tl.to(tick, { strokeDashoffset: 0, duration: 0.5, ease: 'power2.out' }, 'type+=1.7');
        }
        tl.to({}, { duration: 0.5 }); // a beat of rest at the end
        return tl;
      };

      mm.add('(min-width: 861px)', () => {
        const tl = build();
        ScrollTrigger.create({
          animation: tl,
          trigger: root,
          start: 'top top+=12',
          end: '+=1900',
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
        });
      });

      mm.add('(max-width: 860px)', () => {
        const tl = build();
        tl.pause();
        ScrollTrigger.create({
          trigger: root.querySelector('.vs-otp__stage'),
          start: 'top 78%',
          once: true,
          onEnter: () => tl.timeScale(1.15).play(),
        });
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section className="vs-otp" ref={rootRef} aria-labelledby="vs-otp-title">
      <div className="vs-otp__panel">
        <div className="vs-otp__copy">
          <p className="vs-otp__eyebrow">automatic otp</p>

          <Reveal
            as="h2"
            mode="chars"
            className="vs-otp__title"
            id="vs-otp-title"
          >
            the otp,
            <br />
            handled.
          </Reveal>

          <div className="vs-otp__steps-wrap">
            <span className="vs-otp__line" aria-hidden="true">
              <span className="vs-otp__line-fill" />
            </span>
            <ol className="vs-otp__steps">
              {STEPS.map((step) => (
                <li className="vs-otp__step" key={step.n}>
                  <span className="vs-otp__step-n">{step.n}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <p className="vs-otp__note">
            optional · off until you set it up · your phone only
          </p>
        </div>

        <div className="vs-otp__stage" aria-hidden="true">
          <div className="vs-otp__mail">
            <p className="vs-otp__mail-from">
              <span>from</span> {SITE.otpSender}
            </p>
            <p className="vs-otp__mail-subj">your vtop login code</p>
            <p className="vs-otp__mail-body">
              Your one-time password is{' '}
              <mark className="vs-otp__mail-code">482913</mark>. It expires in
              a few minutes.
            </p>
          </div>

          <div className="vs-otp__log">
            {LOG.map((line) => (
              <p className="vs-otp__log-line" key={line}>
                <i>›</i> {line}
              </p>
            ))}
            <p className="vs-otp__clock">polls every 3 s · gives up after 45 s</p>
          </div>

          <div className="vs-otp__login">
            <p className="vs-otp__login-label">enter otp</p>
            <div className="vs-otp__cells" aria-label="example code 482913">
              {CODE.map((_, i) => (
                <span className="vs-otp__cell" key={i}>
                  <span className="vs-otp__reel">
                    {Array.from({ length: 20 }, (_, d) => (
                      <span key={d}>{d % 10}</span>
                    ))}
                  </span>
                </span>
              ))}
            </div>
            <span className="vs-otp__pill">
              <svg
                className="vs-otp__tick"
                viewBox="0 0 24 24"
                width="14"
                height="14"
              >
                <path
                  d="M5 12.5l4.2 4.2L19 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              signed in
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
