import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';

const LETTERS = ['B', 'A', 'H', 'R', 'A', 'I', 'N'];
const BAHRAIN_WHITE = '#FFFFFF';
const N = LETTERS.length;

// ─── Improvised award words per letter (user will provide final ones later) ─
const AWARDS = [
  'BRILLIANCE',    // B
  'ARTISTRY',      // A
  'HERITAGE',      // H
  'ROYALTY',       // R
  'ACCLAIMED',     // A
  'ICONIC',        // I
  'NOBILITY',      // N
];

// ─── Per-block red shade palette ──────────────────────────────────────────
const BLOCK_STYLES = [
  { bg: 'linear-gradient(148deg, #FF2B3E 0%, #D4112A 38%, #8C0010 100%)', shadow: 'rgba(212,17,42,0.55)',  glow: 'rgba(255,43,62,0.30)'   }, // B — Vivid Scarlet
  { bg: 'linear-gradient(148deg, #C41030 0%, #96001E 38%, #60000F 100%)', shadow: 'rgba(150,0,30,0.55)',   glow: 'rgba(196,16,48,0.28)'   }, // A — Deep Carmine
  { bg: 'linear-gradient(148deg, #E81830 0%, #C41228 38%, #820016 100%)', shadow: 'rgba(196,18,40,0.55)',  glow: 'rgba(232,24,48,0.28)'   }, // H — Ruby Red
  { bg: 'linear-gradient(148deg, #FF3550 0%, #E21030 38%, #A0001A 100%)', shadow: 'rgba(226,16,48,0.65)',  glow: 'rgba(255,53,80,0.35)'   }, // R — Inferno (center flyer)
  { bg: 'linear-gradient(148deg, #DA1535 0%, #B00F2A 38%, #780018 100%)', shadow: 'rgba(176,15,42,0.55)',  glow: 'rgba(218,21,53,0.28)'   }, // A — Crimson
  { bg: 'linear-gradient(148deg, #F42040 0%, #CC0E28 38%, #880016 100%)', shadow: 'rgba(204,14,40,0.55)',  glow: 'rgba(244,32,64,0.30)'   }, // I — Vermilion
  { bg: 'linear-gradient(148deg, #C91030 0%, #A0081E 38%, #6A000C 100%)', shadow: 'rgba(160,8,30,0.55)',   glow: 'rgba(201,16,48,0.26)'   }, // N — Dark Rose-Red
];

// ─── Bahrain Flag Particle Grid ────────────────────────────────────────────
const F_COLS = 34;
const F_ROWS = 25;
const WAVE_PERIOD = 3.5;

function isFlagWhite(col: number, row: number): boolean {
  const colFrac = col / (F_COLS - 1);
  const rowFrac = row / (F_ROWS - 1);
  const WHITE_SOLID = 0.21;
  const WHITE_TIP   = 0.33;
  const TEETH = 5;
  if (colFrac <= WHITE_SOLID) return true;
  if (colFrac >= WHITE_TIP)   return false;
  const sawVal  = (rowFrac * TEETH * 2) % 2;
  const triangle = sawVal <= 1 ? sawVal : 2 - sawVal;
  return colFrac <= WHITE_SOLID + (WHITE_TIP - WHITE_SOLID) * triangle;
}

