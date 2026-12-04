"use client";

import { useEffect, useRef } from "react";

/**
 * Autoplaying looped video of the logo, except it never plays if the
 * visitor has asked their system for reduced motion (WCAG 2.2.2 — this
 * loops indefinitely, well past the 5s threshold where that matters):
 * they get the static poster frame instead.
 */
export function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) {
      videoRef.current?.pause();
    }
  }, []);

  return (
    <video
      ref={videoRef}
      src="/griffon-hero-v4.mp4"
      poster="/griffon-hero-poster.jpg"
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden
      className="griffon-logo-intro mx-auto aspect-video w-full max-w-2xl rounded-xl border border-gold/40 object-cover shadow-2xl"
    />
  );
}
