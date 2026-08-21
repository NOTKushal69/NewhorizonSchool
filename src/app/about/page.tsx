import type { Metadata } from "next";
import Image from "next/image";

import { IconCheck } from "@/components/icons";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { getAboutContent } from "@/lib/about-data";
import { school } from "@/lib/school";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "About New Horizon Awasiya Secondary School in Tansen, Palpa — our mission, vision, values and history since 2049 B.S.",
  alternates: { canonical: "/about" },
};

const values = [
  { title: "Discipline", body: "A respectful, orderly campus where learning comes first." },
  { title: "Excellence", body: "High expectations in the classroom, backed by real support." },
  { title: "Character", body: "Honesty, responsibility and kindness, taught alongside subjects." },
  { title: "Community", body: "A close partnership between teachers, students and parents." },
];

// About Us text/stats are managed from /admin/about and stored in MySQL, so
// this page always needs a fresh read rather than a statically cached one.
export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const about = await getAboutContent();

  const stats = [
    { label: "Students", value: about.statStudents },
    { label: "Teachers", value: about.statTeachers },
    { label: "Programs", value: about.statPrograms },
    { label: "Established", value: about.statEstablished },
  ].filter((s) => s.value);

  return (
    <>
      <PageHero
        crumb="About"
        title="About New Horizon"
        intro={`${school.tagline}. A trusted school in Tansen, Palpa since ${school.establishedBS}.`}
      />

      {/* Intro + image */}
      <section className="container-page py-16 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              align="left"
              eyebrow="Our Story"
              title="A trusted name in Tansen for over three decades"
              intro={about.intro}
            />
            <p className="mt-4 text-ink/75 text-pretty">{about.history}</p>
          </div>
          <Reveal>
            <div className="overflow-hidden rounded-3xl shadow-card">
              {/* Drone footage of the campus in place of a static photo. */}
              <video
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster="/photos/front.jpg"
                aria-label="Aerial video of the New Horizon campus"
                className="aspect-[720/560] h-full w-full object-cover"
              >
                <source src="/video/campus-2.mp4" type="video/mp4" />
              </video>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Stats bar */}
      {stats.length > 0 && (
        <section className="bg-navy-900 py-8 text-white">
          <div className="container-page grid grid-cols-2 gap-6 text-center sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="font-serif text-2xl font-bold text-gold-400 sm:text-3xl">{s.value}</p>
                <p className="mt-1 text-xs uppercase tracking-wide text-navy-100/80">{s.label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Mission / Vision */}
      <section className="bg-mist py-16 lg:py-20">
        <div className="container-page grid gap-6 md:grid-cols-2">
          <Reveal>
            <div className="card h-full p-8">
              <span className="eyebrow">Our Mission</span>
              <p className="mt-3 text-lg text-ink/80 text-pretty">{about.mission}</p>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="card h-full p-8">
              <span className="eyebrow">Our Vision</span>
              <p className="mt-3 text-lg text-ink/80 text-pretty">{about.vision}</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Values */}
      <section className="container-page py-16 lg:py-20">
        <SectionHeading eyebrow="Core Values" title="What we stand for" />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v, i) => (
            <Reveal key={v.title} delay={i * 70}>
              <div className="card h-full p-6">
                <span className="grid size-10 place-items-center rounded-full bg-navy-900 text-white">
                  <IconCheck className="size-5" />
                </span>
                <h3 className="mt-4 font-serif text-lg font-bold text-navy-900">{v.title}</h3>
                <p className="mt-1.5 text-sm text-ink/70">{v.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Principal's message */}
      <section className="bg-navy-950 py-16 text-white lg:py-20">
        <div className="container-page grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <div className="overflow-hidden rounded-3xl">
              <Image
                src="/photos/principal.jpg"
                alt={about.principalName}
                width={480}
                height={520}
                className="h-full w-full object-cover"
              />
            </div>
          </Reveal>
          <div>
            <span className="eyebrow !text-gold-400">Principal&apos;s Message</span>
            <blockquote className="mt-4 font-serif text-xl leading-relaxed text-balance sm:text-2xl">
              &ldquo;{about.principalMessage}&rdquo;
            </blockquote>
            <p className="mt-5 text-navy-100">
              <span className="font-semibold text-white">{about.principalName}</span>
            </p>
          </div>
        </div>
      </section>

      {/* Quote */}
      {about.quoteText && (
        <section className="container-page py-16 text-center lg:py-20">
          <blockquote className="mx-auto max-w-2xl font-serif text-xl italic text-navy-900 text-balance sm:text-2xl">
            &ldquo;{about.quoteText}&rdquo;
          </blockquote>
          {about.quoteAuthor && (
            <p className="mt-3 text-sm font-semibold text-ink/60">— {about.quoteAuthor}</p>
          )}
        </section>
      )}
    </>
  );
}
