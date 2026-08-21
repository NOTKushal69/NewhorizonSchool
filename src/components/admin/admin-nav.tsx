import Link from "next/link";

const LINKS = [
  { href: "/admin", label: "Notices" },
  { href: "/admin/events", label: "Events" },
  { href: "/admin/gallery", label: "Gallery" },
  { href: "/admin/slider", label: "Slider" },
  { href: "/admin/videos", label: "Videos" },
  { href: "/admin/popup", label: "Popup" },
  { href: "/admin/about", label: "About Us" },
] as const;

export function AdminNav({ active }: { active: (typeof LINKS)[number]["href"] }) {
  return (
    <nav className="flex flex-wrap gap-2">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={
            link.href === active
              ? "rounded-lg bg-navy-900 px-3 py-1.5 text-sm font-semibold text-white"
              : "rounded-lg px-3 py-1.5 text-sm font-semibold text-navy-700 hover:bg-navy-50"
          }
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
