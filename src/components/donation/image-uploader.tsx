"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ImagePlus, Loader2, UploadCloud, X } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/fetcher";
import { cn } from "@/lib/utils";

interface Props {
  value: string[];
  onChange: (urls: string[]) => void;
  max?: number;
}

export function ImageUploader({ value, onChange, max = 4 }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);

  async function upload(files: FileList | File[]) {
    const list = Array.from(files).slice(0, max - value.length);
    if (!list.length) return toast.error(`You can upload up to ${max} images`);
    setUploading(true);
    const urls: string[] = [];
    for (const file of list) {
      const fd = new FormData();
      fd.append("file", file);
      try {
        urls.push((await apiFetch<{ url: string }>("/api/upload", { method: "POST", body: fd })).url);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Upload failed");
      }
    }
    setUploading(false);
    if (urls.length) onChange([...value, ...urls]);
  }

  const full = value.length >= max;

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!full) void upload(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors",
          dragging ? "border-primary bg-primary/5" : "border-border bg-muted/50",
        )}
      >
        <span className="grid size-14 place-items-center rounded-2xl bg-forest text-lime">
          {uploading ? <Loader2 className="size-6 animate-spin" aria-hidden /> : <UploadCloud className="size-6" aria-hidden />}
        </span>
        <p className="mt-4 text-sm font-semibold">{uploading ? "Uploading" : "Drag and drop food photos here"}</p>
        <button
          type="button"
          disabled={uploading || full}
          onClick={() => inputRef.current?.click()}
          className="mt-1 rounded text-sm font-semibold text-primary hover:underline disabled:opacity-50"
        >
          or browse your files
        </button>
        <p className="mt-2 text-xs text-muted-foreground">
          JPG, PNG or WEBP, up to 5 MB each. {value.length} of {max} added.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="sr-only"
          aria-label="Upload food images"
          tabIndex={-1}
          onChange={(e) => {
            if (e.target.files) void upload(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {value.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <AnimatePresence>
            {value.map((url, i) => (
              <motion.li
                key={url}
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                className="group relative aspect-square overflow-hidden rounded-2xl border bg-muted"
              >
                <Image src={url} alt={`Food photo ${i + 1}`} fill unoptimized sizes="160px" className="object-cover" />
                {i === 0 && (
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-forest/85 px-2 py-0.5 text-[10px] font-semibold text-white">
                    <ImagePlus className="size-3" aria-hidden /> Cover
                  </span>
                )}
                <button
                  type="button"
                  aria-label={`Remove photo ${i + 1}`}
                  onClick={() => onChange(value.filter((u) => u !== url))}
                  className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-black/60 text-white transition-colors hover:bg-danger"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
