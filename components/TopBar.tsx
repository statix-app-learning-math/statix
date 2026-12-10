"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getSession, requestLogout, type Session } from "@/lib/auth";
import { isMasterSoundOn, setMasterSound } from "@/lib/music";

export default function TopBar() {
  const [session, setSession] = useState<Session | null>(null);
  const [mounted, setMounted] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [highlighted, setHighlighted] = useState(false);

  useEffect(() => {
    const sync = () => {
      setSession(getSession());
      setMounted(true);
      setSoundOn(isMasterSoundOn());
    };

    const onHighlight = (e: Event) => {
      const ce = e as CustomEvent<{ key: string; active: boolean }>;
      if (ce.detail.key === "akun") setHighlighted(ce.detail.active);
    };

    queueMicrotask(sync);
    window.addEventListener("statix:session-change", sync);
    window.addEventListener("statix:sfx-change", sync);
    window.addEventListener("statix:volume-change", sync);
    window.addEventListener("statix:tutorial-highlight", onHighlight);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener("statix:session-change", sync);
      window.removeEventListener("statix:sfx-change", sync);
      window.removeEventListener("statix:volume-change", sync);
      window.removeEventListener("statix:tutorial-highlight", onHighlight);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const displayName = session ? session.user : "Tamu";
  const isLoggedIn = mounted && session !== null;

  const toggleSound = () => {
    const next = !isMasterSoundOn();
    setMasterSound(next);
    setSoundOn(next);
  };

  const openAccountPanel = () => {
    window.dispatchEvent(new Event("statix:account-panel-open"));
  };

  return (
    <header className="w-full border-b-4 border-navy bg-card">
      <div className="mx-auto flex w-full max-w-[1120px] items-center justify-between gap-3 px-3 py-3 sm:px-5 sm:py-4">
        <Link href="/" className="flex min-w-0 items-center gap-2 press-anim">
          <Image
            src="/logo/logo-horizontal.webp"
            alt="Statix"
            width={160}
            height={48}
            className="h-9 w-auto sm:h-10"
            sizes="160px"
          />
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={toggleSound}
            data-sfx="none"
            className="press-anim inline-flex min-h-11 items-center rounded-full border-2 border-navy bg-white px-3 py-2 text-xs font-semibold text-navy sm:text-sm"
            aria-pressed={soundOn}
            aria-label={soundOn ? "Matikan suara" : "Nyalakan suara"}
          >
            {soundOn ? "Suara nyala" : "Suara mati"}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={openAccountPanel}
              data-tutorial="akun"
              className={`press-anim flex min-h-11 min-w-0 items-center gap-2 rounded-full ${highlighted ? "border-4 border-yellow" : "border-2 border-navy"} bg-white px-3 py-2 text-navy`}
              aria-label="Buka Profil User"
            >
              <Image
                src="/ui/ikon-akun.webp"
                alt=""
                width={24}
                height={24}
                className="h-5 w-5 sm:h-6 sm:w-6"
              />
              <span className="max-w-[72px] truncate text-sm font-semibold sm:max-w-[160px]">
                {displayName}
              </span>
            </button>
            {highlighted ? (
              <div className="pointer-events-none absolute top-full left-1/2 -translate-x-1/2 z-[40] mt-1 rounded-full bg-yellow px-2 py-0.5 text-[10px] font-bold text-navy whitespace-nowrap">
                Di sini
              </div>
            ) : null}
          </div>

          {isLoggedIn ? (
            <button
              type="button"
              onClick={requestLogout}
              className="press-anim inline-flex min-h-11 items-center gap-2 rounded-full bg-red px-3 py-2 text-sm font-semibold text-white sm:px-4"
              aria-label="Keluar"
            >
              <Image src="/ui/ikon-logout.webp" alt="" width={20} height={20} className="h-5 w-5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          ) : (
            <Link
              href="/"
              className="press-anim inline-flex min-h-11 items-center gap-2 rounded-full bg-blue px-4 py-2 text-sm font-semibold text-white"
            >
              <span>Masuk</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
