"use client";

import { useEffect, useRef, useState } from "react";
import { S, clampK, formatStat } from "@/lib/stat";

export type KurvaMode = "k" | "static" | "lines";

export type LinePositions = {
  mean: number;
  median: number;
  modus: number;
};

const W = 640;
const H = 384;
const PLOT_L = 56;
const PLOT_R = 604;
const BASELINE = 280;
const TOP = 30;
const X_MAX = 14;
const K_TRACK_Y = 340;

function snapK(k: number): number {
  const snapped = Math.round(clampK(k) * 100) / 100;
  return snapped === 0 ? 0 : snapped;
}

function formatK(k: number): string {
  return formatStat(snapK(k), 2);
}

function kToPx(k: number): number {
  return PLOT_L + ((snapK(k) + 0.6) / 1.2) * (PLOT_R - PLOT_L);
}

function xToPx(x: number): number {
  return PLOT_L + (x / X_MAX) * (PLOT_R - PLOT_L);
}

function pxToX(px: number): number {
  const x = ((px - PLOT_L) / (PLOT_R - PLOT_L)) * X_MAX;
  return Math.min(X_MAX, Math.max(0, x));
}

function curvePeakX(k: number): number {
  return 7 + (clampK(k) / 0.6) * 3.5;
}

function curveHeight(x: number, k: number): number {
  const kc = clampK(k);
  const cv = curvePeakX(kc);
  const sL = S * (1 - 0.8 * kc);
  const sR = S * (1 + 0.8 * kc);
  const spread = x < cv ? sL : sR;
  const exponent = -((x - cv) * (x - cv)) / (2 * spread * spread);
  return Math.exp(exponent);
}

function curveY(x: number, k: number): number {
  return BASELINE - curveHeight(x, k) * (BASELINE - TOP);
}

function buildCurvePath(k: number): string {
  const parts: string[] = [];
  for (let x = 0; x <= X_MAX + 0.001; x += 0.14) {
    const px = xToPx(x);
    const py = curveY(x, k);
    parts.push(`${parts.length === 0 ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)}`);
  }
  return parts.join(" ");
}

type DragTarget = "k" | "mean" | "median" | "modus" | null;

type KurvaProps = {
  mode: KurvaMode;
  kValue: number;
  userK?: number;
  onKChange?: (k: number) => void;
  lines?: LinePositions;
  onLinesChange?: (lines: LinePositions) => void;
};

const LINE_DEFS: { key: keyof LinePositions; label: string; color: string }[] = [
  { key: "mean", label: "Mean", color: "#2563eb" },
  { key: "median", label: "Median", color: "#dc2626" },
  { key: "modus", label: "Modus", color: "#16a34a" },
];

