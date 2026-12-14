"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type GalleryItem = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  price: number;
  originalPrice?: number | null;
  category: string;
  brand: string;
  productSlug: string;
};

export function PerspectiveGallery({
  title = "Featured Electronics",
  description = "Move the pointer across the strip, or use the arrow keys.",
  items = [],
  onSelect,
  className,
}: {
  title?: string;
  description?: string;
  items?: GalleryItem[];
  onSelect?: (item: GalleryItem) => void;
  className?: string;
}) {
  const [active, setActive] = useState(() => Math.floor(items.length / 2));
  const stage = useRef<HTMLDivElement>(null);
  const pos = useRef(active);
  const target = useRef(active);
  const cards = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const mid = Math.floor(items.length / 2);
    setActive(mid);
    pos.current = mid;
    target.current = mid;
  }, [items.length]);

  useEffect(() => {
    target.current = active;
  }, [active]);

  useEffect(() => {
    if (items.length === 0) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const loop = () => {
      pos.current += (target.current - pos.current) * (reduce ? 1 : 0.1);
      const w = Math.min(280, (stage.current?.clientWidth ?? 800) * 0.46);
      cards.current.forEach((el, i) => {
        if (!el) return;
        const d = i - pos.current;
        const a = Math.min(Math.abs(d), 3);
        el.style.transform = `translate3d(${d * w * 0.96}px,0,${-a * 70}px) rotateY(${Math.max(-1, Math.min(1, -d)) * Math.min(a, 1.2) * 20}deg) scale(${1 - a * 0.04})`;
        el.style.opacity = String(Math.max(0.55, 1 - a * 0.18));
        el.style.zIndex = String(100 - Math.round(a * 10));
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [items.length]);

  const clamp = (n: number) => Math.max(0, Math.min(items.length - 1, n));

  if (items.length === 0) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label={title}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") setActive((a) => clamp(a + 1));
        if (e.key === "ArrowLeft") setActive((a) => clamp(a - 1));
      }}
      className={cn(
        "relative flex min-h-[520px] w-full flex-col items-center justify-center overflow-hidden bg-background px-4 py-12 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-6",
        className
      )}
    >
      <h2 className="max-w-2xl text-balance text-center text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">
        {title}
      </h2>
      <p className="mt-2 text-center text-sm text-muted-foreground">{description}</p>

      <div
        ref={stage}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse" || items.length <= 1) return;
          const r = e.currentTarget.getBoundingClientRect();
          setActive(clamp(Math.round(((e.clientX - r.left) / r.width) * (items.length - 1))));
        }}
        className="relative mt-10 h-80 w-full max-w-5xl [perspective:1400px] [transform-style:preserve-3d]"
      >
        {items.map((it, i) => (
          <div
            key={it.id}
            ref={(el) => {
              cards.current[i] = el;
            }}
            className="absolute left-1/2 top-0 h-full w-[min(15.5rem,56vw)] -ml-[min(7.75rem,28vw)] will-change-transform"
          >
            <button
              type="button"
              aria-label={`${it.title}, ${it.brand} - ₹${it.price.toLocaleString("en-IN")}`}
              aria-current={i === active}
              onClick={() => {
                if (i === active && onSelect) {
                  onSelect(it);
                } else {
                  setActive(i);
                }
              }}
              className="group relative block size-full overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xl shadow-slate-900/10 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <img
                src={it.image}
                alt={it.title}
                loading="lazy"
                className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute left-3 top-3 rounded-full bg-slate-900/80 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
                {it.brand}
              </span>
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent p-4 pt-12 text-white">
                <span className="block truncate text-base font-semibold tracking-tight">{it.title}</span>
                <span className="block truncate text-xs text-slate-200">{it.subtitle}</span>
                <span className="mt-1.5 flex items-baseline gap-2">
                  <span className="text-sm font-bold text-white">
                    ₹{Number(it.price).toLocaleString("en-IN")}
                  </span>
                  {it.originalPrice && it.originalPrice > it.price ? (
                    <span className="text-xs text-slate-300 line-through">
                      ₹{Number(it.originalPrice).toLocaleString("en-IN")}
                    </span>
                  ) : null}
                </span>
              </span>
            </button>
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-center gap-4">
        <button
          type="button"
          aria-label="Previous"
          onClick={() => setActive((a) => clamp(a - 1))}
          disabled={active === 0}
          className="grid size-10 place-items-center rounded-full border border-slate-300 bg-white text-slate-700 outline-none transition-[background-color,transform,opacity] hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-ring active:scale-90 disabled:opacity-30"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m15 6-6 6 6 6" />
          </svg>
        </button>
        <p className="w-16 text-center text-sm tabular-nums text-muted-foreground" aria-live="polite">
          {active + 1} / {items.length}
        </p>
        <button
          type="button"
          aria-label="Next"
          onClick={() => setActive((a) => clamp(a + 1))}
          disabled={active === items.length - 1}
          className="grid size-10 place-items-center rounded-full border border-slate-300 bg-white text-slate-700 outline-none transition-[background-color,transform,opacity] hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-ring active:scale-90 disabled:opacity-30"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m9 6 6 6-6 6" />
          </svg>
        </button>
      </div>
    </section>
  );
}
