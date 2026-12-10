"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import MenuCard from "@/components/MenuCard";
import PemanduBubble from "@/components/PemanduBubble";
import { setTutorialDone } from "@/lib/auth";
import { getCharacter, type CharacterId } from "@/lib/characters";

export type MenuTargetKey =
  | "profil"
  | "materi"
  | "lkpd"
  | "contoh-soal"
  | "mini-game"
  | "about"
  | "akun";

export type MenuTarget = {
  label: string;
  dataTutorial: MenuTargetKey;
};

export const MENU_TARGETS: Record<MenuTargetKey, MenuTarget> = {
  profil: { label: "Profil", dataTutorial: "profil" },
  materi: { label: "Materi", dataTutorial: "materi" },
  lkpd: { label: "LKPD", dataTutorial: "lkpd" },
  "contoh-soal": { label: "Contoh Soal", dataTutorial: "contoh-soal" },
  "mini-game": { label: "Mini Game", dataTutorial: "mini-game" },
  about: { label: "About", dataTutorial: "about" },
  akun: { label: "Profil User", dataTutorial: "akun" },
};

type Slide = {
  character: CharacterId;
  text: string;
  targets: MenuTargetKey[];
};

const galih = getCharacter("galih");
const wahyu = getCharacter("wahyu");
const sekar = getCharacter("sekar");
const ratri = getCharacter("ratri");

const SLIDES: Slide[] = [
  {
    character: galih.id,
    text: `${galih.sapaan} Statix membantu kamu belajar statistika dengan langkah yang jelas dan mudah diikuti.`,
    targets: [],
  },
  {
    character: galih.id,
    text: "Enam kartu menu ini adalah peta aplikasi Statix. Dari sini, kamu bisa memilih bagian yang ingin dipelajari, monggo.",
    targets: [],
  },
  {
    character: ratri.id,
    text: "Perhatikan sorotan pada kartu tujuan. Tombol Kembali untuk balik, Lanjut untuk maju, dan Lewati untuk melewati panduan ini.",
    targets: [],
  },
  {
    character: wahyu.id,
    text: "Menu Profil berisi identitas siswa dan dosen pembimbing. Bagian ini membantu kamu mengenal siapa yang berada di balik pembelajaran Statix.",
    targets: ["profil"],
  },
  {
    character: wahyu.id,
    text: "Di Materi, kamu bisa mempelajari pemusatan data dan penyebaran data. LKPD berisi lembar kerja untuk latihan mandiri. Contoh Soal berisi soal beserta pembahasannya.",
    targets: ["materi", "lkpd", "contoh-soal"],
  },
  {
    character: sekar.id,
    text: "Mini Game mengajarkan kurva skewness dalam 8 langkah: memasukkan mean, median, modus, dan simpangan baku; menghitung K; menentukan K positif, negatif, atau nol; menggambar kurva; lalu menempatkan mean, median, dan modus.",
    targets: ["mini-game"],
  },
  {
    character: sekar.id,
    text: "Pengaturan suara ada di Profil User pada pojok kanan atas. Tombol Suara nyala/mati bisa mematikan semua suara saat kamu butuh suasana tenang.",
    targets: ["akun"],
  },
  {
    character: ratri.id,
    text: "Menu About menjelaskan fungsi menu dan cara mendaftar atau masuk. Di sana kamu juga bisa mengenal para pemandu belajar.",
    targets: ["about"],
  },
  {
    character: galih.id,
    text: "Panduan sudah selesai. Kamu bisa mulai dari Mini Game agar belajar kurva skewness terasa lebih nyata, monggo.",
    targets: [],
  },
];

const TARGET_ORDER: MenuTargetKey[] = ["profil", "materi", "lkpd", "contoh-soal", "mini-game", "about"];

const MENU_ICONS: Record<Exclude<MenuTargetKey, "akun">, string> = {
  profil: "/ui/ikon-profil.webp",
  materi: "/ui/ikon-materi.webp",
  lkpd: "/ui/ikon-lkpd.webp",
  "contoh-soal": "/ui/ikon-contoh-soal.webp",
  "mini-game": "/ui/ikon-mini-game.webp",
  about: "/ui/ikon-about.webp",
};

type TutorialProps = { onDone: () => void; };

