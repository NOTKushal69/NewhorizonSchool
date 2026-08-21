import type { Metadata } from "next";

import { AdminNav } from "@/components/admin/admin-nav";
import { LogoutButton } from "@/components/admin/logout-button";
import { NoticeManager } from "@/components/admin/notice-manager";
import { getSessionFromCookies } from "@/lib/auth";
import { getAllNotices } from "@/lib/notices-data";

export const metadata: Metadata = {
  title: "Admin · Notices",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  const session = await getSessionFromCookies();
  const notices = await getAllNotices();

  return (
    <div className="container-page py-10 lg:py-14">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-navy-700/60">
            Admin panel
          </p>
          <h1 className="font-serif text-3xl font-bold text-navy-900">Notices</h1>
          {session && (
            <p className="mt-1 text-sm text-ink/60">
              Signed in as {session.name || session.email}
            </p>
          )}
        </div>
        <div className="flex items-center gap-4">
          <AdminNav active="/admin" />
          <LogoutButton />
        </div>
      </div>

      <div className="mt-8">
        <NoticeManager initialNotices={notices} />
      </div>
    </div>
  );
}
