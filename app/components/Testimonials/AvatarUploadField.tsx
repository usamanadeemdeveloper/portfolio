"use client";

import { useEffect, useRef, useState } from "react";
import {
  AdjustmentsHorizontalIcon,
  CameraIcon,
  PhotoIcon,
  TrashIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";
import { AvatarCropModal } from "./AvatarCropModal";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);
const MAX_INPUT_SIZE_BYTES = 10 * 1024 * 1024; // Allow larger raw camera shots before cropping down

type AvatarUploadFieldProps = {
  file: File | null;
  onChange: (file: File | null) => void;
};

export function AvatarUploadField({ file, onChange }: AvatarUploadFieldProps) {
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [pendingCropFile, setPendingCropFile] = useState<File | null>(null);
  const [rawOriginalFile, setRawOriginalFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] ?? null;
    e.target.value = "";
    setFileError(null);

    if (!selected) return;

    if (!ALLOWED_TYPES.has(selected.type.toLowerCase())) {
      setFileError("Please choose a JPG, PNG, or WebP image.");
      return;
    }

    if (selected.size > MAX_INPUT_SIZE_BYTES) {
      setFileError("Image must be 10 MB or smaller.");
      return;
    }

    setRawOriginalFile(selected);
    setPendingCropFile(selected);
  }

  return (
    <div>
      <label className="block text-xs font-medium text-white/75 mb-1.5">
        Profile Photo{" "}
        <span className="text-white/40 font-normal">(optional)</span>
      </label>

      <input
        ref={galleryInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileSelected}
        className="hidden"
        aria-label="Upload photo from gallery"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="user"
        onChange={handleFileSelected}
        className="hidden"
        aria-label="Take photo with camera"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
        <div className="flex items-center gap-3 min-w-0">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="Selected avatar preview"
              className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-blue-400/40"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/40">
              <UserCircleIcon className="h-6 w-6" />
            </div>
          )}

          <div className="min-w-0">
            <p className="text-xs font-medium text-white/85 truncate">
              {file ? file.name : "Add a photo (optional)"}
            </p>
            <p className="text-[11px] text-white/45">
              {file
                ? `${(file.size / 1024).toFixed(0)} KB · Cropped`
                : "JPG, PNG, or WebP · Crop & zoom included"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-xs font-medium text-white/80 hover:border-blue-400/40 hover:bg-white/[0.09] hover:text-white transition-colors cursor-pointer"
          >
            <PhotoIcon className="h-3.5 w-3.5 text-blue-400" />
            <span>Gallery</span>
          </button>

          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-xs font-medium text-white/80 hover:border-blue-400/40 hover:bg-white/[0.09] hover:text-white transition-colors cursor-pointer"
          >
            <CameraIcon className="h-3.5 w-3.5 text-blue-400" />
            <span>Camera</span>
          </button>

          {file && rawOriginalFile && (
            <button
              type="button"
              onClick={() => setPendingCropFile(rawOriginalFile)}
              title="Re-crop photo"
              aria-label="Re-crop photo"
              className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <AdjustmentsHorizontalIcon className="h-4 w-4" />
            </button>
          )}

          {file && (
            <button
              type="button"
              onClick={() => {
                setFileError(null);
                setRawOriginalFile(null);
                onChange(null);
              }}
              title="Remove photo"
              aria-label="Remove photo"
              className="rounded-lg p-1.5 text-white/45 hover:bg-red-500/15 hover:text-red-300 transition-colors cursor-pointer"
            >
              <TrashIcon className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {fileError && (
        <p className="mt-1.5 text-xs text-red-300">{fileError}</p>
      )}

      <AvatarCropModal
        file={pendingCropFile}
        onCancel={() => setPendingCropFile(null)}
        onConfirm={(cropped) => {
          setPendingCropFile(null);
          onChange(cropped);
        }}
      />
    </div>
  );
}
