import type { Metadata } from "next";

import { AboutSettingsForm } from "@/components/admin/about-settings-form";
import { AdminNav } from "@/components/admin/admin-nav";
import { LogoutButton } from "@/components/admin/logout-button";
import { getAboutContent } from "@/lib/about-data";
import { getSessionFromCookies } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Admin · About Us",
  robots: { index: false, follow: false },
};

export default async function AdminAboutPage() {
  const session = await getSessionFromCookies();
  const about = await getAboutContent();

  return (
    <div className="container-page py-10 lg:py-14">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-navy-700/60">
            Admin panel
          </p>
          <h1 className="font-serif text-3xl font-bold text-navy-900">About Us Content</h1>
          {session && (
            <p className="mt-1 text-sm text-ink/60">
              Signed in as {session.name || session.email}
            </p>
          )}
        </div>
        <div className="flex items-center gap-4">
          <AdminNav active="/admin/about" />
          <LogoutButton />
        </div>
      </div>

      <div className="mt-8">
        <AboutSettingsForm initial={about} />
      </div>
    </div>
  );
}
