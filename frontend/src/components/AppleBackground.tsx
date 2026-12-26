import { useEffect, useRef } from 'react';
import styles from './AppleBackground.module.css';

/**
 * Awwwards-Grade Cinematic Audio Studio Background.
 * Combines deep obsidian chassis, tactile film-grain texture,
 * interactive spring-damped pointer glow, and precision architectural corner crosshairs.
 */
export function AppleBackground() {
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let animationFrameId = 0;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 3;
    let currentX = targetX;
    let currentY = targetY;

    function updateSpotlight() {
      animationFrameId = 0;
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      currentX += dx * 0.14;
      currentY += dy * 0.14;

      if (spotlightRef.current) {
        spotlightRef.current.style.setProperty('--spotlight-x', `${currentX.toFixed(1)}px`);
        spotlightRef.current.style.setProperty('--spotlight-y', `${currentY.toFixed(1)}px`);
      }

      if (!document.hidden && (Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35)) {
        animationFrameId = requestAnimationFrame(updateSpotlight);
      } else {
        currentX = targetX;
        currentY = targetY;
      }
    }

    function handlePointerMove(e: PointerEvent) {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!animationFrameId && !document.hidden) {
        animationFrameId = requestAnimationFrame(updateSpotlight);
      }
    }

    if (spotlightRef.current) {
      spotlightRef.current.style.setProperty('--spotlight-x', `${currentX.toFixed(1)}px`);
      spotlightRef.current.style.setProperty('--spotlight-y', `${currentY.toFixed(1)}px`);
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className={styles.backgroundContainer} aria-hidden="true">
      {/* ── Deep Obsidian Studio Ground ───────────────────────────── */}
      <div className={styles.deepField} />

      {/* ── Interactive Ambient Glow ──────────────────────────────── */}
      <div ref={spotlightRef} className={styles.spotlight} />

      {/* ── Technical Micro Dot-Grid ──────────────────────────────── */}
      <div className={styles.dotGrid} />

      {/* ── Tactile Micro-Film Grain Texture ──────────────────────── */}
      <div className={styles.grainOverlay} />

      {/* ── Architectural Studio Corner Crosshairs ────────────────── */}
      <div className={styles.cornerCrosshairTL}>+</div>
      <div className={styles.cornerCrosshairTR}>+</div>
      <div className={styles.cornerCrosshairBL}>+</div>
      <div className={styles.cornerCrosshairBR}>+</div>

      {/* ── Subtle Studio Chassis Vignette ────────────────────────── */}
      <div className={styles.vignette} />
    </div>
  );
}
