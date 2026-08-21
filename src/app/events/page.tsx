import type { Metadata } from "next";

import { IconClock, IconPin } from "@/components/icons";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { getPublishedEvents } from "@/lib/events-data";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Upcoming events and school programs at New Horizon Awasiya Secondary School, Tansen, Palpa.",
  alternates: { canonical: "/events" },
};

// Events are managed from /admin/events and stored in MySQL, so this page
// always needs a fresh read rather than a statically cached one.
export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const events = await getPublishedEvents();

  return (
    <>
      <PageHero
        crumb="Events"
        title="School Events"
        intro="Upcoming programs, meetings and celebrations at New Horizon."
      />

      <section className="container-page py-16 lg:py-20">
        {events.length === 0 && (
          <p className="mx-auto max-w-3xl text-center text-sm text-ink/60">
            No upcoming events have been posted yet. Please check back soon.
          </p>
        )}

        <div className="mx-auto grid max-w-3xl gap-4">
          {events.map((e, i) => (
            <Reveal key={e.id} delay={i * 60}>
              <div className="card p-6">
                <h3 className="font-serif text-lg font-bold text-navy-900">{e.title}</h3>
                <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink/60">
                  <span className="inline-flex items-center gap-1.5">
                    <IconClock className="size-3.5" />
                    {e.dateBS} B.S. {e.timeLabel && `· ${e.timeLabel}`}
                  </span>
                  {e.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <IconPin className="size-3.5" />
                      {e.location}
                    </span>
                  )}
                </div>
                <p className="mt-3 text-sm text-ink/75">{e.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
