"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { CloudArrowUp, Link as LinkIcon, X } from "@phosphor-icons/react";
import { api, ApiError } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { inputClass } from "@/components/ui/field";

/** Upload images or videos (or paste a URL). Value is a list of URLs. */
export function Uploader({ value, onChange, multiple }: { value: string[]; onChange: (v: string[]) => void; multiple: boolean }) {
  const { t } = useI18n();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState("");

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    const form = new FormData();
    Array.from(files).slice(0, 10).forEach((f) => form.append("files", f));
    setBusy(true);
    try {
      const res = await api.upload<{ url: string }[]>("/media/upload", form);
      const urls = res.data.map((f) => f.url);
      onChange(multiple ? [...value, ...urls] : urls.slice(0, 1));
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : t("common.errorBody"));
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  };

  const addUrl = () => {
    const u = url.trim();
    if (!/^https?:\/\//.test(u)) return;
    onChange(multiple ? [...value, u] : [u]);
    setUrl("");
  };

  return (
    <div className="flex flex-col gap-3">
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((src, i) => (
            <div key={`${src}-${i}`} className="group relative size-20 overflow-hidden rounded-xl border border-line bg-surface-2">
              {/\.(mp4|webm)(\?|$)/i.test(src) ? (
                <video src={src} className="size-full object-cover" muted />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={src} alt="" className="size-full object-cover" />
              )}
              <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={t("common.delete")} className="absolute top-1 right-1 inline-flex size-6 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100">
                <X className="size-3.5" weight="bold" />
              </button>
            </div>
          ))}
        </div>
      )}
      <div className="flex flex-col gap-2 sm:flex-row">
        <button type="button" onClick={() => ref.current?.click()} disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-surface-2 px-4 py-2 button-sm text-muted transition-colors hover:border-brand hover:text-brand disabled:opacity-50">
          <CloudArrowUp className="size-5" weight="duotone" />
          {busy ? t("common.saving") : t("admin.upload")}
        </button>
        <div className="flex flex-1 gap-2">
          <input value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addUrl())} placeholder="https://…" className={inputClass} aria-label="URL" />
          <button type="button" onClick={addUrl} aria-label={t("common.add")} className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-line hover:bg-surface-2"><LinkIcon className="size-4" /></button>
        </div>
      </div>
      <input ref={ref} type="file" hidden multiple={multiple} accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" onChange={(e) => upload(e.target.files)} />
    </div>
  );
}
