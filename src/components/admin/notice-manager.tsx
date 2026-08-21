"use client";

import { useState, type FormEvent } from "react";

import type { Notice, NoticeInput } from "@/lib/notices-data";

const CATEGORIES = ["Admissions", "Exams", "Scholarship", "Events", "General"];

const emptyForm: NoticeInput = {
  title: "",
  body: "",
  category: "General",
  dateBS: "",
  pinned: false,
  published: true,
};

export function NoticeManager({ initialNotices }: { initialNotices: Notice[] }) {
  const [notices, setNotices] = useState<Notice[]>(initialNotices);
  const [form, setForm] = useState<NoticeInput>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function startEdit(n: Notice) {
    setEditingId(n.id);
    setForm({
      title: n.title,
      body: n.body,
      category: n.category,
      dateBS: n.dateBS,
      pinned: n.pinned,
      published: n.published,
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

    if (!form.title.trim() || !form.body.trim() || !form.dateBS.trim()) {
      setError("Title, date and body are required.");
      return;
    }

    setSaving(true);
    try {
      const url = editingId ? `/api/admin/notices/${editingId}` : "/api/admin/notices";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not save the notice.");
        return;
      }

      if (editingId) {
        setNotices((prev) =>
          prev
            .map((n) => (n.id === editingId ? { ...n, ...form } : n))
            .sort(sortNotices)
        );
      } else {
        setNotices((prev) =>
          [{ ...form, id: data.id, createdAt: "", updatedAt: "" }, ...prev].sort(sortNotices)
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
    if (!window.confirm("Delete this notice? This cannot be undone.")) return;
    const res = await fetch(`/api/admin/notices/${id}`, { method: "DELETE" });
    if (res.ok) {
      setNotices((prev) => prev.filter((n) => n.id !== id));
      if (editingId === id) resetForm();
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
      <form onSubmit={handleSubmit} className="card h-fit space-y-4 p-6">
        <h2 className="font-serif text-lg font-bold text-navy-900">
          {editingId ? "Edit notice" : "Add a notice"}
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
            <label className="block text-sm font-semibold text-navy-900">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2 text-sm outline-none focus:border-navy-700"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-navy-900">Date (B.S.)</label>
            <input
              placeholder="2083-01-15"
              value={form.dateBS}
              onChange={(e) => setForm((f) => ({ ...f, dateBS: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2 text-sm outline-none focus:border-navy-700"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-navy-900">Body</label>
          <textarea
            value={form.body}
            onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
            rows={5}
            className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2 text-sm outline-none focus:border-navy-700"
            required
          />
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <label className="flex items-center gap-2 text-sm text-ink/75">
            <input
              type="checkbox"
              checked={form.pinned}
              onChange={(e) => setForm((f) => ({ ...f, pinned: e.target.checked }))}
            />
            Pinned
          </label>
          <label className="flex items-center gap-2 text-sm text-ink/75">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))}
            />
            Published (visible on site)
          </label>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="btn btn-gold flex-1 justify-center disabled:opacity-60"
          >
            {saving ? "Saving…" : editingId ? "Save changes" : "Add notice"}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="btn btn-ghost">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-3">
        {notices.length === 0 && (
          <p className="text-sm text-ink/60">No notices yet. Add your first one.</p>
        )}
        {notices.map((n) => (
          <article
            key={n.id}
            className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-700">
                  {n.category}
                </span>
                {n.pinned && (
                  <span className="rounded bg-gold-500/15 px-2 py-0.5 text-[11px] font-bold text-gold-600">
                    PINNED
                  </span>
                )}
                {!n.published && (
                  <span className="rounded bg-black/5 px-2 py-0.5 text-[11px] font-bold text-ink/50">
                    DRAFT
                  </span>
                )}
              </div>
              <h3 className="mt-1 font-serif text-base font-bold text-navy-900">{n.title}</h3>
              <p className="text-xs text-ink/50">{n.dateBS} B.S.</p>
              <p className="mt-1 text-sm text-ink/70">{n.body}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button onClick={() => startEdit(n)} className="btn btn-ghost !px-3 !py-1.5 text-sm">
                Edit
              </button>
              <button
                onClick={() => handleDelete(n.id)}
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

function sortNotices(a: Notice, b: Notice) {
  if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
  return b.dateBS.localeCompare(a.dateBS);
}
