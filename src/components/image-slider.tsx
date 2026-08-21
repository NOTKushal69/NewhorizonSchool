"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

import { IconArrow } from "@/components/icons";
import type { SlideImage } from "@/lib/slider-data";

export function ImageSlider({ slides }: { slides: SlideImage[] }) {
  const [index, setIndex] = useState(0);

  const next = useCallback(() => setIndex((i) => (i + 1) % slides.length), [slides.length]);
  const prev = useCallback(
    () => setIndex((i) => (i - 1 + slides.length) % slides.length),
    [slides.length],
  );

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [next, slides.length]);

  if (slides.length === 0) return null;

  return (
    <div className="relative isolate overflow-hidden rounded-3xl shadow-card">
      <div className="relative aspect-[16/9] w-full sm:aspect-[21/9]">
        {slides.map((s, i) => (
          <div
            key={s.id}
            className="absolute inset-0 transition-opacity duration-700"
            style={{ opacity: i === index ? 1 : 0, pointerEvents: i === index ? "auto" : "none" }}
            aria-hidden={i !== index}
          >
            <Image
              src={s.src}
              alt={s.caption || "New Horizon campus"}
              fill
              sizes="(min-width: 1024px) 960px, 100vw"
              className="object-cover"
              priority={i === 0}
            />
            {s.caption && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/80 to-transparent p-5 pt-14">
                <p className="font-serif text-base font-semibold text-white sm:text-lg">
                  {s.caption}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-navy-900 shadow hover:bg-white"
          >
            <IconArrow className="size-4 rotate-180" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-navy-900 shadow hover:bg-white"
          >
            <IconArrow className="size-4" />
          </button>

          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === index ? "w-6 bg-white" : "w-1.5 bg-white/50"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
