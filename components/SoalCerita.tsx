"use client";

export const SOAL_CERITA_TEXT =
  "Guru mencatat nilai ulangan matematika 45 siswa di kelas 9B. Ada 2 siswa mendapat nilai 4, 5 siswa mendapat nilai 5, 8 siswa mendapat nilai 6, 12 siswa mendapat nilai 7, 9 siswa mendapat nilai 8, 6 siswa mendapat nilai 9, dan 3 siswa mendapat nilai 10. Tentukan mean, median, modus, dan simpangan baku, lalu tentukan bentuk kurvanya.";

type SoalCeritaProps = {
  open: boolean;
  onClose: () => void;
};

export default function SoalCerita({ open, onClose }: SoalCeritaProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-navy/50 px-4 py-4"
      role="dialog"
      aria-modal="true"
      aria-label="Soal Cerita"
    >
      <div className="page-enter w-full max-w-[560px] overflow-hidden rounded-3xl border-2 border-navy bg-white/85 shadow-[0_8px_0_0_#1e3a8a]">
        <div className="h-[6px] bg-yellow" aria-hidden="true" />
        <div className="p-5 sm:p-7">
          <h2 className="text-xl font-bold text-navy">Soal Cerita</h2>
          <p className="mt-3 text-sm leading-relaxed text-navy sm:text-base">{SOAL_CERITA_TEXT}</p>
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="press-anim inline-flex min-h-11 items-center rounded-full bg-navy px-5 py-2 text-sm font-semibold text-white"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