export default function Kurva({ mode, kValue, userK, onKChange, lines, onLinesChange }: KurvaProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState<DragTarget>(null);

  const displayK = mode === "k" ? (userK ?? 0) : kValue;
  const curvePath = buildCurvePath(displayK);
  const ticks = [0, 2, 4, 6, 8, 10, 12, 14];

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: PointerEvent) => {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const px = (e.clientX - rect.left) * (W / rect.width);
      if (dragging === "k") {
        const fraction = Math.min(1, Math.max(0, (px - PLOT_L) / (PLOT_R - PLOT_L)));
        onKChange?.(snapK(-0.6 + fraction * 1.2));
      } else if (lines && onLinesChange) {
        onLinesChange({ ...lines, [dragging]: pxToX(px) });
      }
    };
    const onUp = () => {
      setDragging(null);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [dragging, lines, onKChange, onLinesChange]);

  const snappedK = snapK(userK ?? 0);
  const handleKx = kToPx(snappedK);
  const pillW = 112;
  const pillX = Math.min(W - pillW - 4, Math.max(4, handleKx - pillW / 2));
  const kTicks = Array.from({ length: 25 }, (_, i) => -0.6 + i * 0.05);
  const kMajorTicks = [-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6];

  const beginDragK = (e: React.PointerEvent) => {
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    setDragging("k");
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const px = (e.clientX - rect.left) * (W / rect.width);
    const fraction = Math.min(1, Math.max(0, (px - PLOT_L) / (PLOT_R - PLOT_L)));
    onKChange?.(snapK(-0.6 + fraction * 1.2));
  };

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      className="w-full touch-none select-none"
      role="img"
      aria-label="Kurva distribusi data"
    >
      {/* Y axis */}
      <line x1={PLOT_L} y1={BASELINE} x2={PLOT_L} y2={TOP} stroke="#1e3a8a" strokeWidth="3" />
      <polygon points={`${PLOT_L},${TOP - 10} ${PLOT_L - 6},${TOP + 4} ${PLOT_L + 6},${TOP + 4}`} fill="#1e3a8a" />
      <text x={PLOT_L - 8} y={TOP - 14} textAnchor="middle" fontSize="15" fontWeight="700" fill="#1e3a8a">
        Frekuensi
      </text>

      {/* X axis */}
      <line x1={PLOT_L} y1={BASELINE} x2={PLOT_R} y2={BASELINE} stroke="#1e3a8a" strokeWidth="3" />
      <polygon points={`${PLOT_R + 10},${BASELINE} ${PLOT_R - 4},${BASELINE - 6} ${PLOT_R - 4},${BASELINE + 6}`} fill="#1e3a8a" />
      <text x={PLOT_R + 4} y={BASELINE + 24} fontSize="15" fontWeight="700" fill="#1e3a8a">
        X
      </text>
      {ticks.map((tick) => (
        <text
          key={tick}
          x={xToPx(tick)}
          y={BASELINE + 20}
          textAnchor="middle"
          fontSize="13"
          fontWeight="600"
          fill="#1e3a8a"
        >
          {tick}
        </text>
      ))}

      {/* Curve */}
      <path d={curvePath} fill="none" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />

      {/* Draggable vertical lines (mean/median/modus) */}
      {mode === "lines" && lines
        ? LINE_DEFS.map((def) => {
            const x = lines[def.key];
            const px = xToPx(x);
            const topY = curveY(x, kValue);
            return (
              <g key={def.key}>
                <line
                  x1={px}
                  y1={BASELINE}
                  x2={px}
                  y2={topY}
                  stroke={def.color}
                  strokeWidth="3"
                  strokeDasharray="7 6"
                />
                <line
                  x1={px}
                  y1={BASELINE}
                  x2={px}
                  y2={topY}
                  stroke="transparent"
                  strokeWidth="20"
                  style={{ cursor: "grab", touchAction: "none" }}
                  onPointerDown={(e) => { (e.currentTarget as Element).setPointerCapture?.(e.pointerId); setDragging(def.key); }}
                />
                <text x={px} y={Math.max(topY - 8, 18)} textAnchor="middle" fontSize="14" fontWeight="700" fill={def.color}>
                  {def.label}
                </text>
                <circle
                  cx={px}
                  cy={BASELINE}
                  r="11"
                  fill={def.color}
                  stroke="#1e3a8a"
                  strokeWidth="2"
                  style={{ cursor: "grab", touchAction: "none" }}
                  onPointerDown={(e) => { (e.currentTarget as Element).setPointerCapture?.(e.pointerId); setDragging(def.key); }}
                />
                <text x={px} y={BASELINE + 40} textAnchor="middle" fontSize="14" fontWeight="700" fill={def.color}>
                  {formatStat(x, 1)}
                </text>
              </g>
            );
          })
        : null}

      {/* K scale track (separate from the x-axis) */}
      {mode === "k" ? (
        <g>
          <line x1={PLOT_L} y1={K_TRACK_Y} x2={PLOT_R} y2={K_TRACK_Y} stroke="#1e3a8a" strokeWidth="4" strokeLinecap="round" />
          {kTicks.map((tick, i) => {
            const isMajor = i % 4 === 0;
            const isCenter = i === 12;
            const px = kToPx(tick);
            return (
              <line
                key={tick}
                x1={px}
                y1={K_TRACK_Y}
                x2={px}
                y2={K_TRACK_Y + (isCenter ? 13 : isMajor ? 11 : 7)}
                stroke="#1e3a8a"
                strokeWidth={isCenter ? 3.5 : isMajor ? 2.5 : 1.5}
              />
            );
          })}
          {kMajorTicks.map((tick) => (
            <text
              key={tick}
              x={kToPx(tick)}
              y={K_TRACK_Y + 28}
              textAnchor="middle"
              fontSize="13"
              fontWeight="600"
              fill="#1e3a8a"
            >
              {formatK(tick)}
            </text>
          ))}
          {/* fat invisible hit area over the whole track */}
          <line
            x1={PLOT_L}
            y1={K_TRACK_Y}
            x2={PLOT_R}
            y2={K_TRACK_Y}
            stroke="transparent"
            strokeWidth="28"
            style={{ cursor: "grab", touchAction: "none" }}
            onPointerDown={beginDragK}
            onPointerUp={() => setDragging(null)}
            onPointerCancel={() => setDragging(null)}
          />
          {/* readout pill above the handle */}
          <rect x={pillX} y={K_TRACK_Y - 38} width={pillW} height={26} rx={13} fill="#ffffff" stroke="#1e3a8a" strokeWidth="2" />
          <text x={pillX + pillW / 2} y={K_TRACK_Y - 20} textAnchor="middle" fontSize="15" fontWeight="800" fill="#1e3a8a">
            K = {formatK(snappedK)}
          </text>
          <line
            x1={handleKx}
            y1={K_TRACK_Y}
            x2={handleKx}
            y2={BASELINE + 6}
            stroke="#facc15"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <circle
            cx={handleKx}
            cy={K_TRACK_Y}
            r="16"
            fill="#facc15"
            stroke="#1e3a8a"
            strokeWidth="3"
            style={{ cursor: "grab", touchAction: "none" }}
            onPointerDown={beginDragK}
            onPointerUp={() => setDragging(null)}
            onPointerCancel={() => setDragging(null)}
          />
        </g>
      ) : null}
    </svg>
  );
}
