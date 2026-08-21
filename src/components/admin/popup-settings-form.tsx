"use client";

import Image from "next/image";
import { useRef, useState, type FormEvent } from "react";

import type { PopupSettings } from "@/lib/popup-data";

export function PopupSettingsForm({ initial }: { initial: PopupSettings }) {
  const [enabled, setEnabled] = useState(initial.enabled);
  const [linkUrl, setLinkUrl] = useState(initial.linkUrl);
  const [currentImage, setCurrentImage] = useState(initial.imageSrc);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileChange() {
    const file = fileInputRef.current?.files?.[0];
    setPreview(file ? URL.createObjectURL(file) : null);
    setSuccess(false);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    const formData = new FormData();
    formData.append("enabled", String(enabled));
    formData.append("linkUrl", linkUrl);
    const file = fileInputRef.current?.files?.[0];
    if (file) formData.append("file", file);

    setSaving(true);
    try {
      const res = await fetch("/api/admin/popup", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not save changes.");
        return;
      }
      setCurrentImage(data.imageSrc);
      setPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setSuccess(true);
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card max-w-xl space-y-5 p-6">
      <div>
        <h2 className="font-serif text-lg font-bold text-navy-900">Homepage Popup</h2>
        <p className="mt-1 text-sm text-ink/60">
          Controls the announcement popup that appears shortly after visitors
          open the homepage.
        </p>
      </div>

      <label className="flex items-center justify-between rounded-xl border border-black/10 p-4">
        <div>
          <p className="text-sm font-semibold text-navy-900">Show popup on homepage</p>
          <p className="text-xs text-ink/50">Turn off to stop it appearing, without deleting anything.</p>
        </div>
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => {
            setEnabled(e.target.checked);
            setSuccess(false);
          }}
          className="size-5 accent-navy-900"
        />
      </label>

      <div>
        <p className="text-sm font-semibold text-navy-900">Current image</p>
        <div className="mt-2 overflow-hidden rounded-xl border border-black/10">
          <Image
            src={preview ?? currentImage}
            alt="Popup preview"
            width={480}
            height={340}
            unoptimized={Boolean(preview)}
            className="max-h-72 w-full object-contain bg-mist"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-navy-900">Replace image</label>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFileChange}
          className="mt-1 block w-full text-sm text-ink/75 file:mr-3 file:rounded-lg file:border-0 file:bg-navy-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-navy-700"
        />
        <p className="mt-1 text-xs text-ink/50">
          JPG, PNG, WEBP or GIF, up to 8MB. Leave empty to keep the current image.
        </p>
      </div>

      <div>
        <label className="block text-sm font-semibold text-navy-900">Link when clicked</label>
        <input
          value={linkUrl}
          onChange={(e) => {
            setLinkUrl(e.target.value);
            setSuccess(false);
          }}
          placeholder="/admissions"
          className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2 text-sm outline-none focus:border-navy-700"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && <p className="text-sm text-green-600">Saved — the homepage popup is now updated.</p>}

      <button
        type="submit"
        disabled={saving}
        className="btn btn-gold w-full justify-center disabled:opacity-60"
      >
        {saving ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
