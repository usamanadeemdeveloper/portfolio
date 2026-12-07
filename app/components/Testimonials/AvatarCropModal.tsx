"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowPathIcon,
  MagnifyingGlassMinusIcon,
  MagnifyingGlassPlusIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

type AvatarCropModalProps = {
  file: File | null;
  onCancel: () => void;
  onConfirm: (croppedFile: File) => void;
};

const CROP_VIEWPORT_SIZE = 240;
const OUTPUT_SIZE = 400;

export function AvatarCropModal({
  file,
  onCancel,
  onConfirm,
}: AvatarCropModalProps) {
  const imageUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file]
  );
  const [naturalSize, setNaturalSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!imageUrl) return;
    let active = true;
    const img = new Image();
    img.onload = () => {
      if (!active) return;
      imgRef.current = img;
      setNaturalSize({ width: img.naturalWidth, height: img.naturalHeight });
      setZoom(1);
      setRotation(0);
      setOffset({ x: 0, y: 0 });
    };
    img.src = imageUrl;

    return () => {
      active = false;
      URL.revokeObjectURL(imageUrl);
      imgRef.current = null;
    };
  }, [imageUrl]);

  useEffect(() => {
    if (!file) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKey, true);
    return () => window.removeEventListener("keydown", handleKey, true);
  }, [file, onCancel]);

  function getRotatedDimensions() {
    if (!naturalSize) return { width: 1, height: 1 };
    const isQuarterTurn = rotation % 180 !== 0;
    return isQuarterTurn
      ? { width: naturalSize.height, height: naturalSize.width }
      : naturalSize;
  }

  function getBaseScale(): number {
    const dims = getRotatedDimensions();
    // Cover the circular viewport at zoom = 1
    return Math.max(
      CROP_VIEWPORT_SIZE / dims.width,
      CROP_VIEWPORT_SIZE / dims.height
    );
  }

  function clampOffset(
    nextX: number,
    nextY: number,
    targetZoom = zoom
  ): { x: number; y: number } {
    const dims = getRotatedDimensions();
    const scale = getBaseScale() * targetZoom;
    const renderedWidth = dims.width * scale;
    const renderedHeight = dims.height * scale;

    const maxX = Math.max(0, (renderedWidth - CROP_VIEWPORT_SIZE) / 2);
    const maxY = Math.max(0, (renderedHeight - CROP_VIEWPORT_SIZE) / 2);

    return {
      x: Math.min(maxX, Math.max(-maxX, nextX)),
      y: Math.min(maxY, Math.max(-maxY, nextY)),
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      offsetX: offset.x,
      offsetY: offset.y,
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.pointerX;
    const dy = e.clientY - dragStartRef.current.pointerY;
    setOffset(
      clampOffset(
        dragStartRef.current.offsetX + dx,
        dragStartRef.current.offsetY + dy
      )
    );
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
    dragStartRef.current = null;
  }

  function handleZoomChange(nextZoom: number) {
    setZoom(nextZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, nextZoom));
  }

  function handleRotate() {
    setRotation((prev) => (prev + 90) % 360);
    setOffset({ x: 0, y: 0 });
  }

  async function handleApplyCrop() {
    const img = imgRef.current;
    if (!img || !naturalSize || !file || isProcessing) return;

    setIsProcessing(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const outputRatio = OUTPUT_SIZE / CROP_VIEWPORT_SIZE;
      const scale = getBaseScale() * zoom * outputRatio;

      ctx.fillStyle = "#0a1428";
      ctx.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);

      ctx.save();
      ctx.translate(
        OUTPUT_SIZE / 2 + offset.x * outputRatio,
        OUTPUT_SIZE / 2 + offset.y * outputRatio
      );
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(scale, scale);
      ctx.drawImage(
        img,
        -naturalSize.width / 2,
        -naturalSize.height / 2,
        naturalSize.width,
        naturalSize.height
      );
      ctx.restore();

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.9)
      );
      if (!blob) return;

      const baseName = file.name.replace(/\.[^/.]+$/, "") || "avatar";
      const croppedFile = new File([blob], `${baseName}-cropped.jpg`, {
        type: "image/jpeg",
      });
      onConfirm(croppedFile);
    } finally {
      setIsProcessing(false);
    }
  }

  const baseScale = getBaseScale();
  const displayScale = baseScale * zoom;

  return (
    <AnimatePresence>
      {file && imageUrl && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-modal="true"
            aria-label="Adjust Profile Photo"
            className="relative z-10 w-full max-w-sm rounded-3xl border border-white/15 bg-[#070E1E]/95 p-6 text-foreground shadow-2xl backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-base font-bold text-white">
                  Adjust Profile Photo
                </h4>
                <p className="text-[11px] text-white/50">
                  Drag to reposition · Zoom to fit
                </p>
              </div>
              <button
                type="button"
                onClick={onCancel}
                aria-label="Cancel crop"
                className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            {/* Circular Crop Viewport */}
            <div className="flex justify-center my-4">
              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{
                  width: CROP_VIEWPORT_SIZE,
                  height: CROP_VIEWPORT_SIZE,
                }}
                className={`relative overflow-hidden rounded-2xl border border-white/15 bg-slate-950 select-none touch-none ${
                  isDragging ? "cursor-grabbing" : "cursor-grab"
                }`}
              >
                {naturalSize && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imageUrl}
                    alt="Crop preview"
                    draggable={false}
                    style={{
                      width: naturalSize.width,
                      height: naturalSize.height,
                      maxWidth: "none",
                      transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg) scale(${displayScale})`,
                    }}
                    className="pointer-events-none absolute left-1/2 top-1/2 origin-center"
                  />
                )}

                {/* Circular Mask Overlay */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-blue-400/80 shadow-[0_0_0_9999px_rgba(6,12,26,0.72)]"
                />
              </div>
            </div>

            {/* Zoom & Rotate Controls */}
            <div className="space-y-3 mt-4">
              <div className="flex items-center gap-3">
                <MagnifyingGlassMinusIcon className="h-4 w-4 shrink-0 text-white/50" />
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.02}
                  value={zoom}
                  onChange={(e) => handleZoomChange(Number(e.target.value))}
                  aria-label="Zoom photo"
                  className="w-full accent-blue-500 cursor-pointer"
                />
                <MagnifyingGlassPlusIcon className="h-4 w-4 shrink-0 text-white/50" />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={handleRotate}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-white/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                >
                  <ArrowPathIcon className="h-3.5 w-3.5 text-blue-400" />
                  <span>Rotate</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onCancel}
                    className="rounded-xl border border-white/10 px-3.5 py-2 text-xs font-semibold text-white/70 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isProcessing || !naturalSize}
                    onClick={() => void handleApplyCrop()}
                    className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-blue-600/25 hover:bg-blue-500 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {isProcessing ? "Saving..." : "Apply Photo"}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
