import type { Metadata } from "next";

import { AdminNav } from "@/components/admin/admin-nav";
import { LogoutButton } from "@/components/admin/logout-button";
import { SliderManager } from "@/components/admin/slider-manager";
import { getSessionFromCookies } from "@/lib/auth";
import { getAllSlides } from "@/lib/slider-data";

export const metadata: Metadata = {
  title: "Admin · Homepage Slider",
  robots: { index: false, follow: false },
};

export default async function AdminSliderPage() {
  const session = await getSessionFromCookies();
  const slides = await getAllSlides();

  return (
    <div className="container-page py-10 lg:py-14">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-navy-700/60">
            Admin panel
          </p>
          <h1 className="font-serif text-3xl font-bold text-navy-900">Homepage Slider</h1>
          {session && (
            <p className="mt-1 text-sm text-ink/60">
              Signed in as {session.name || session.email}
            </p>
          )}
        </div>
        <div className="flex items-center gap-4">
          <AdminNav active="/admin/slider" />
          <LogoutButton />
        </div>
      </div>

      <div className="mt-8">
        <SliderManager initialSlides={slides} />
      </div>
    </div>
  );
}
