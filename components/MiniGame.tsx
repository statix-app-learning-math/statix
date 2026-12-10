"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import Catatan, { type Coretan } from "@/components/Catatan";
import Kurva, { type LinePositions } from "@/components/Kurva";
import PemanduBubble from "@/components/PemanduBubble";
import SoalCerita from "@/components/SoalCerita";
import {
  FREKUENSI,
  K,
  K_CURVE_TOLERANCE,
  K_TOLERANCE,
  MEAN,
  MEDIAN,
  MODUS,
  NILAI,
  POSITION_TOLERANCE,
  S,
  TOLERANCE,
  formatStat,
  isClose,
} from "@/lib/stat";
import { playCorrect, playWrong } from "@/lib/sfx";
import type { CharacterId } from "@/lib/characters";

const STEP_TITLES: Record<number, string> = {
  1: "Masukkan Nilai",
  2: "Periksa Nilai",
  3: "Hitung K",
  4: "Periksa K",
  5: "Tanda K",
  6: "Gambar Kurva",
  7: "Kurva Sesuai",
  8: "Tempatkan Garis",
};

const STEP_CHARACTERS: Record<number, CharacterId> = {
  1: "galih",
  2: "galih",
  3: "wahyu",
  4: "wahyu",
  5: "sekar",
  6: "sekar",
  7: "ratri",
  8: "ratri",
};

const STEP_TEXTS: Record<number, string> = {
  1: "Masukkan mean, median, modus, dan simpangan baku dari perhitunganmu.",
  2: "Periksa hasilnya. Tanda benar berarti nilai kamu sudah tepat.",
  3: "Sekarang hitung K dari mean, modus, dan simpangan baku yang kamu masukkan.",
  4: "Periksa nilai K yang kamu hitung.",
  5: "Inilah tanda K dari perhitunganmu.",
  6: "Geser pegangan kuning sampai bentuk kurva sesuai dengan K yang kamu dapatkan.",
  7: "Kurva ini sudah sesuai dengan K. Perhatikan bentuk akhirnya.",
  8: "Geser ketiga garis ke posisi mean, median, dan modus pada kurva.",
};

type FieldKey = "mean" | "median" | "modus" | "s";
type Checks = Record<FieldKey, boolean>;

const FIELD_LABELS: Record<FieldKey, string> = {
  mean: "Mean",
  median: "Median",
  modus: "Modus",
  s: "Simpangan baku (s)",
};

function parseNum(value: string): number {
  const parsed = parseFloat(value.trim().replace(",", "."));
  return Number.isFinite(parsed) ? parsed : NaN;
}

