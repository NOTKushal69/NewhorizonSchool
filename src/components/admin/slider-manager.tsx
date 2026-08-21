"use client";

import Image from "next/image";
import { useRef, useState, type FormEvent } from "react";

import type { SlideImage } from "@/lib/slider-data";

export function SliderManager({ initialSlides }: { initialSlides: SlideImage[] }) {
  const [slides, setSlides] = useState<SlideImage[]>(initialSlides);
  const [caption, setCaption] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileChange() {
    const file = fileInputRef.current?.files?.[0];
    setPreview(file ? URL.createObjectURL(file) : null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setError("Choose a photo to upload.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("caption", caption);

    setUploading(true);
    try {
      const res = await fetch("/api/admin/slider", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not upload the slide.");
        return;
      }

      setSlides((prev) => [
        ...prev,
        { id: data.id, src: data.src, caption: caption.trim(), sortOrder: 0, published: true, createdAt: "" },
      ]);
      setCaption("");
      setPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Delete this slide? This cannot be undone.")) return;
    const res = await fetch(`/api/admin/slider/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSlides((prev) => prev.filter((s) => s.id !== id));
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
      <form onSubmit={handleSubmit} className="card h-fit space-y-4 p-6">
        <h2 className="font-serif text-lg font-bold text-navy-900">Add a homepage slide</h2>
        <p className="text-xs text-ink/50">
          These images appear in the sliding banner on the homepage, in the order added.
        </p>

        <div>
          <label className="block text-sm font-semibold text-navy-900">Photo</label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
            className="mt-1 block w-full text-sm text-ink/75 file:mr-3 file:rounded-lg file:border-0 file:bg-navy-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-navy-700"
            required
          />
          <p className="mt-1 text-xs text-ink/50">
            JPG, PNG, WEBP or GIF, up to 8MB. Wide (landscape) photos work best.
          </p>
        </div>

        {preview && (
          // eslint-disable-next-line @next/next/no-img-element -- local blob preview, next/image doesn't support object URLs
          <img src={preview} alt="Preview" className="h-32 w-full rounded-lg object-cover" />
        )}

        <div>
          <label className="block text-sm font-semibold text-navy-900">Caption (optional)</label>
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="e.g. Quality education for a brighter tomorrow"
            className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2 text-sm outline-none focus:border-navy-700"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={uploading}
          className="btn btn-gold w-full justify-center disabled:opacity-60"
        >
          {uploading ? "Uploading…" : "Add slide"}
        </button>
      </form>

      <div>
        {slides.length === 0 && <p className="text-sm text-ink/60">No slides yet. Add your first one.</p>}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {slides.map((s) => (
            <div key={s.id} className="group relative overflow-hidden rounded-xl border border-black/10">
              <Image
                src={s.src}
                alt={s.caption || "Homepage slide"}
                width={300}
                height={180}
                className="aspect-video w-full object-cover"
              />
              <button
                onClick={() => handleDelete(s.id)}
                className="absolute right-2 top-2 rounded-lg bg-white/90 px-2.5 py-1 text-xs font-semibold text-red-600 opacity-0 shadow transition-opacity group-hover:opacity-100 focus:opacity-100"
              >
                Delete
              </button>
              {s.caption && (
                <p className="truncate bg-white/95 px-2 py-1 text-[11px] text-ink/70">{s.caption}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
