"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Media, Video } from "@/lib/vehicles/types";
import { btn, inputCls } from "./ui";

type UploadJob = { id: string; name: string; progress: number; error?: string };

/** Reduce la foto en el navegador (máx. 2400 px) para subir rápido desde el móvil. Si falla (p. ej. HEIC fuera de Safari), se envía el original. */
async function downscale(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.size < 1.5 * 1024 * 1024)
    return file;
  try {
    const bmp = await createImageBitmap(file, {
      imageOrientation: "from-image",
    });
    const scale = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * scale);
    const h = Math.round(bmp.height * scale);
    const canvas = new OffscreenCanvas(w, h);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
    bmp.close();
    return await canvas.convertToBlob({ type: "image/jpeg", quality: 0.9 });
  } catch {
    return file;
  }
}

function xhrUpload(
  url: string,
  method: "POST" | "PUT",
  body: FormData,
  onProgress: (p: number) => void,
  headers: Record<string, string> = {},
): Promise<{ status: number; json: unknown }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    for (const [k, v] of Object.entries(headers)) xhr.setRequestHeader(k, v);
    xhr.upload.onprogress = (e) =>
      e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      let json: unknown = null;
      try {
        json = JSON.parse(xhr.responseText);
      } catch {
        /* respuesta sin JSON */
      }
      resolve({ status: xhr.status, json });
    };
    xhr.onerror = () => reject(new Error("Error de red"));
    xhr.send(body);
  });
}

