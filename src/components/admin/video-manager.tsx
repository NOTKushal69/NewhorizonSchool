"use client";

import { useState, type FormEvent } from "react";

import type { Video } from "@/lib/videos-data";

export function VideoManager({ initialVideos }: { initialVideos: Video[] }) {
  const [videos, setVideos] = useState<Video[]>(initialVideos);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !url.trim()) {
      setError("Title and YouTube link are required.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, url }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not add the video.");
        return;
      }

      setVideos((prev) => [
        { id: data.id, title, youtubeId: data.youtubeId, sortOrder: 0, published: true, createdAt: "" },
        ...prev,
      ]);
      setTitle("");
      setUrl("");
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(video: Video) {
    const res = await fetch(`/api/admin/videos/${video.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !video.published }),
    });
    if (res.ok) {
      setVideos((prev) =>
        prev.map((v) => (v.id === video.id ? { ...v, published: !v.published } : v))
      );
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Delete this video? This cannot be undone.")) return;
    const res = await fetch(`/api/admin/videos/${id}`, { method: "DELETE" });
    if (res.ok) {
      setVideos((prev) => prev.filter((v) => v.id !== id));
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
      <form onSubmit={handleSubmit} className="card h-fit space-y-4 p-6">
        <h2 className="font-serif text-lg font-bold text-navy-900">Add a YouTube video</h2>

        <div>
          <label className="block text-sm font-semibold text-navy-900">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Annual Function 2082 Highlights"
            className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2 text-sm outline-none focus:border-navy-700"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-navy-900">YouTube link</label>
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2 text-sm outline-none focus:border-navy-700"
            required
          />
          <p className="mt-1 text-xs text-ink/50">
            Paste any YouTube video link (watch, youtu.be, or shorts).
          </p>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="btn btn-gold w-full justify-center disabled:opacity-60"
        >
          {saving ? "Adding…" : "Add video"}
        </button>
      </form>

      <div>
        {videos.length === 0 && <p className="text-sm text-ink/60">No videos yet. Add your first one.</p>}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {videos.map((v) => (
            <div key={v.id} className="card overflow-hidden">
              <div className="aspect-video w-full bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element -- external YouTube thumbnail URL */}
                <img
                  src={`https://img.youtube.com/vi/${v.youtubeId}/hqdefault.jpg`}
                  alt={v.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-3">
                <p className="truncate text-sm font-semibold text-navy-900">{v.title}</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleTogglePublish(v)}
                    className={
                      v.published
                        ? "rounded bg-black/5 px-2 py-1 text-[11px] font-bold text-ink/50"
                        : "rounded bg-gold-500/15 px-2 py-1 text-[11px] font-bold text-gold-600"
                    }
                  >
                    {v.published ? "Published" : "Draft — click to publish"}
                  </button>
                  <button
                    onClick={() => handleDelete(v.id)}
                    className="text-xs font-semibold text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
