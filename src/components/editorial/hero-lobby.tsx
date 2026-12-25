"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import s from "./hero-lobby.module.css";

/**
 * The hero picture as a layered scene: a lobby plate, its furniture, the Fire Station Divider and
 * near-lens leaves, all on one 5:4 canvas so they stay registered. The scroll moves far layers
 * slower than near ones (CSS scroll-driven, see the module). A fine pointer nudges the layers by
 * depth. Reduced motion, touch and browsers without scroll timelines get the still composite.
 */
const LAYERS = [
  { src: "/hero/lobby/plate.webp", alt: "", cls: s.far, priority: true },
  { src: "/hero/lobby/furniture.webp", alt: "", cls: s.mid, priority: false },
  { src: "/hero/lobby/divider.webp", alt: "Fire Station Divider in a hotel lobby play corner", cls: s.product, priority: true },
  { src: "/hero/lobby/leaves.webp", alt: "", cls: s.near, priority: false },
];

export default function HeroLobby() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const fine = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!el || !fine.matches) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const paint = () => {
      frame = 0;
      el.style.setProperty("--px", x.toFixed(3));
      el.style.setProperty("--py", y.toFixed(3));
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      x = (e.clientX - r.left) / r.width - 0.5;
      y = (e.clientY - r.top) / r.height - 0.5;
      frame ||= requestAnimationFrame(paint);
    };
    const leave = () => {
      x = 0;
      y = 0;
      frame ||= requestAnimationFrame(paint);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} className={s.stage}>
      {LAYERS.map((l) => (
        <div key={l.src} className={`${s.layer} ${l.cls}`}>
          <Image
            src={l.src}
            alt={l.alt}
            fill
            priority={l.priority}
            sizes="(max-width:1024px) 100vw, 58vw"
            className="object-cover"
          />
        </div>
      ))}
    </div>
  );
}