export function ImageUploader({
  vehicleKey,
  images,
  onChange,
  altBase,
  error,
}: {
  vehicleKey: string;
  images: Media[];
  onChange: (next: Media[] | ((prev: Media[]) => Media[])) => void;
  altBase: string;
  error?: string;
}) {
  const [jobs, setJobs] = useState<UploadJob[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files);
    const newJobs = list.map((f) => ({
      id: crypto.randomUUID(),
      name: f.name,
      progress: 0,
    }));
    setJobs((j) => [...j, ...newJobs]);
    // Subida secuencial: más estable con datos móviles
    for (let i = 0; i < list.length; i++) {
      const job = newJobs[i];
      const setJob = (patch: Partial<UploadJob>) =>
        setJobs((all) =>
          all.map((x) => (x.id === job.id ? { ...x, ...patch } : x)),
        );
      try {
        const blob = await downscale(list[i]);
        const fd = new FormData();
        fd.append("file", blob, list[i].name);
        fd.append("vehicleKey", vehicleKey);
        const res = await xhrUpload("/api/admin/upload", "POST", fd, (p) =>
          setJob({ progress: p }),
        );
        const data = res.json as {
          error?: string;
          kind?: string;
          id: string;
          url: string;
          path: string;
          width: number;
          height: number;
        };
        if (res.status !== 200 || data?.kind !== "image") {
          setJob({ error: data?.error ?? "Error al subir" });
          continue;
        }
        onChange((prev) => [
          ...prev,
          {
            id: data.id,
            url: data.url,
            path: data.path,
            width: data.width,
            height: data.height,
            alt: "",
          },
        ]);
        setJobs((all) => all.filter((x) => x.id !== job.id));
      } catch (e) {
        setJob({ error: (e as Error).message });
      }
    }
    if (inputRef.current) inputRef.current.value = "";
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= images.length) return;
    const next = [...images];
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    onChange(next);
  };

  return (
    <div>
      <label
        className={`flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 border border-dashed p-6 text-center transition-colors hover:border-white ${
          error ? "border-red" : "border-white/25"
        }`}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
      >
        <span className="font-medium text-xs">+ Añadir fotos</span>
        <span className="text-xs text-mute">
          Desde la galería o la cámara del móvil · JPG, PNG, WebP, HEIC
        </span>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </label>
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-hi">
          {error}
        </p>
      )}

      {jobs.length > 0 && (
        <ul className="mt-3 space-y-2" aria-live="polite">
          {jobs.map((j) => (
            <li key={j.id} className="text-xs">
              <div className="flex justify-between gap-3">
                <span className="truncate">{j.name}</span>
                <span className={j.error ? "text-red-hi" : "text-mute"}>
                  {j.error ?? `${j.progress}%`}
                </span>
              </div>
              {!j.error && (
                <div className="mt-1 h-1 bg-white/10">
                  <div
                    className="h-full bg-red transition-[width]"
                    style={{ width: `${j.progress}%` }}
                  />
                </div>
              )}
              {j.error && (
                <button
                  type="button"
                  className="mt-1 underline"
                  onClick={() =>
                    setJobs((all) => all.filter((x) => x.id !== j.id))
                  }
                >
                  Descartar
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {images.length > 0 && (
        <ol className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((img, i) => (
            <li key={img.id} className="border border-white/10 bg-graphite">
              <div className="relative aspect-[4/3]">
                <Image
                  src={img.url}
                  alt={img.alt || `${altBase} ${i + 1}`}
                  fill
                  sizes="240px"
                  className="object-cover"
                />
                {i === 0 && (
                  <span className="absolute left-2 top-2 bg-red px-2 py-0.5 font-medium text-[0.8125rem] text-white">
                    Portada
                  </span>
                )}
              </div>
              <div className="space-y-2 p-2">
                <label className="sr-only" htmlFor={`alt-${img.id}`}>
                  Descripción de la foto {i + 1}
                </label>
                <input
                  id={`alt-${img.id}`}
                  className={`${inputCls} h-9 text-xs`}
                  placeholder="Descripción (opcional)"
                  value={img.alt}
                  maxLength={200}
                  onChange={(e) =>
                    onChange(
                      images.map((x) =>
                        x.id === img.id ? { ...x, alt: e.target.value } : x,
                      ),
                    )
                  }
                />
                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    className={btn.small}
                    onClick={() => move(i, i - 1)}
                    disabled={i === 0}
                    aria-label={`Mover foto ${i + 1} a la izquierda`}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    className={btn.small}
                    onClick={() => move(i, i + 1)}
                    disabled={i === images.length - 1}
                    aria-label={`Mover foto ${i + 1} a la derecha`}
                  >
                    →
                  </button>
                  {i !== 0 && (
                    <button
                      type="button"
                      className={btn.small}
                      onClick={() => move(i, 0)}
                    >
                      Portada
                    </button>
                  )}
                  <button
                    type="button"
                    className={`${btn.small} text-red-hi`}
                    onClick={() =>
                      onChange(images.filter((x) => x.id !== img.id))
                    }
                    aria-label={`Quitar foto ${i + 1}`}
                  >
                    Quitar
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
      {images.length > 0 && (
        <p className="mt-2 text-xs text-mute">
          Las fotos quitadas se borran definitivamente al guardar.
        </p>
      )}
    </div>
  );
}

export function VideoUploader({
  vehicleKey,
  video,
  onChange,
  directUpload,
}: {
  vehicleKey: string;
  video: Video | null;
  onChange: (v: Video | null) => void;
  directUpload: boolean;
}) {
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setProgress(0);
    try {
      if (directUpload) {
        const ext = file.name.split(".").pop()?.toLowerCase();
        const safeExt = ext === "mov" || ext === "webm" ? ext : "mp4";
        const r = await fetch("/api/admin/upload", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            mode: "signed-video",
            vehicleKey,
            ext: safeExt,
          }),
        });
        const signed = (await r.json()) as {
          uploadUrl?: string;
          url?: string;
          path?: string;
          error?: string;
        };
        if (!r.ok || !signed.uploadUrl)
          throw new Error(signed.error ?? "No se pudo preparar la subida");
        const fd = new FormData();
        fd.append("cacheControl", "31536000");
        fd.append("", file);
        const res = await xhrUpload(signed.uploadUrl, "PUT", fd, setProgress, {
          "x-upsert": "false",
        });
        if (res.status >= 300) throw new Error("Error al subir el vídeo");
        onChange({ url: signed.url!, path: signed.path!, poster: null });
      } else {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("vehicleKey", vehicleKey);
        const res = await xhrUpload(
          "/api/admin/upload",
          "POST",
          fd,
          setProgress,
        );
        const data = res.json as {
          kind?: string;
          url: string;
          path: string;
          error?: string;
        };
        if (res.status !== 200 || data?.kind !== "video")
          throw new Error(data?.error ?? "Error al subir el vídeo");
        onChange({ url: data.url, path: data.path, poster: null });
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setProgress(null);
    }
  };

  return (
    <div>
      {video ? (
        <div className="space-y-2">
          <video
            src={video.url}
            controls
            preload="metadata"
            className="aspect-video w-full max-w-md bg-graphite"
          />
          <button
            type="button"
            className={`${btn.small} text-red-hi`}
            onClick={() => onChange(null)}
          >
            Quitar vídeo
          </button>
        </div>
      ) : (
        <label className="flex min-h-20 cursor-pointer items-center justify-center border border-dashed border-white/25 p-4 text-center hover:border-white">
          <span className="font-medium text-xs">
            {progress !== null
              ? `Subiendo… ${progress}%`
              : "+ Añadir vídeo (MP4, MOV)"}
          </span>
          <input
            type="file"
            accept="video/mp4,video/quicktime,video/webm"
            className="sr-only"
            disabled={progress !== null}
            onChange={(e) => upload(e.target.files?.[0])}
          />
        </label>
      )}
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-hi">
          {error}
        </p>
      )}
    </div>
  );
}
