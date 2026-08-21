"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { IconClose } from "@/components/icons";
import type { PopupSettings } from "@/lib/popup-data";

const DISMISS_KEY = "nh_popup_seen";

/**
 * Homepage popup — image, link, and on/off are all controlled from
 * /admin/popup (stored in the popup_settings table). Pops up shortly after
 * the homepage loads and is dismissable by the close button, the backdrop,
 * or Escape. Stays closed for the rest of the browser session so it doesn't
 * nag on every navigation.
 */
export function AnnouncementModal({ popup }: { popup: PopupSettings }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!popup.enabled) return;
    if (sessionStorage.getItem(DISMISS_KEY)) return;

    const timer = setTimeout(() => {
      setMounted(true);
      // next frame → trigger the enter transition
      requestAnimationFrame(() => setOpen(true));
    }, 650);
    return () => clearTimeout(timer);
  }, [popup.enabled]);

  // Escape to close, focus the close button on open, lock body scroll.
  useEffect(() => {
    if (!mounted) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [mounted]);

  function close() {
    setOpen(false);
    sessionStorage.setItem(DISMISS_KEY, "1");
    setTimeout(() => setMounted(false), 250); // wait out the exit transition
  }

  if (!mounted) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Announcement"
      className={`fixed inset-0 z-[100] flex items-center justify-center p-4 transition-opacity duration-250 ${
        open ? "opacity-100" : "opacity-0"
      }`}
    >
      <button
        type="button"
        aria-label="Close announcement"
        onClick={close}
        className="absolute inset-0 bg-navy-950/70 backdrop-blur-sm"
        tabIndex={-1}
      />

      <div
        className={`relative w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-lift transition-all duration-250 ${
          open ? "scale-100 translate-y-0" : "scale-95 translate-y-3"
        }`}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition-colors hover:bg-white/30"
        >
          <IconClose className="size-5" />
        </button>

        <Link href={popup.linkUrl || "/admissions"} onClick={close} className="block">
          {/* eslint-disable-next-line @next/next/no-img-element -- admin-uploaded image, arbitrary aspect ratio */}
          <img src={popup.imageSrc} alt="Announcement" className="w-full" />
        </Link>
      </div>
    </div>
  );
}
