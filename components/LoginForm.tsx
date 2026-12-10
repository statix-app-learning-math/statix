"use client";

import Image from "next/image";
import { useState } from "react";
import { login, registerUser } from "@/lib/auth";
import { playCorrect, playWrong } from "@/lib/sfx";

type LoginFormProps = {
  onBack: () => void;
  onSuccess: () => void;
  initialMode?: "login" | "register";
};

type Mode = "login" | "register";

export default function LoginForm({ onBack, onSuccess, initialMode = "login" }: LoginFormProps) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  const switchMode = (nextMode: Mode) => {
    setMode(nextMode);
    setError("");
    setPassword("");
    setShowPassword(false);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const trimmedUsername = username.trim();
    setError("");

    if (mode === "register") {
      if (!/^[A-Za-z0-9_]{3,20}$/.test(trimmedUsername)) {
        setError("Username hanya boleh huruf, angka, dan garis bawah (3 sampai 20 karakter)");
        setShakeKey((prev) => prev + 1);
        return;
      }
      if (password.length < 6) {
        setError("Password minimal 6 karakter");
        setShakeKey((prev) => prev + 1);
        return;
      }
    }

    setIsSubmitting(true);
    const result =
      mode === "login"
        ? await login(trimmedUsername, password)
        : await registerUser(trimmedUsername, password);

    if (result.ok) {
      playCorrect();
      onSuccess();
      return;
    }

    playWrong();
    setError(result.message ?? "Username atau password salah");
    setShakeKey((prev) => prev + 1);
    setIsSubmitting(false);
  };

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

      <div className="page-enter relative z-10 w-full max-w-md lg:max-w-[480px]">
        <div className="rounded-3xl border-2 border-navy bg-white/85 p-4 shadow-[0_8px_0_0_#1e3a8a] sm:p-6 lg:p-8">
          <button
            type="button"
            onClick={onBack}
            className="press-anim mb-4 inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-navy bg-white px-3 py-2 text-sm font-semibold text-navy"
          >
            <Image
              src="/ui/ikon-kembali.webp"
              alt=""
              width={20}
              height={20}
              className="h-5 w-5"
            />
            <span>Kembali</span>
          </button>

          <div className="mb-6">
            <h1 className="text-2xl font-bold text-navy lg:text-[28px]">
              {mode === "login" ? "Masuk ke Statix" : "Daftar akun Statix"}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-navy/80 lg:text-base">
              {mode === "login"
                ? "Masuk dengan akun yang sudah kamu daftarkan."
                : "Buat akun baru dengan username dan password."}
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="username"
                className="mb-2 block text-sm font-semibold text-navy lg:text-base"
              >
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="min-h-12 w-full rounded-xl border-2 border-navy/30 bg-white px-4 py-3 text-sm text-navy outline-none transition focus:border-blue lg:text-base"
                placeholder="Masukkan username"
                required
              />
              {mode === "register" ? (
                <p className="mt-1 text-xs text-navy/70">
                  3-20 karakter, huruf, angka, atau garis bawah.
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-navy lg:text-base"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="min-h-12 w-full rounded-xl border-2 border-navy/30 bg-white px-4 py-3 pr-12 text-sm text-navy outline-none transition focus:border-blue lg:text-base"
                  placeholder="Masukkan password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="press-anim absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2"
                  aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                  aria-pressed={showPassword}
                >
                  <Image
                    src="/ui/ikon-lihat.webp"
                    alt=""
                    width={24}
                    height={24}
                    className={`h-6 w-6 ${showPassword ? "opacity-100" : "opacity-60"}`}
                  />
                </button>
              </div>
              {mode === "register" ? (
                <p className="mt-1 text-xs text-navy/70">Minimal 6 karakter.</p>
              ) : null}
            </div>

            {error ? (
              <div
                key={shakeKey}
                className="shake rounded-xl border border-red/30 bg-red/10 px-4 py-3 text-sm font-medium text-red"
                role="alert"
              >
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className="press-anim min-h-12 w-full rounded-2xl bg-blue px-6 py-3.5 text-base font-bold text-white shadow-[0_5px_0_0_#1e3a8a] disabled:cursor-not-allowed disabled:opacity-70 lg:min-h-[52px]"
            >
              {isSubmitting
                ? "Memproses..."
                : mode === "login"
                  ? "Masuk"
                  : "Daftar"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-navy/80">
            {mode === "login" ? (
              <>
                Belum punya akun?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("register")}
                  className="font-semibold text-blue underline underline-offset-2"
                >
                  Daftar
                </button>
              </>
            ) : (
              <>
                Sudah punya akun?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="font-semibold text-blue underline underline-offset-2"
                >
                  Masuk
                </button>
              </>
            )}
          </p>
        </div>
      </div>

      <style jsx>{`
        .shake {
          animation: shake 0.28s ease-in-out;
        }

        @keyframes shake {
          0%,
          100% {
            transform: translateX(0);
          }
          20% {
            transform: translateX(-6px);
          }
          40% {
            transform: translateX(6px);
          }
          60% {
            transform: translateX(-4px);
          }
          80% {
            transform: translateX(4px);
          }
        }
      `}</style>
    </div>
  );
}
