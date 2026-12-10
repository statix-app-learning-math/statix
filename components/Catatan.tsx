"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

export type Coretan = { x: number; y: number }[];

type CatatanProps = {
  open: boolean;
  onClose: () => void;
  strokes: Coretan[];
  onStrokesChange: (strokes: Coretan[]) => void;
  text: string;
  onTextChange: (text: string) => void;
};

const CANVAS_W = 640;
const CANVAS_H = 220;

export default function Catatan({ open, onClose, strokes, onStrokesChange, text, onTextChange }: CatatanProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef<boolean>(false);
  const strokesRef = useRef<Coretan[]>(strokes);

  useEffect(() => {
    strokesRef.current = strokes;
  }, [strokes]);

  // Redraw all strokes whenever the sheet opens or strokes change.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !open) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.strokeStyle = "#1e3a8a";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const stroke of strokesRef.current) {
      if (stroke.length === 0) continue;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      for (let i = 1; i < stroke.length; i += 1) {
        ctx.lineTo(stroke[i].x, stroke[i].y);
      }
      ctx.stroke();
    }
  }, [open, strokes]);

  if (!open) return null;

  const pointFromEvent = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = true;
    (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
    onStrokesChange([...strokesRef.current, [pointFromEvent(e)]]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const current = strokesRef.current;
    if (current.length === 0) return;
    const last = current[current.length - 1];
    const next = [...current.slice(0, -1), [...last, pointFromEvent(e)]];
    onStrokesChange(next);
  };

  const stopDrawing = () => {
    drawingRef.current = false;
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center" role="dialog" aria-modal="true" aria-label="Catatan">
      <div className="absolute inset-0 bg-navy/50" onMouseDown={onClose} aria-hidden="true" />
      <div className="page-enter relative max-h-[80dvh] w-full max-w-[760px] overflow-y-auto rounded-t-3xl border-2 border-navy bg-[rgba(255,255,255,0.88)] shadow-[0_8px_0_0_#1e3a8a]">
        <div className="p-4 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-navy sm:text-xl">Catatan</h2>
            <button
              type="button"
              onClick={onClose}
              className="press-anim inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-navy bg-white px-4 py-2 text-sm font-semibold text-navy"
            >
              <Image src="/ui/ikon-tutup.webp" alt="" width={20} height={20} className="h-5 w-5" />
              <span>Tutup</span>
            </button>
          </div>

          <p className="mt-2 text-sm font-medium text-navy/80">Gambar coretanmu di sini.</p>
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            className="mt-3 w-full cursor-crosshair touch-none rounded-2xl border-2 border-dashed border-navy/30 bg-[#f8fafc]"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={stopDrawing}
            onPointerLeave={stopDrawing}
            onPointerCancel={stopDrawing}
          />
          <button
            type="button"
            onClick={() => onStrokesChange([])}
            className="press-anim mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-navy bg-white px-4 py-2 text-sm font-semibold text-navy"
          >
            <Image src="/ui/ikon-hapus.webp" alt="" width={20} height={20} className="h-5 w-5" />
            <span>Hapus coretan</span>
          </button>

          <label className="mt-5 block">
            <span className="mb-1.5 block text-sm font-semibold text-navy">Tulis catatanmu</span>
            <textarea
              value={text}
              onChange={(e) => onTextChange(e.target.value)}
              rows={4}
              placeholder="Tulis hal penting di sini…"
              className="w-full rounded-2xl border-2 border-navy/30 bg-white px-4 py-3 text-sm text-navy outline-none placeholder:text-navy/50 focus:border-blue"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