export function BahrainScene() {
  const containerRef        = useRef<HTMLDivElement>(null);
  const blocksRef           = useRef<HTMLDivElement[]>([]);
  const awardBadgeRefs      = useRef<HTMLDivElement[]>([]);
  const flagParticles       = useRef<HTMLDivElement[]>([]);
  const glowRef             = useRef<HTMLDivElement>(null);

  // Reveal overlay refs
  const revealOverlayRef    = useRef<HTMLDivElement>(null);
  const revealCardRef       = useRef<HTMLDivElement>(null);
  const revealLetterRef     = useRef<HTMLSpanElement>(null);
  const revealAwardBadgeRef = useRef<HTMLDivElement>(null);
  const revealAwardTextRef  = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const blocks   = blocksRef.current;
      const badges   = awardBadgeRefs.current;
      const overlayEl = revealOverlayRef.current!;
      const cardEl    = revealCardRef.current!;
      const letterEl  = revealLetterRef.current!;
      const badgeEl   = revealAwardBadgeRef.current!;
      const awardEl   = revealAwardTextRef.current!;
      const E = 'power4.inOut';

      // ─── Initial states ────────────────────────────────────────
      gsap.set(blocks, { y: 220, opacity: 0, rotationX: -90, rotationZ: 0, rotationY: 0, scale: 0.3, scaleX: 1, scaleY: 1 });
      gsap.set(badges.filter(Boolean), { opacity: 0, y: 6 });
      gsap.set(overlayEl, { opacity: 0 });
      gsap.set(cardEl,    { opacity: 0, scale: 0.15, rotationX: -55 });
      gsap.set(badgeEl,   { opacity: 0, y: 22 });

      // ─── Seamless flag wave ────────────────────────────────────
      const waveObj = { t: 0 };
      gsap.to(waveObj, {
        t: 1, duration: WAVE_PERIOD, ease: 'none', repeat: -1,
        onUpdate() {
          const phase = waveObj.t * Math.PI * 2;
          flagParticles.current.forEach((el, idx) => {
            if (!el) return;
            const col = idx % F_COLS;
            const colFrac = col / (F_COLS - 1);
            const amp = 3 + colFrac * 18;
            el.style.transform = `translateY(${amp * Math.sin(phase - colFrac * Math.PI * 5)}px)`;
          });
        },
      });

      // ─── Ambient glow pulse ────────────────────────────────────
      if (glowRef.current) {
        gsap.to(glowRef.current, { opacity: 0.28, scale: 1.5, duration: 2.5, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      }

      // ══════════════════════════════════════════════════════════
      // ████  Main choreography timeline                        ████
      // ══════════════════════════════════════════════════════════
      const tl = gsap.timeline({ repeat: -1 });
      const SM = 2.5; // slow-motion multiplier for first 3 moves

      // ─────────────────────────────────────────────────────────
      // STOP 1 — Deck Work Entrance  [SLOW MOTION ×2.5]
      // ─────────────────────────────────────────────────────────
      tl.to(blocks, {
        y: 0, opacity: 1, rotationX: 0, scale: 1,
        duration: 1.7 * SM, ease: E,
        stagger: { each: 0.13 * SM, from: 'start' },
      })

      // ══════════════════════════════════════════════════════════
      // ████  NEW: AWARD REVEAL SCENE — 7 individual spotlights ████
      // Each letter enters alone at 60% screen height, its award
      // is revealed, then lands as a persistent badge on the card.
      // ══════════════════════════════════════════════════════════

      // Brief pause after entrance before reveals begin
      .to({}, { duration: 0.5 });

      for (let i = 0; i < N; i++) {
        tl
          // 1. Set overlay content for this letter
          .call(() => {
            letterEl.textContent  = LETTERS[i];
            awardEl.textContent   = AWARDS[i];
            cardEl.style.background  = BLOCK_STYLES[i].bg;
            cardEl.style.boxShadow   = `0 50px 130px ${BLOCK_STYLES[i].shadow}, 0 14px 50px ${BLOCK_STYLES[i].glow}, inset 0 3px 0 rgba(255,255,255,0.35), inset 0 -5px 0 rgba(0,0,0,0.3)`;
          })

          // 2. Dim the background blocks and fade the overlay in
          .to(blocks, { opacity: 0.07, scale: 0.6, duration: 0.4, ease: E })
          .to(overlayEl, { opacity: 1, duration: 0.3, ease: 'power2.out' }, '-=0.35')

          // 3. Big card flips in from below (dramatic entrance)
          .to(cardEl, { opacity: 1, scale: 1, rotationX: 0, duration: 0.65, ease: E })

          // 4. Award badge slides up from below the card
          .to(badgeEl, { opacity: 1, y: 0, duration: 0.5, ease: 'back.out(1.8)' }, '-=0.1')

          // 5. Dramatic hold — audience sees the award
          .to({}, { duration: 1.05 })

          // 6. Award badge on the actual small card fades in simultaneously
          .to(badges[i], { opacity: 1, y: 0, duration: 0.4, ease: E })

          // 7. Overlay card exits — badge "lands" on the real card
          .to(badgeEl, { opacity: 0, y: -10, duration: 0.3, ease: 'power2.in' })
          .to(cardEl,  { opacity: 0, scale: 0.85, rotationX: 30, duration: 0.35, ease: 'power2.in' }, '-=0.2')
          .to(overlayEl, { opacity: 0, duration: 0.25, ease: 'power2.in' }, '-=0.15')

          // 8. Reset overlay elements for next letter
          .set(cardEl,  { scale: 0.15, rotationX: -55, opacity: 0 })
          .set(badgeEl, { y: 22, opacity: 0 })

          // 9. Background blocks restore
          .to(blocks, { opacity: 1, scale: 1, duration: 0.42, ease: E }, '-=0.3');
      }

      // ─────────────────────────────────────────────────────────
      // Brief breath after all reveals before choreo continues
      // ─────────────────────────────────────────────────────────
      tl.to({}, { duration: 0.6 })

      // ─────────────────────────────────────────────────────────
      // STOP 2 — Eggbeater Bob  [SLOW MOTION ×2.5]
      // ─────────────────────────────────────────────────────────
      .to(blocks, {
        y: (i) => i % 2 === 0 ? -22 : 22,
        duration: 0.45 * SM, ease: E,
        stagger: { each: 0.06 * SM, from: 'start' },
      }, `+=${0.05 * SM}`)
      .to(blocks, {
        y: (i) => i % 2 === 0 ? 22 : -22,
        duration: 0.45 * SM, ease: E,
        stagger: { each: 0.06 * SM, from: 'end' },
      })
      .to(blocks, { y: 0, duration: 0.35 * SM, ease: E })

      // ★ GRAND PAUSE 1 — Symmetrical Fan  [SLOW MOTION ×2.5]
      .to(blocks, {
        rotationZ: (i) => (i - 3) * 9,
        y: (i) => Math.abs(i - 3) * 12,
        scale: (i) => 1 + (3 - Math.abs(i - 3)) * 0.04,
        duration: 0.95 * SM, ease: E,
        stagger: { each: 0.07 * SM, from: 'center' },
      }, `+=${0.15 * SM}`)
      .to({}, { duration: 0.95 * SM })

      // STOP 3 — Barracuda Sweep  [SLOW MOTION ×2.5]
      .to(blocks, { rotationZ: 0, y: 0, scale: 1, duration: 0.5 * SM, ease: E })
      .to(blocks, {
        y: -85, scaleY: 1.2, scaleX: 0.85,
        duration: 0.6 * SM, ease: E,
        stagger: { each: 0.09 * SM, from: 'start' },
      })
      .to(blocks, {
        y: 0, scaleY: 1, scaleX: 1,
        duration: 0.6 * SM, ease: E,
        stagger: { each: 0.09 * SM, from: 'end' },
      })

      // STOP 4 — Pirouette Wave
      .to(blocks, {
        rotationY: '+=360', y: -65, scale: 1.12,
        duration: 1.05, ease: E,
        stagger: { each: 0.11, from: 'start' },
      }, '+=0.1')
      .to(blocks, {
        rotationY: '+=360', y: 0, scale: 1,
        duration: 1.0, ease: E,
        stagger: { each: 0.1, from: 'end' },
      })

      // ★ GRAND PAUSE 2 — Diamond Tableau
      .to(blocks, {
        y: (i) => [0, -45, -75, -100, -75, -45, 0][i],
        rotationZ: (i) => [-22, -12, -5, 0, 5, 12, 22][i],
        scale: (i) => [0.88, 1.0, 1.06, 1.18, 1.06, 1.0, 0.88][i],
        duration: 1.05, ease: E,
        stagger: { each: 0.08, from: 'center' },
      }, '+=0.18')
      .to({}, { duration: 1.05 })

      // STOP 5 — Ballet Leg Figure
      .to(blocks, { rotationZ: 0, y: 0, scale: 1, duration: 0.4, ease: E })
      .to(blocks, {
        scaleY: 1.9, scaleX: 0.55, y: -25,
        duration: 0.8, ease: E,
        stagger: { each: 0.07, from: 'center' },
      }, '+=0.12')
      .to(blocks, {
        scaleY: 1, scaleX: 1, y: 0,
        duration: 0.7, ease: E,
        stagger: { each: 0.06, from: 'edges' },
      })

      // STOP 6 — Diagonal Sway
      .to(blocks, {
        rotationZ: (i) => i % 2 === 0 ? -32 : 32,
        y: (i) => i % 2 === 0 ? -28 : 28,
        duration: 0.65, ease: E,
        stagger: { each: 0.06, from: 'start' },
      }, '+=0.12')
      .to(blocks, {
        rotationZ: (i) => i % 2 === 0 ? 32 : -32,
        y: (i) => i % 2 === 0 ? 28 : -28,
        duration: 0.65, ease: E,
        stagger: { each: 0.06, from: 'end' },
      })
      .to(blocks, { rotationZ: 0, y: 0, duration: 0.5, ease: E })

      // ★ GRAND PAUSE 3 — Starburst 3D
      .to(blocks, {
        rotationZ: (i) => [-38, 22, -18, 0, 18, -22, 38][i],
        rotationX: (i) => [12, -18, 22, 0, -22, 18, -12][i],
        y: (i) => [-18, -55, -35, -90, -35, -55, -18][i],
        scale: (i) => [1.0, 1.1, 1.0, 1.25, 1.0, 1.1, 1.0][i],
        duration: 1.1, ease: E,
        stagger: { each: 0.09, from: 'random' },
      }, '+=0.18')
      .to({}, { duration: 1.1 })

      // STOP 7 — Vertical Figure
      .to(blocks, { rotationZ: 0, rotationX: 0, y: 0, scale: 1, duration: 0.5, ease: E })
      .to(blocks, {
        rotationX: 160, y: 20, scaleY: 1.25, scaleX: 0.75,
        duration: 0.9, ease: E,
        stagger: { each: 0.08, from: 'center' },
      })
      .to(blocks, {
        rotationX: 0, y: 0, scaleY: 1, scaleX: 1,
        duration: 0.85, ease: E,
        stagger: { each: 0.07, from: 'edges' },
      })

      // STOP 8 — Back Tuck Somersault
      .to(blocks, {
        rotationY: '-=360', scale: 0.75, y: -40,
        duration: 0.9, ease: E,
        stagger: { each: 0.1, from: 'end' },
      }, '+=0.1')
      .to(blocks, {
        rotationY: '-=360', scale: 1, y: 0,
        duration: 0.9, ease: E,
        stagger: { each: 0.09, from: 'start' },
      })

      // STOP 9 — Zigzag Jump
      .to(blocks, {
        y: (i) => i % 2 === 0 ? -95 : 22,
        scale: (i) => i % 2 === 0 ? 1.12 : 0.88,
        duration: 0.68, ease: E,
        stagger: { each: 0.07, from: 'start' },
      }, '+=0.1')
      .to(blocks, {
        y: (i) => i % 2 === 0 ? 22 : -95,
        scale: (i) => i % 2 === 0 ? 0.88 : 1.12,
        duration: 0.68, ease: E,
        stagger: { each: 0.07, from: 'end' },
      })
      .to(blocks, { y: 0, scale: 1, duration: 0.5, ease: E })

      // ★ GRAND PAUSE 4 — Outward Lean
      .to(blocks, {
        x: (i) => (i - 3) * 18,
        rotationZ: (i) => (i - 3) * -11,
        y: (i) => Math.abs(i - 3) * 18,
        scale: 1.06,
        duration: 1.0, ease: E,
        stagger: { each: 0.08, from: 'center' },
      }, '+=0.18')
      .to({}, { duration: 0.95 })

      // ╔══════════════════════════════════════════════════════════╗
      // ║              ★★★ HUMAN TOWER (Stack Lift) ★★★           ║
      // ╚══════════════════════════════════════════════════════════╝
      .to(blocks, { x: 0, rotationZ: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1, duration: 0.45, ease: E })
      .to(blocks, {
        y: (i) => i === 3 ? -8 : i === 2 || i === 4 ? 18 : i === 1 || i === 5 ? 28 : 35,
        scaleY: (i) => i === 3 ? 1.1 : i === 2 || i === 4 ? 0.9 : 0.8,
        scaleX: (i) => i === 3 ? 0.95 : i === 2 || i === 4 ? 1.05 : 1.12,
        rotationZ: (i) => i === 0 ? 8 : i === 6 ? -8 : i === 1 ? 5 : i === 5 ? -5 : 0,
        duration: 0.75, ease: E,
        stagger: { each: 0.06, from: 'edges' },
      }, '+=0.2')
      .to(blocks[3], { y: -195, scaleY: 1.55, scaleX: 0.7, duration: 0.65, ease: E }, '+=0.05')
      .to({}, { duration: 1.2 })
      .to(blocks[3], { rotationY: '+=360', scale: 1.3, duration: 0.8, ease: E })
      .to({}, { duration: 0.4 })
      .to(blocks[3], { y: 0, scaleY: 1, scaleX: 1, rotationY: 0, scale: 1, duration: 0.9, ease: E })
      .to(blocks, { y: 0, scaleY: 1, scaleX: 1, rotationZ: 0, scale: 1, duration: 0.7, ease: E, stagger: { each: 0.06, from: 'edges' } }, '-=0.4')

      // ★ GRAND PAUSE 5 — Triumphant Fan
      .to(blocks, {
        y: (i) => i === 3 ? -55 : Math.abs(i - 3) * 8,
        scale: (i) => i === 3 ? 1.3 : 1.02,
        rotationZ: (i) => (i - 3) * 7,
        duration: 1.0, ease: E,
        stagger: { each: 0.07, from: 'center' },
      }, '+=0.2')
      .to({}, { duration: 1.1 })

      // STOP 10 — Platform Formation
      .to(blocks, { y: 0, rotationZ: 0, scale: 1, duration: 0.45, ease: E })
      .to(blocks, {
        y: (i) => Math.abs(Math.sin((i / (N - 1)) * Math.PI)) * -50 - 20,
        scaleY: 0.82, scaleX: 1.12,
        duration: 0.8, ease: E,
        stagger: { each: 0.06, from: 'center' },
      }, '+=0.15')
      .to(blocks, { y: 0, scaleY: 1, scaleX: 1, duration: 0.65, ease: E, stagger: { each: 0.07, from: 'edges' } })

      // STOP 11 — Accordion Squeeze
      .to(blocks, { scaleX: 0.58, scaleY: 1.45, duration: 0.55, ease: E, stagger: { each: 0.07, from: 'center' } }, '+=0.15')
      .to(blocks, { scaleX: 1.32, scaleY: 0.68, duration: 0.55, ease: E, stagger: { each: 0.07, from: 'edges' } })
      .to(blocks, { scaleX: 1, scaleY: 1, duration: 0.5, ease: E })

      // STOP 12 — Kaleidoscope
      .to(blocks, {
        rotationX: (i) => i % 2 === 0 ? 360 : -360,
        rotationY: (i) => i % 3 === 0 ? 360 : i % 3 === 1 ? -360 : 180,
        duration: 1.25, ease: E,
        stagger: { each: 0.09, from: 'random' },
      }, '+=0.12')
      .to(blocks, { rotationX: 0, rotationY: 0, duration: 0.6, ease: E })

      // STOP 13 — Scale Burst (Airborne Lift)
      .to(blocks, { scale: 1.55, duration: 0.28, ease: E, stagger: { each: 0.045, from: 'center' } }, '+=0.1')
      .to(blocks, { scale: 0.65, duration: 0.28, ease: E, stagger: { each: 0.045, from: 'edges' } })
      .to(blocks, { scale: 1, duration: 0.5, ease: E })

      // STOP 14 — Rolling Sine Wave
      .to(blocks, {
        y: -65, duration: 0.65, ease: E,
        stagger: { each: 0.1, from: 'start', repeat: 1, yoyo: true },
      }, '+=0.1')

      // ★ GRAND PAUSE 6 — Inward Bow
      .to(blocks, {
        rotationZ: (i) => i < 3 ? 20 + (3 - i) * 5 : i > 3 ? -(20 + (i - 3) * 5) : 0,
        y: (i) => i === 3 ? -50 : Math.abs(i - 3) * 5,
        scale: (i) => i === 3 ? 1.35 : 1.0,
        duration: 1.05, ease: E,
        stagger: { each: 0.07, from: 'edges' },
      }, '+=0.18')
      .to({}, { duration: 1.0 })

      // ★ GRAND PAUSE 7 — Tall & Proud
      .to(blocks, { rotationZ: 0, y: 0, scale: 1, duration: 0.4, ease: E })
      .to(blocks, {
        scaleY: 1.35, scaleX: 0.82, y: -12,
        duration: 0.82, ease: E,
        stagger: { each: 0.07, from: 'center' },
      }, '+=0.15')
      .to({}, { duration: 1.05 })

      // STOP 15 — Ripple Scatter
      .to(blocks, { scaleY: 1, scaleX: 1, y: 0, duration: 0.4, ease: E })
      .to(blocks, {
        y: (i) => [-50, 30, -70, 10, -70, 30, -50][i],
        x: (i) => [-15, 10, -8, 0, 8, -10, 15][i],
        scale: (i) => [1.05, 0.92, 1.08, 1.0, 1.08, 0.92, 1.05][i],
        duration: 0.7, ease: E,
        stagger: { each: 0.07, from: 'random' },
      })
      .to(blocks, { y: 0, x: 0, scale: 1, duration: 0.65, ease: E, stagger: { each: 0.07, from: 'center' } })

      // ★ GRAND PAUSE 8 — Final Tableau
      .to(blocks, {
        y: (i) => [-65, 18, -88, -42, -88, 18, -65][i],
        x: (i) => [-22, -12, -5, 0, 5, 12, 22][i],
        rotationZ: (i) => [-16, 11, -21, 0, 21, -11, 16][i],
        scale: (i) => [1.0, 1.1, 1.16, 1.22, 1.16, 1.1, 1.0][i],
        duration: 1.15, ease: E,
        stagger: { each: 0.09, from: 'random' },
      }, '+=0.18')
      .to({}, { duration: 1.15 })

      // STOP 16 — Final Bow
      .to(blocks, { x: 0, y: 0, rotationZ: 0, scale: 1, duration: 0.45, ease: E })
      .to(blocks, { rotationX: 50, y: 32, scale: 0.82, duration: 0.82, ease: E, stagger: { each: 0.09, from: 'center' } })
      .to(blocks, { rotationX: 0, y: 0, scale: 1, duration: 0.82, ease: E, stagger: { each: 0.07, from: 'edges' } })

      // STOP 17 — Double Pirouette Finale
      .to(blocks, {
        rotationY: '+=720', y: -80, scale: 1.18,
        duration: 1.2, ease: E,
        stagger: { each: 0.08, from: 'center' },
      }, '+=0.1')
      .to(blocks, { y: 0, scale: 1, duration: 0.6, ease: E })

      // ★ GRAND PAUSE 9 — Final Stand
      .to(blocks, { y: 0, scale: 1.06, rotationZ: 0, duration: 0.7, ease: E, stagger: { each: 0.06, from: 'start' } }, '+=0.15')
      .to({}, { duration: 1.0 })
      .to(blocks, { scale: 1, duration: 0.5, ease: E })

      // GRAND EXIT
      .to(blocks, {
        y: (i) => i % 2 === 0 ? -window.innerHeight * 1.2 : window.innerHeight * 1.2,
        x: (i) => (i - 3) * 120,
        opacity: 0, scale: 0.2,
        rotationZ: (i) => (i - 3) * 35,
        rotationY: (i) => i % 2 === 0 ? 360 : -360,
        duration: 1.45, ease: E,
        stagger: { each: 0.09, from: 'random' },
      }, '+=0.35')

      // ─── Reset everything for next loop ───────────────────────
      .set(blocks, { y: 220, x: 0, opacity: 0, rotationX: -90, rotationY: 0, rotationZ: 0, scale: 0.3, scaleX: 1, scaleY: 1 })
      .set(badges.filter(Boolean), { opacity: 0, y: 6 })
      .to({}, { duration: 0.4 });

    }, containerRef);

    return () => ctx.revert();
  }, []);

  // Pre-compute flag particle data
  const flagGrid = Array.from({ length: F_COLS * F_ROWS }, (_, idx) => {
    const col = idx % F_COLS;
    const row = Math.floor(idx / F_COLS);
    const white = isFlagWhite(col, row);
    return { idx, white, left: `${(col / (F_COLS - 1)) * 100}%`, top: `${(row / (F_ROWS - 1)) * 100}%`, size: white ? 7 : 5 };
  });

  return (
    <motion.div
      ref={containerRef}
      className="absolute inset-0 flex items-center justify-center overflow-hidden"
      style={{ backgroundColor: '#060606' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      {/* ─── Bahrain Flag Particle Grid ─── */}
      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        {flagGrid.map(({ idx, white, left, top, size }) => (
          <div
            key={`f${idx}`}
            ref={el => { if (el) flagParticles.current[idx] = el; }}
            className="absolute rounded-full"
            style={{
              left, top,
              width: size, height: size,
              marginLeft: -(size / 2), marginTop: -(size / 2),
              backgroundColor: white ? BAHRAIN_WHITE : '#CE1126',
              boxShadow: white
                ? `0 0 ${size * 3}px rgba(255,255,255,0.75), 0 0 ${size * 6}px rgba(255,255,255,0.25)`
                : `0 0 ${size * 2.5}px rgba(206,17,38,0.65), 0 0 ${size * 5}px rgba(206,17,38,0.2)`,
              opacity: white ? 0.55 : 0.42,
              willChange: 'transform',
            }}
          />
        ))}
      </div>

      {/* ─── Ambient glow ─── */}
      <div ref={glowRef} className="absolute inset-0 pointer-events-none opacity-10"
        style={{ zIndex: 1, background: 'radial-gradient(ellipse 70% 50% at 50% 55%, rgba(206,17,38,0.3) 0%, transparent 70%)' }} />

      {/* ══════════════════════════════════════════════════════════
          AWARD REVEAL OVERLAY
          Full-screen dark overlay that spotlights each letter.
          Contains a big version of the card + award badge below.
          zIndex 50 puts it above the blocks (zIndex 10).
          ══════════════════════════════════════════════════════════ */}
      <div
        ref={revealOverlayRef}
        className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
        style={{
          zIndex: 50,
          background: 'radial-gradient(ellipse 80% 70% at 50% 50%, rgba(12,0,2,0.97) 0%, rgba(4,0,0,1) 100%)',
        }}
      >
        {/* Big spotlight card — approximately 60% of viewport height */}
        <div
          ref={revealCardRef}
          className="flex items-center justify-center font-black select-none"
          style={{
            width:  'min(38vh, 38vw)',
            height: 'min(60vh, 60vw)',
            borderRadius: 'min(3vh, 3vw)',
            border: '2px solid rgba(255,255,255,0.18)',
            transformStyle: 'preserve-3d',
            boxShadow: '0 50px 120px rgba(206,17,38,0.5)',
          }}
        >
          <span
            ref={revealLetterRef}
            style={{
              fontSize:   'min(32vh, 32vw)',
              color:       BAHRAIN_WHITE,
              letterSpacing: '-0.03em',
              textShadow: '0 4px 20px rgba(0,0,0,0.5)',
              lineHeight:  1,
            }}
          />
        </div>

        {/* Award badge — slides up beneath the card */}
        <div
          ref={revealAwardBadgeRef}
          className="flex flex-col items-center"
          style={{ marginTop: 'min(2.8vh, 2.8vw)', gap: 'min(0.8vh, 0.8vw)' }}
        >
          {/* Gold stars */}
          <div style={{
            color: '#FFD060',
            fontSize: 'min(2.8vh, 2.8vw)',
            letterSpacing: '0.55em',
            textShadow: '0 0 12px rgba(255,200,0,0.7)',
          }}>
            ★ ★ ★
          </div>
          {/* Award title */}
          <span
            ref={revealAwardTextRef}
            style={{
              color:          BAHRAIN_WHITE,
              fontSize:       'min(3.8vh, 3.8vw)',
              fontWeight:     900,
              letterSpacing:  '0.3em',
              textTransform:  'uppercase',
              textShadow:     '0 2px 16px rgba(255,255,255,0.4)',
              fontFamily:     'inherit',
            }}
          />
        </div>
      </div>

      {/* ─── The 7 Ballerina Blocks ─── */}
      <div
        className="relative flex"
        style={{ gap: 'clamp(10px, 1.5vw, 28px)', perspective: 1400, zIndex: 10 }}
      >
        {LETTERS.map((letter, i) => (
          <div
            key={`${letter}-${i}`}
            ref={el => { if (el) blocksRef.current[i] = el; }}
            className="flex flex-col items-center justify-center font-black select-none relative"
            style={{
              width:     'clamp(50px, 7vw, 108px)',
              height:    'clamp(74px, 10.5vw, 158px)',
              fontSize:  'clamp(28px, 4vw, 70px)',
              borderRadius: 'clamp(10px, 1.4vw, 18px)',
              background:  BLOCK_STYLES[i].bg,
              color:       BAHRAIN_WHITE,
              boxShadow: `
                0 28px 55px ${BLOCK_STYLES[i].shadow},
                0 6px 18px ${BLOCK_STYLES[i].glow},
                inset 0 2px 0 rgba(255,255,255,0.38),
                inset 0 -3px 0 rgba(0,0,0,0.25)
              `,
              border:         '1.5px solid rgba(255,255,255,0.14)',
              transformStyle: 'preserve-3d',
              letterSpacing:  '-0.02em',
              textShadow:     '0 2px 8px rgba(0,0,0,0.4)',
              gap:            '2px',
            }}
          >
            {/* Main letter */}
            <span style={{ lineHeight: 1 }}>{letter}</span>

            {/* Award badge — revealed after spotlight, stays for rest of animation */}
            <div
              ref={el => { if (el) awardBadgeRefs.current[i] = el; }}
              className="flex flex-col items-center"
              style={{
                fontSize:      'clamp(4px, 0.55vw, 8px)',
                lineHeight:    1.25,
                color:         'rgba(255,255,255,0.92)',
                textAlign:     'center',
                letterSpacing: '0.07em',
                textTransform: 'uppercase',
                pointerEvents: 'none',
              }}
            >
              <span style={{ color: '#FFD060', fontSize: '0.9em' }}>★</span>
              <span>{AWARDS[i]}</span>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
