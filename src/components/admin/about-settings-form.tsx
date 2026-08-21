"use client";

import { useState, type FormEvent, type ReactNode } from "react";

import type { AboutContent } from "@/lib/about-data";

export function AboutSettingsForm({ initial }: { initial: AboutContent }) {
  const [form, setForm] = useState<AboutContent>(initial);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  function set<K extends keyof AboutContent>(key: K, value: AboutContent[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setSuccess(false);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!form.intro.trim() || !form.history.trim() || !form.mission.trim() || !form.vision.trim() || !form.principalMessage.trim()) {
      setError("Intro, history, mission, vision and principal's message are all required.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/about", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not save changes.");
        return;
      }
      setSuccess(true);
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-2">
      <div className="card space-y-4 p-6">
        <h2 className="font-serif text-lg font-bold text-navy-900">Our Story</h2>

        <Field label="Intro (top of About page)">
          <textarea
            value={form.intro}
            onChange={(e) => set("intro", e.target.value)}
            rows={3}
            className={fieldClass}
            required
          />
        </Field>

        <Field label="History / current programs">
          <textarea
            value={form.history}
            onChange={(e) => set("history", e.target.value)}
            rows={3}
            className={fieldClass}
            required
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Mission">
            <textarea
              value={form.mission}
              onChange={(e) => set("mission", e.target.value)}
              rows={4}
              className={fieldClass}
              required
            />
          </Field>
          <Field label="Vision">
            <textarea
              value={form.vision}
              onChange={(e) => set("vision", e.target.value)}
              rows={4}
              className={fieldClass}
              required
            />
          </Field>
        </div>
      </div>

      <div className="card space-y-4 p-6">
        <h2 className="font-serif text-lg font-bold text-navy-900">Principal & Stats</h2>

        <Field label="Principal's message">
          <textarea
            value={form.principalMessage}
            onChange={(e) => set("principalMessage", e.target.value)}
            rows={4}
            className={fieldClass}
            required
          />
        </Field>

        <Field label="Principal's name">
          <input
            value={form.principalName}
            onChange={(e) => set("principalName", e.target.value)}
            className={fieldClass}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Students (e.g. 650+)">
            <input value={form.statStudents} onChange={(e) => set("statStudents", e.target.value)} className={fieldClass} />
          </Field>
          <Field label="Teachers (e.g. 45+)">
            <input value={form.statTeachers} onChange={(e) => set("statTeachers", e.target.value)} className={fieldClass} />
          </Field>
          <Field label="Programs (e.g. 15+)">
            <input value={form.statPrograms} onChange={(e) => set("statPrograms", e.target.value)} className={fieldClass} />
          </Field>
          <Field label="Established (e.g. 2049 B.S.)">
            <input value={form.statEstablished} onChange={(e) => set("statEstablished", e.target.value)} className={fieldClass} />
          </Field>
        </div>

        <Field label="Homepage quote">
          <textarea
            value={form.quoteText}
            onChange={(e) => set("quoteText", e.target.value)}
            rows={2}
            className={fieldClass}
          />
        </Field>
        <Field label="Quote author">
          <input value={form.quoteAuthor} onChange={(e) => set("quoteAuthor", e.target.value)} className={fieldClass} />
        </Field>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {success && <p className="text-sm text-green-600">Saved — the About page is now updated.</p>}

        <button type="submit" disabled={saving} className="btn btn-gold w-full justify-center disabled:opacity-60">
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}

const fieldClass =
  "mt-1 w-full rounded-lg border border-black/15 px-3 py-2 text-sm outline-none focus:border-navy-700";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-navy-900">{label}</label>
      {children}
    </div>
  );
}