export default function Tutorial({ onDone }: TutorialProps) {
  const [index, setIndex] = useState(0);
  const [showMapMobile, setShowMapMobile] = useState(false);
  const [showSkipConfirm, setShowSkipConfirm] = useState(false);
  const bubbleRef = useRef<HTMLDivElement | null>(null);

  const slide = SLIDES[index];
  const isFirst = index === 0;
  const isLast = index === SLIDES.length - 1;

  // Tell TopBar (akun chip) which target is highlighted, if any.
  useEffect(() => {
    const targetKey = slide.targets[0];
    if (targetKey) {
      window.dispatchEvent(new CustomEvent("statix:tutorial-highlight", { detail: { key: targetKey, active: true } }));
    }
    return () => {
      if (targetKey) {
        window.dispatchEvent(new CustomEvent("statix:tutorial-highlight", { detail: { key: targetKey, active: false } }));
      }
    };
  }, [slide.targets]);

  const handleNext = () => {
    if (isLast) { setTutorialDone(); onDone(); return; }
    setIndex((prev) => prev + 1);
  };
  const handleBack = () => { if (!isFirst) setIndex((prev) => prev - 1); };
  const confirmSkip = () => { setTutorialDone(); onDone(); };

  return (
    <div className="relative flex min-h-full flex-1 items-center justify-center overflow-x-hidden px-4 py-6 sm:py-8">
      <Image src="/bg/bg-menu.webp" alt="Latar menu Statix" fill className="object-cover" priority sizes="100vw" />
      <div className="absolute inset-0 image-overlay" />

      <div className="page-enter relative z-10 flex w-full max-w-[880px] flex-col gap-4 lg:max-w-[1120px]">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold tracking-wide text-navy sm:text-4xl lg:text-5xl">Panduan awal Statix</h1>
          <p className="mt-2 text-sm font-medium text-navy/85 sm:text-base lg:text-lg">Langkah {index + 1} dari {SLIDES.length}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-[1.1fr_0.9fr] sm:items-start">
          <div key={`slide-${index}`} className="slide-in rounded-3xl border-2 border-navy bg-white/85 p-4 shadow-[0_8px_0_0_#1e3a8a] sm:p-5 lg:p-6">
            <div className="mb-3 flex justify-end">
              <button type="button" onClick={() => setShowSkipConfirm(true)} className="press-anim inline-flex min-h-11 items-center rounded-full border-2 border-navy/30 bg-[#eef4ff] px-4 py-2 text-sm font-semibold text-navy">
                Lewati
              </button>
            </div>

            <div ref={bubbleRef}>
              <PemanduBubble key={`bubble-${index}`} character={slide.character} text={slide.text} />
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <button type="button" onClick={handleBack} disabled={isFirst}
                className="press-anim inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-navy bg-white px-4 py-2 text-sm font-semibold text-navy disabled:cursor-not-allowed disabled:opacity-50 lg:min-h-[52px] lg:text-base">
                <Image src="/ui/ikon-kembali.webp" alt="" width={20} height={20} className="h-5 w-5" />
                <span>Kembali</span>
              </button>
              <button type="button" onClick={handleNext}
                className="press-anim inline-flex min-h-12 items-center gap-2 rounded-full bg-blue px-5 py-2.5 text-sm font-semibold text-white lg:min-h-[52px] lg:text-base">
                <span>{isLast ? "Selesai" : "Lanjut"}</span>
              </button>
            </div>

            <button type="button" onClick={() => setShowMapMobile((prev) => !prev)}
              className="press-anim mt-4 inline-flex min-h-11 items-center rounded-full border-2 border-navy/30 bg-[#eef4ff] px-4 py-2 text-sm font-semibold text-navy sm:hidden">
              {showMapMobile ? "Sembunyikan peta menu" : "Lihat peta menu"}
            </button>
          </div>

          <div className={`${showMapMobile ? "block" : "hidden"} rounded-3xl border-2 border-navy bg-white/85 p-4 shadow-[0_8px_0_0_#1e3a8a] sm:block sm:p-5`}>
            <p className="mb-3 text-base font-bold text-navy lg:text-lg">Peta menu utama</p>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {TARGET_ORDER.map((key) => {
                const target = MENU_TARGETS[key];
                const isActive = slide.targets.includes(key);
                return (
                  <div key={key}>
                    <div className="relative">
                      <div className={isActive ? "target-glow rounded-2xl" : "rounded-2xl"}>
                        <MenuCard
                          label={target.label}
                          icon={MENU_ICONS[key as Exclude<MenuTargetKey, "akun">]}
                          size="small"
                          highlighted={isActive}
                          dataTutorial={key}
                        />
                      </div>
                      {isActive ? (
                        <div className="pointer-events-none absolute bottom-2 right-2 z-10 rounded-full bg-yellow px-2 py-0.5 text-[10px] font-bold text-navy">
                          Di sini
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-navy/75 sm:text-sm">Kartu kuning menunjukkan bagian yang sedang dijelaskan.</p>
          </div>
        </div>
      </div>

      {showSkipConfirm ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-navy/45 px-4" role="dialog" aria-modal="true" aria-label="Konfirmasi lewati tutorial">
          <div className="w-full max-w-sm rounded-3xl border-2 border-navy bg-white/95 p-6 shadow-[0_8px_0_0_#1e3a8a]">
            <h2 className="text-xl font-bold text-navy">Anda yakin ingin melewati tutorial?</h2>
            <p className="mt-2 text-sm leading-relaxed text-navy/80">Kamu bisa melihat panduan ini lagi dari halaman About.</p>
            <div className="mt-6 flex gap-3">
              <button type="button" onClick={() => setShowSkipConfirm(false)} className="press-anim min-h-11 flex-1 rounded-full border-2 border-navy bg-white px-4 py-3 text-sm font-semibold text-navy">Batal</button>
              <button type="button" onClick={confirmSkip} className="press-anim min-h-11 flex-1 rounded-full bg-blue px-4 py-3 text-sm font-semibold text-white">Ya, lewati</button>
            </div>
          </div>
        </div>
      ) : null}

      <style jsx>{`
        .slide-in { animation: slide-in 300ms ease-out; }
        @keyframes slide-in {
          from { opacity: 0; transform: translateX(24px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .target-glow :global(button), .target-glow :global(a) {
          border-width: 4px !important;
          border-color: #facc15 !important;
          animation: highlight-fade 200ms ease-out forwards;
        }
        @keyframes highlight-fade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          .slide-in, .target-glow :global(button), .target-glow :global(a) {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
