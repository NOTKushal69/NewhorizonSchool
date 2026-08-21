"use client";

import { useState, type FormEvent } from "react";

import type { EventInput, SchoolEvent } from "@/lib/events-data";

const emptyForm: EventInput = {
  title: "",
  description: "",
  dateBS: "",
  timeLabel: "",
  location: "",
  published: true,
};

export function EventManager({ initialEvents }: { initialEvents: SchoolEvent[] }) {
  const [events, setEvents] = useState<SchoolEvent[]>(initialEvents);
  const [form, setForm] = useState<EventInput>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function startEdit(e: SchoolEvent) {
    setEditingId(e.id);
    setForm({
      title: e.title,
      description: e.description,
      dateBS: e.dateBS,
      timeLabel: e.timeLabel,
      location: e.location,
      published: e.published,
    });
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
    setError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!form.title.trim() || !form.description.trim() || !form.dateBS.trim()) {
      setError("Title, date and description are required.");
      return;
    }

    setSaving(true);
    try {
      const url = editingId ? `/api/admin/events/${editingId}` : "/api/admin/events";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not save the event.");
        return;
      }

      if (editingId) {
        setEvents((prev) =>
          prev.map((e) => (e.id === editingId ? { ...e, ...form } : e)).sort(sortEvents)
        );
      } else {
        setEvents((prev) =>
          [{ ...form, id: data.id, createdAt: "", updatedAt: "" }, ...prev].sort(sortEvents)
        );
      }
      resetForm();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Delete this event? This cannot be undone.")) return;
    const res = await fetch(`/api/admin/events/${id}`, { method: "DELETE" });
    if (res.ok) {
      setEvents((prev) => prev.filter((e) => e.id !== id));
      if (editingId === id) resetForm();
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
      <form onSubmit={handleSubmit} className="card h-fit space-y-4 p-6">
        <h2 className="font-serif text-lg font-bold text-navy-900">
          {editingId ? "Edit event" : "Add an event"}
        </h2>

        <div>
          <label className="block text-sm font-semibold text-navy-900">Title</label>
          <input
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2 text-sm outline-none focus:border-navy-700"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-semibold text-navy-900">Date (B.S.)</label>
            <input
              placeholder="2083-02-11"
              value={form.dateBS}
              onChange={(e) => setForm((f) => ({ ...f, dateBS: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2 text-sm outline-none focus:border-navy-700"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-navy-900">Time</label>
            <input
              placeholder="10:00 AM - 1:00 PM"
              value={form.timeLabel}
              onChange={(e) => setForm((f) => ({ ...f, timeLabel: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2 text-sm outline-none focus:border-navy-700"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-navy-900">Location</label>
          <input
            placeholder="School Campus"
            value={form.location}
            onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2 text-sm outline-none focus:border-navy-700"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-navy-900">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            rows={4}
            className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2 text-sm outline-none focus:border-navy-700"
            required
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-ink/75">
          <input
            type="checkbox"
            checked={form.published}
            onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))}
          />
          Published (visible on site)
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="btn btn-gold flex-1 justify-center disabled:opacity-60"
          >
            {saving ? "Saving…" : editingId ? "Save changes" : "Add event"}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="btn btn-ghost">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-3">
        {events.length === 0 && <p className="text-sm text-ink/60">No events yet. Add your first one.</p>}
        {events.map((e) => (
          <article
            key={e.id}
            className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {!e.published && (
                  <span className="rounded bg-black/5 px-2 py-0.5 text-[11px] font-bold text-ink/50">
                    DRAFT
                  </span>
                )}
              </div>
              <h3 className="mt-1 font-serif text-base font-bold text-navy-900">{e.title}</h3>
              <p className="text-xs text-ink/50">
                {e.dateBS} B.S. {e.timeLabel && `· ${e.timeLabel}`} {e.location && `· ${e.location}`}
              </p>
              <p className="mt-1 text-sm text-ink/70">{e.description}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button onClick={() => startEdit(e)} className="btn btn-ghost !px-3 !py-1.5 text-sm">
                Edit
              </button>
              <button
                onClick={() => handleDelete(e.id)}
                className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-semibold text-red-600 hover:bg-red-50"
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function sortEvents(a: SchoolEvent, b: SchoolEvent) {
  return a.dateBS.localeCompare(b.dateBS);
}
