"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { logout } from "@/lib/auth";

type Step = "confirm" | "sure";

export default function LogoutConfirm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("confirm");

  useEffect(() => {
    const handleRequest = () => {
      setStep("confirm");
      setOpen(true);
    };

    window.addEventListener("statix:request-logout", handleRequest);
    return () => {
      window.removeEventListener("statix:request-logout", handleRequest);
    };
  }, []);

  const close = () => {
    window.sessionStorage.removeItem("statix:after-logout");
    setOpen(false);
    setStep("confirm");
  };

  const handleYes = () => {
    logout();
    close();
    router.push("/");
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-navy/45 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Konfirmasi keluar"
    >
      <div className="w-full max-w-sm rounded-3xl border-2 border-navy bg-white/85 p-6 shadow-[0_8px_0_0_#1e3a8a]">
        {step === "confirm" ? (
          <>
            <h2 className="text-xl font-bold text-navy">Keluar dari Statix?</h2>
            <p className="mt-2 text-sm leading-relaxed text-navy/80">
              Kamu bisa masuk lagi kapan saja.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={close}
                className="press-anim flex-1 rounded-full border-2 border-navy bg-white px-4 py-3 text-sm font-semibold text-navy"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => setStep("sure")}
                className="press-anim flex-1 rounded-full bg-red px-4 py-3 text-sm font-semibold text-white"
              >
                Lanjut
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-xl font-bold text-navy">Yakin sekali?</h2>
            <p className="mt-2 text-sm leading-relaxed text-navy/80">
              Sesi kamu akan diakhiri dan kamu kembali ke layar awal.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={close}
                className="press-anim flex-1 rounded-full border-2 border-navy bg-white px-4 py-3 text-sm font-semibold text-navy"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleYes}
                className="press-anim flex-1 rounded-full bg-red px-4 py-3 text-sm font-semibold text-white"
              >
                Ya, keluar
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
