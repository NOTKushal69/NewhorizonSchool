import type { Metadata } from "next";

import { AdminNav } from "@/components/admin/admin-nav";
import { EventManager } from "@/components/admin/event-manager";
import { LogoutButton } from "@/components/admin/logout-button";
import { getSessionFromCookies } from "@/lib/auth";
import { getAllEvents } from "@/lib/events-data";

export const metadata: Metadata = {
  title: "Admin · Events",
  robots: { index: false, follow: false },
};

export default async function AdminEventsPage() {
  const session = await getSessionFromCookies();
  const events = await getAllEvents();

  return (
    <div className="container-page py-10 lg:py-14">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-navy-700/60">
            Admin panel
          </p>
          <h1 className="font-serif text-3xl font-bold text-navy-900">Events</h1>
          {session && (
            <p className="mt-1 text-sm text-ink/60">
              Signed in as {session.name || session.email}
            </p>
          )}
        </div>
        <div className="flex items-center gap-4">
          <AdminNav active="/admin/events" />
          <LogoutButton />
        </div>
      </div>

      <div className="mt-8">
        <EventManager initialEvents={events} />
      </div>
    </div>
  );
}
