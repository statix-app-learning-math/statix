"use client";

import Image from "next/image";

type OpeningScreenProps = {
  onLoginClick: () => void;
  onGuestClick: () => void;
};

export default function OpeningScreen({
  onLoginClick,
  onGuestClick,
}: OpeningScreenProps) {
  return (
    <div className="relative flex min-h-full flex-1 items-center justify-center overflow-x-hidden px-4 py-8">
      <Image
        src="/bg/bg-login.webp"
        alt="Latar ruang kelas Statix"
        fill
        className="object-cover"
        priority
        sizes="100vw"
      />
      <div className="absolute inset-0 image-overlay" />

      <div className="page-enter relative z-10 flex w-full max-w-xl flex-col items-center gap-6 sm:gap-8 lg:max-w-[640px]">
        <div className="flex justify-center">
          <Image
            src="/logo/logo-horizontal.webp"
            alt="Statix"
            width={420}
            height={140}
            className="h-auto w-[240px] drop-shadow-md sm:w-[340px] lg:w-[420px]"
            sizes="(max-width: 640px) 240px, (max-width: 1024px) 340px, 420px"
          />
        </div>

        <div className="w-full rounded-3xl border-2 border-navy bg-white/85 p-4 shadow-[0_8px_0_0_#1e3a8a] sm:p-6 lg:p-8">
          <p className="mb-6 text-center text-base font-semibold text-navy sm:text-lg lg:text-xl">
            Belajar statistika dengan cara yang lebih seru.
          </p>

          <div className="flex flex-col gap-4">
            <button
              type="button"
              onClick={onLoginClick}
              className="press-anim min-h-12 w-full rounded-2xl bg-blue px-6 py-4 text-sm font-bold text-white shadow-[0_5px_0_0_#1e3a8a] sm:text-base lg:min-h-[52px] lg:text-lg"
            >
              Masuk dengan Username dan Password
            </button>

            <button
              type="button"
              onClick={onGuestClick}
              className="press-anim min-h-12 w-full rounded-2xl bg-yellow px-6 py-4 text-sm font-bold text-navy shadow-[0_5px_0_0_#1e3a8a] sm:text-base lg:min-h-[52px] lg:text-lg"
            >
              Masuk sebagai Tamu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
