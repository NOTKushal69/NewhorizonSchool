import type { Metadata } from "next";

import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { getPublishedVideos } from "@/lib/videos-data";

export const metadata: Metadata = {
  title: "Videos",
  description:
    "Watch videos from New Horizon Awasiya Secondary School, Tansen, Palpa — school events, programs and campus life.",
  alternates: { canonical: "/videos" },
};

// Videos are managed from /admin/videos and stored in MySQL, so this page
// always needs a fresh read rather than a statically cached one.
export const dynamic = "force-dynamic";

export default async function VideosPage() {
  const videos = await getPublishedVideos();

  return (
    <>
      <PageHero
        crumb="Videos"
        title="School Videos"
        intro="Watch highlights from events and life at New Horizon."
      />

      <section className="container-page py-16 lg:py-20">
        {videos.length === 0 && (
          <p className="mx-auto max-w-3xl text-center text-sm text-ink/60">
            No videos have been posted yet. Please check back soon.
          </p>
        )}

        <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-2">
          {videos.map((v, i) => (
            <Reveal key={v.id} delay={(i % 4) * 60}>
              <div className="overflow-hidden rounded-2xl shadow-card">
                <iframe
                  className="aspect-video w-full"
                  src={`https://www.youtube.com/embed/${v.youtubeId}`}
                  title={v.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <p className="mt-3 font-serif text-base font-bold text-navy-900">{v.title}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