function Feedback({ ok, children, shakeKey }: { ok: boolean; children: React.ReactNode; shakeKey?: string | number }) {
  return (
    <div
      key={shakeKey}
      className={`flex items-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-semibold ${ok ? "shake-ok border-green/40 bg-green/10 text-green" : "shake border-red/40 bg-red/10 text-red"}`}
      role="status"
    >
      <Image src={ok ? "/ui/ikon-benar.webp" : "/ui/ikon-salah.webp"} alt="" width={22} height={22} className="h-6 w-6 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

export default function MiniGame() {
  const [step, setStep] = useState(1);
  const [finished, setFinished] = useState(false);

  const [meanIn, setMeanIn] = useState("");
  const [medianIn, setMedianIn] = useState("");
  const [modusIn, setModusIn] = useState("");
  const [sIn, setSIn] = useState("");
  const [checks, setChecks] = useState<Checks | null>(null);

  const [kIn, setKIn] = useState("");
  const [kOk, setKOk] = useState<boolean | null>(null);

  const [userK, setUserK] = useState(0);
  const [kCurveOk, setKCurveOk] = useState<boolean | null>(null);
  const [kCurveAttempts, setKCurveAttempts] = useState(0);

  const [lines, setLines] = useState<LinePositions>({ mean: 5.2, median: 9.4, modus: 4.6 });
  const [lineWrong, setLineWrong] = useState<string[] | null>(null);

  const [soalOpen, setSoalOpen] = useState(false);
  const [catatanOpen, setCatatanOpen] = useState(false);
  const [strokes, setStrokes] = useState<Coretan[]>([]);
  const [notesText, setNotesText] = useState("");

  useEffect(() => {
    const openFirst = () => {
      try {
        if (!window.sessionStorage.getItem("statix:minigame-soal")) {
          setSoalOpen(true);
          window.sessionStorage.setItem("statix:minigame-soal", "seen");
        }
      } catch {
        setSoalOpen(true);
      }
    };
    queueMicrotask(openFirst);
  }, []);

  const allStep1Correct = checks !== null && Object.values(checks).every(Boolean);

  const submitStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    const result: Checks = {
      mean: isClose(parseNum(meanIn), MEAN, TOLERANCE),
      median: isClose(parseNum(medianIn), MEDIAN, TOLERANCE),
      modus: isClose(parseNum(modusIn), MODUS, TOLERANCE),
      s: isClose(parseNum(sIn), S, TOLERANCE),
    };
    setChecks(result);
    if (Object.values(result).every(Boolean)) playCorrect();
    else playWrong();
    setStep(2);
  };

  const submitStep3 = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = isClose(parseNum(kIn), K, K_TOLERANCE);
    setKOk(ok);
    if (ok) playCorrect();
    else playWrong();
    setStep(4);
  };

  const goToStep6 = () => {
    const v = parseNum(kIn);
    const snapped = Number.isNaN(v) ? 0 : Math.round(Math.min(0.6, Math.max(-0.6, v)) * 100) / 100;
    setUserK(snapped === 0 ? 0 : snapped);
    setStep(6);
  };

  const checkKurva = () => {
    const ok = Math.abs(userK - K) <= K_CURVE_TOLERANCE;
    setKCurveOk(ok);
    setKCurveAttempts((prev) => prev + 1);
    if (ok) playCorrect();
    else playWrong();
  };

  const checkLines = () => {
    const wrong: string[] = [];
    if (!isClose(lines.mean, MEAN, POSITION_TOLERANCE)) wrong.push("Mean");
    if (!isClose(lines.median, MEDIAN, POSITION_TOLERANCE)) wrong.push("Median");
    if (!isClose(lines.modus, MODUS, POSITION_TOLERANCE)) wrong.push("Modus");
    setLineWrong(wrong);
    if (wrong.length === 0) {
      playCorrect();
      setFinished(true);
    } else {
      playWrong();
    }
  };

  const resetGame = () => {
    setStep(1);
    setFinished(false);
    setMeanIn("");
    setMedianIn("");
    setModusIn("");
    setSIn("");
    setChecks(null);
    setKIn("");
    setKOk(null);
    setUserK(0);
    setKCurveOk(null);
    setKCurveAttempts(0);
    setLines({ mean: 5.2, median: 9.4, modus: 4.6 });
    setLineWrong(null);
  };

  const userKValue = parseNum(kIn);
  const kSignText = Number.isNaN(userKValue) ? "K POSITIF" : userKValue > 0.005 ? "K POSITIF" : userKValue < -0.005 ? "K NEGATIF" : "K NOL";
  const kTailText =
    kSignText === "K POSITIF"
      ? "Ekor kurva lebih panjang ke kanan."
      : kSignText === "K NEGATIF"
        ? "Ekor kurva lebih panjang ke kiri."
        : "Kurva simetris di kedua sisi.";

  const primaryBtn =
    "press-anim inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-blue px-6 py-3 text-sm font-semibold text-white lg:min-h-[52px] lg:text-base";
  const secondaryBtn =
    "press-anim inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-navy bg-white px-6 py-3 text-sm font-semibold text-navy lg:min-h-[52px] lg:text-base";
  const inputCls =
    "min-h-11 w-full rounded-xl border-2 border-navy/30 bg-white px-4 py-2.5 text-base text-navy outline-none focus:border-blue";

  const fieldValues: Record<FieldKey, { value: string; set: (v: string) => void }> = {
    mean: { value: meanIn, set: setMeanIn },
    median: { value: medianIn, set: setMedianIn },
    modus: { value: modusIn, set: setModusIn },
    s: { value: sIn, set: setSIn },
  };

  return (
    <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-4">
      {/* Header: back + progress */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="press-anim inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-navy bg-white px-4 py-2 text-sm font-semibold text-navy">
          <Image src="/ui/ikon-kembali.webp" alt="" width={20} height={20} className="h-5 w-5" />
          <span>Kembali</span>
        </Link>
        <div className="flex items-center gap-1.5" aria-label={`Langkah ${finished ? 8 : step} dari 8`}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
            const done = finished || n < step;
            const active = !finished && n === step;
            return (
              <span
                key={n}
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${active ? "bg-blue text-white" : done ? "bg-green text-white" : "border-2 border-navy/30 bg-white text-navy/70"}`}
              >
                {n}
              </span>
            );
          })}
        </div>
      </div>

      <div className="rounded-3xl border-2 border-navy bg-white/90 p-4 shadow-[0_8px_0_0_#1e3a8a] sm:p-6">
        {finished ? (
          <div className="flex flex-col items-center gap-4 py-2 text-center">
            <Image src="/ui/ikon-benar.webp" alt="" width={56} height={56} className="h-14 w-14" />
            <h1 className="text-2xl font-extrabold text-navy sm:text-3xl">Selesai. Kerja yang bagus.</h1>
            <dl className="grid w-full max-w-md grid-cols-2 gap-3 text-left">
              {[
                ["Mean", `≈ ${formatStat(MEAN)}`],
                ["Median", `= ${formatStat(MEDIAN, 0)}`],
                ["Modus", `= ${formatStat(MODUS, 0)}`],
                ["Simpangan baku", `≈ ${formatStat(S)}`],
                ["K", `≈ ${formatStat(K)}`],
                ["Bentuk kurva", "Distribusi positif dengan kurva hampir simetris."],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-navy/15 bg-[#f7f9ff] px-4 py-3">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-navy/60">{label}</dt>
                  <dd className="mt-1 text-base font-bold text-navy">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
              <button type="button" onClick={resetGame} className={primaryBtn}>
                Main lagi
              </button>
              <Link href="/" className={secondaryBtn}>
                Kembali ke Menu
              </Link>
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm font-semibold text-blue">
              Langkah {step} dari 8 — {STEP_TITLES[step]}
            </p>

            <div className="mg-bubble mt-3">
              <PemanduBubble key={`step-${step}`} character={STEP_CHARACTERS[step]} text={STEP_TEXTS[step]} />
            </div>

            <div className="mt-5">
              {step === 1 ? (
                <form onSubmit={submitStep1} className="flex flex-col gap-4">
                  <div className="flex flex-wrap gap-2">
                    {NILAI.map((nilai, index) => (
                      <span key={nilai} className="rounded-full border border-navy/25 bg-[#eef4ff] px-3 py-1 text-xs font-semibold text-navy">
                        Nilai {nilai}: {FREKUENSI[index]} siswa
                      </span>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {(Object.keys(FIELD_LABELS) as FieldKey[]).map((key) => (
                      <label key={key} className="block">
                        <span className="mb-1.5 block text-sm font-semibold text-navy">{FIELD_LABELS[key]}</span>
                        <input
                          type="text"
                          inputMode="decimal"
                          value={fieldValues[key].value}
                          onChange={(e) => fieldValues[key].set(e.target.value)}
                          className={inputCls}
                          placeholder="0,00"
                          required
                        />
                      </label>
                    ))}
                  </div>
                  <button type="submit" className={`${primaryBtn} self-end`}>
                    Periksa
                  </button>
                </form>
              ) : null}

              {step === 2 ? (
                <div className="flex flex-col gap-4">
                  <ul className="space-y-2">
                    {(Object.keys(FIELD_LABELS) as FieldKey[]).map((key) => {
                      const ok = checks?.[key] ?? false;
                      return (
                        <li key={key} className="flex items-center justify-between gap-3 rounded-2xl border border-navy/15 bg-[#f7f9ff] px-4 py-3">
                          <span className="text-sm font-semibold text-navy">
                            {FIELD_LABELS[key]}: {fieldValues[key].value || "—"}
                          </span>
                          <Image src={ok ? "/ui/ikon-benar.webp" : "/ui/ikon-salah.webp"} alt={ok ? "Benar" : "Belum benar"} width={24} height={24} className="h-6 w-6 shrink-0" />
                        </li>
                      );
                    })}
                  </ul>
                  {allStep1Correct ? (
                    <>
                      <Feedback ok>Nilai kamu sudah benar semua.</Feedback>
                      <button type="button" onClick={() => setStep(3)} className={`${primaryBtn} self-end`}>
                        Lanjut
                      </button>
                    </>
                  ) : (
                    <>
                      <Feedback ok={false} shakeKey="step2">Ada nilai yang belum tepat. Silakan perbaiki.</Feedback>
                      <button type="button" onClick={() => setStep(1)} className={`${secondaryBtn} self-end`}>
                        Isi ulang
                      </button>
                    </>
                  )}
                </div>
              ) : null}

              {step === 3 ? (
                <form onSubmit={submitStep3} className="flex flex-col gap-4">
                  <div className="rounded-2xl border border-navy/15 bg-[#f7f9ff] px-4 py-4 text-center">
                    <p className="text-lg font-bold text-navy">K = (x̄ − Mo) ÷ s</p>
                    <p className="mt-1 text-sm text-navy/75">x̄ adalah mean, Mo adalah modus, dan s adalah simpangan baku.</p>
                  </div>
                  <label className="block max-w-xs">
                    <span className="mb-1.5 block text-sm font-semibold text-navy">Nilai K</span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={kIn}
                      onChange={(e) => setKIn(e.target.value)}
                      className={inputCls}
                      placeholder="0,00"
                      required
                    />
                  </label>
                  <button type="submit" className={`${primaryBtn} self-end`}>
                    Periksa
                  </button>
                </form>
              ) : null}

              {step === 4 ? (
                <div className="flex flex-col gap-4">
                  <p className="text-base text-navy">
                    K yang kamu masukkan: <strong>{kIn || "—"}</strong>
                  </p>
                  {kOk ? (
                    <>
                      <Feedback ok>Nilai K kamu sudah benar.</Feedback>
                      <button type="button" onClick={() => setStep(5)} className={`${primaryBtn} self-end`}>
                        Lanjut
                      </button>
                    </>
                  ) : (
                    <>
                      <Feedback ok={false} shakeKey="step4">Nilai K belum tepat. Silakan hitung ulang.</Feedback>
                      <button type="button" onClick={() => setStep(3)} className={`${secondaryBtn} self-end`}>
                        Hitung ulang
                      </button>
                    </>
                  )}
                </div>
              ) : null}

              {step === 5 ? (
                <div className="flex flex-col items-center gap-4 py-2 text-center">
                  <p className="rounded-full bg-yellow px-6 py-2 text-2xl font-extrabold tracking-wide text-navy">{kSignText}</p>
                  <p className="text-base text-navy">{kTailText}</p>
                  <button type="button" onClick={goToStep6} className={`${primaryBtn} self-end`}>
                    Lanjut
                  </button>
                </div>
              ) : null}

              {step === 6 ? (
                <div className="flex flex-col gap-4">
                  <div className="mx-auto w-full max-w-[720px]">
                    <Kurva mode="k" kValue={K} userK={userK} onKChange={setUserK} />
                  </div>
                  {kCurveOk === false ? (
                    <Feedback ok={false} shakeKey={kCurveAttempts}>Kurva belum sesuai dengan K. Geser pegangan kuningnya lagi.</Feedback>
                  ) : null}
                  {kCurveOk ? (
                    <>
                      <Feedback ok>Bentuk kurva sudah sesuai dengan K kamu.</Feedback>
                      <button type="button" onClick={() => setStep(7)} className={`${primaryBtn} self-end`}>
                        Lanjut
                      </button>
                    </>
                  ) : (
                    <button type="button" onClick={checkKurva} className={`${primaryBtn} self-end`}>
                      Periksa kurva
                    </button>
                  )}
                </div>
              ) : null}

              {step === 7 ? (
                <div className="flex flex-col gap-4">
                  <div className="mx-auto w-full max-w-[720px]">
                    <Kurva mode="static" kValue={K} />
                  </div>
                  <Feedback ok>Kurva sudah sesuai dengan K. Perhatikan posisi puncaknya.</Feedback>
                  <button type="button" onClick={() => setStep(8)} className={`${primaryBtn} self-end`}>
                    Lanjut
                  </button>
                </div>
              ) : null}

              {step === 8 ? (
                <div className="flex flex-col gap-4">
                  <div className="mx-auto w-full max-w-[720px]">
                    <Kurva mode="lines" kValue={K} lines={lines} onLinesChange={setLines} />
                  </div>
                  {lineWrong !== null && lineWrong.length > 0 ? (
                    <Feedback ok={false} shakeKey={lineWrong.join(",")}>
                      Pindahkan garis {lineWrong.join(" dan ")} ke posisi yang tepat.
                    </Feedback>
                  ) : null}
                  <button type="button" onClick={checkLines} className={`${primaryBtn} self-end`}>
                    Periksa posisi
                  </button>
                </div>
              ) : null}
            </div>
          </>
        )}
      </div>

      {/* Floating Soal Cerita + Catatan buttons */}
      <div className="fixed right-3 bottom-3 z-[60] flex flex-col gap-2 sm:right-5 sm:bottom-5">
        <button
          type="button"
          onClick={() => setSoalOpen(true)}
          className="press-anim inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-navy bg-yellow px-4 py-2 text-xs font-bold text-navy shadow-[0_4px_0_0_#1e3a8a] sm:text-sm"
        >
          <Image src="/ui/ikon-catatan.webp" alt="" width={20} height={20} className="h-5 w-5" />
          <span>Soal Cerita</span>
        </button>
        <button
          type="button"
          onClick={() => setCatatanOpen(true)}
          className="press-anim inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-navy bg-white px-4 py-2 text-xs font-bold text-navy shadow-[0_4px_0_0_#1e3a8a] sm:text-sm"
        >
          <Image src="/ui/ikon-edit.webp" alt="" width={20} height={20} className="h-5 w-5" />
          <span>Catatan</span>
        </button>
      </div>

      <SoalCerita open={soalOpen} onClose={() => setSoalOpen(false)} />
      <Catatan
        open={catatanOpen}
        onClose={() => setCatatanOpen(false)}
        strokes={strokes}
        onStrokesChange={setStrokes}
        text={notesText}
        onTextChange={setNotesText}
      />

      <style jsx>{`
        .shake {
          animation: mg-shake 300ms ease-in-out;
        }
        @keyframes mg-shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        @media (orientation: landscape) and (max-height: 520px) {
          .mg-bubble :global(img) {
            height: 76px !important;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .shake {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
