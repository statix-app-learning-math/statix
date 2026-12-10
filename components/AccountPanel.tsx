"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { getSession, getCurrentAccount, requestLogout, updateProfile, changePassword, type Session } from "@/lib/auth";
import { getSettings, isMasterSoundOn, setMusicVolume, setSfxVolume } from "@/lib/music";

type Theme = "light" | "dark";

function readTheme(): Theme {
  if (typeof window === "undefined") return "light";
  return window.localStorage.getItem("statix:theme") === "dark" ? "dark" : "light";
}

function applyTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  window.localStorage.setItem("statix:theme", theme);
}

function readAudio() {
  const s = getSettings();
  const masterOn = s.musicOn || s.sfx > 0;
  const lastMusic = Number(window.localStorage.getItem("statix:music-last") || "0.4");
  const lastSfx = Number(window.localStorage.getItem("statix:sfx-last") || "0.6");
  return {
    musicPercent: Math.round((masterOn ? s.music : (s.music > 0 ? s.music : lastMusic)) * 100),
    sfxPercent: Math.round((masterOn ? s.sfx : (s.sfx > 0 ? s.sfx : lastSfx)) * 100),
    masterOn,
  };
}

export default function AccountPanel() {
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [theme, setTheme] = useState<Theme>("light");
  const [namaLengkap, setNamaLengkap] = useState("");
  const [username, setUsername] = useState("");
  const [profileMsg, setProfileMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [passMsg, setPassMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [musicPercent, setMusicPercent] = useState(40);
  const [sfxPercent, setSfxPercent] = useState(60);
  const [masterOn, setMasterOn] = useState(true);

  useEffect(() => {
    const sync = () => {
      const s = getSession();
      setSession(s);
      setTheme(readTheme());
      const a = readAudio();
      setMusicPercent(a.musicPercent);
      setSfxPercent(a.sfxPercent);
      setMasterOn(a.masterOn);
      if (s && !s.guest) {
        const acc = getCurrentAccount();
        setUsername(acc?.username ?? s.user);
        setNamaLengkap(acc?.namaLengkap ?? "");
      } else {
        setUsername("");
        setNamaLengkap("");
      }
    };
    queueMicrotask(sync);

    const onOpen = () => { sync(); setProfileMsg(null); setPassMsg(null); setOpen(true); };
    const onClose = () => setOpen(false);
    window.addEventListener("statix:account-panel-open", onOpen);
    window.addEventListener("statix:account-panel-close", onClose);
    window.addEventListener("statix:session-change", sync);
    window.addEventListener("statix:volume-change", sync);
    window.addEventListener("statix:sfx-change", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("statix:account-panel-open", onOpen);
      window.removeEventListener("statix:account-panel-close", onClose);
      window.removeEventListener("statix:session-change", sync);
      window.removeEventListener("statix:volume-change", sync);
      window.removeEventListener("statix:sfx-change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  const isGuest = !session || session.guest;
  const displayName = session ? session.user : "Tamu";
  const status = isGuest ? "Masuk sebagai Tamu" : "Terdaftar";

  const handleTheme = (next: Theme) => {
    setTheme(next);
    applyTheme(next);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setSavingProfile(true);
    const result = await updateProfile({ namaLengkap, username });
    setSavingProfile(false);
    if (!result.ok) {
      setProfileMsg({ type: "error", text: result.message ?? "Gagal menyimpan profil" });
      return;
    }
    setProfileMsg({ type: "success", text: "Profil berhasil disimpan" });
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    if (newPassword.length < 6) {
      setPassMsg({ type: "error", text: "Password baru minimal 6 karakter" });
      return;
    }
    if (newPassword !== repeatPassword) {
      setPassMsg({ type: "error", text: "Password baru tidak sama" });
      return;
    }
    setSavingPass(true);
    const result = await changePassword(oldPassword, newPassword);
    setSavingPass(false);
    if (!result.ok) {
      setPassMsg({ type: "error", text: result.message ?? "Gagal mengganti password" });
      return;
    }
    setOldPassword("");
    setNewPassword("");
    setRepeatPassword("");
    setPassMsg({ type: "success", text: "Password berhasil diganti" });
  };

  const handleGuestRegister = () => {
    window.sessionStorage.setItem("statix:after-logout", "register");
    setOpen(false);
    requestLogout();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-navy/35 px-4 py-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Profil User"
      onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
    >
      <div className="page-enter max-h-[calc(100dvh-2rem)] w-full max-w-[560px] overflow-y-auto rounded-3xl border-2 border-navy bg-white/90 p-5 shadow-[0_8px_0_0_#1e3a8a] sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#eef4ff]">
              <Image src="/ui/ikon-akun.webp" alt="" width={28} height={28} className="h-7 w-7" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">Profil User</p>
              <p className="truncate text-lg font-bold text-[var(--text-heading)]">{displayName}</p>
              <p className="text-sm text-[var(--text-muted)]">{status}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="press-anim inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-navy bg-white px-3 py-2 text-sm font-semibold text-[var(--text-heading)]"
            aria-label="Tutup Profil User"
          >
            <Image src="/ui/ikon-tutup.webp" alt="" width={20} height={20} className="h-5 w-5" />
            <span>Tutup</span>
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <section className="rounded-2xl border border-navy/15 bg-[#f7f9ff] p-4">
            <h2 className="text-base font-bold text-[var(--text-heading)]">Tampilan</h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">Pilih tema tampilan yang nyaman untuk mata.</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {(["light", "dark"] as const).map((option) => {
                const active = theme === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => handleTheme(option)}
                    className={`press-anim min-h-11 rounded-2xl border-2 px-4 py-3 text-sm font-semibold ${
                      active ? "border-blue bg-blue text-white" : "border-navy/30 bg-white text-[var(--text-heading)]"
                    }`}
                    aria-pressed={active}
                  >
                    {option === "light" ? "Terang" : "Gelap"}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-navy/15 bg-[#f7f9ff] p-4">
            <h2 className="text-base font-bold text-[var(--text-heading)]">Suara</h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">Atur musik latar dan efek suara.</p>
            <div className="mt-4 space-y-4">
              <label className="block">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-[var(--text-heading)]">Musik latar</span>
                  <span className="text-sm font-medium text-[var(--text-muted)]">{musicPercent}%</span>
                </div>
                <div className="flex min-h-11 items-center">
                  <input type="range" min={0} max={100} step={1} value={musicPercent}
                    onChange={(e) => { const v = Number(e.target.value); setMusicPercent(v); if (isMasterSoundOn()) { setMusicVolume(v / 100); } else { window.localStorage.setItem("statix:music-last", String(v / 100)); } }}
                    className="statix-slider w-full" aria-label="Volume musik latar" />
                </div>
              </label>
              <label className="block">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-[var(--text-heading)]">Efek suara</span>
                  <span className="text-sm font-medium text-[var(--text-muted)]">{sfxPercent}%</span>
                </div>
                <div className="flex min-h-11 items-center">
                  <input type="range" min={0} max={100} step={1} value={sfxPercent}
                    onChange={(e) => { const v = Number(e.target.value); setSfxPercent(v); if (isMasterSoundOn()) { setSfxVolume(v / 100); } else { window.localStorage.setItem("statix:sfx-last", String(v / 100)); } }}
                    className="statix-slider w-full" aria-label="Volume efek suara" />
                </div>
              </label>
              {!masterOn ? <p className="text-sm font-medium text-red">Suara sedang mati</p> : null}
            </div>
          </section>

          {!isGuest ? (
            <>
              <section className="rounded-2xl border border-navy/15 bg-[#f7f9ff] p-4">
                <h2 className="text-base font-bold text-[var(--text-heading)]">Profil</h2>
                <form className="mt-4 space-y-3" onSubmit={handleSaveProfile}>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-[var(--text-heading)]">Nama lengkap</span>
                    <input type="text" value={namaLengkap} onChange={(e) => setNamaLengkap(e.target.value)}
                      className="min-h-11 w-full rounded-xl border-2 border-navy/30 bg-white px-4 py-2.5 text-sm text-navy outline-none focus:border-blue" placeholder="Masukkan nama lengkap" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-[var(--text-heading)]">Username</span>
                    <input type="text" value={username} onChange={(e) => setUsername(e.target.value)}
                      className="min-h-11 w-full rounded-xl border-2 border-navy/30 bg-white px-4 py-2.5 text-sm text-navy outline-none focus:border-blue" placeholder="Username" required />
                  </label>
                  {profileMsg ? (
                    <div className={`rounded-xl px-4 py-3 text-sm font-medium ${profileMsg.type === "error" ? "border border-red/30 bg-red/10 text-red" : "border border-green/30 bg-green/10 text-green"}`} role="status">{profileMsg.text}</div>
                  ) : null}
                  <button type="submit" disabled={savingProfile} className="press-anim min-h-11 w-full rounded-2xl bg-blue px-5 py-3 text-sm font-bold text-white disabled:opacity-70">
                    {savingProfile ? "Menyimpan..." : "Simpan profil"}
                  </button>
                </form>
              </section>

              <section className="rounded-2xl border border-navy/15 bg-[#f7f9ff] p-4">
                <h2 className="text-base font-bold text-[var(--text-heading)]">Ganti password</h2>
                <form className="mt-4 space-y-3" onSubmit={handleChangePassword}>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-[var(--text-heading)]">Password lama</span>
                    <input type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} className="min-h-11 w-full rounded-xl border-2 border-navy/30 bg-white px-4 py-2.5 text-sm text-navy outline-none focus:border-blue" required />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-[var(--text-heading)]">Password baru</span>
                    <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="min-h-11 w-full rounded-xl border-2 border-navy/30 bg-white px-4 py-2.5 text-sm text-navy outline-none focus:border-blue" required minLength={6} />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-[var(--text-heading)]">Ulangi password baru</span>
                    <input type="password" value={repeatPassword} onChange={(e) => setRepeatPassword(e.target.value)} className="min-h-11 w-full rounded-xl border-2 border-navy/30 bg-white px-4 py-2.5 text-sm text-navy outline-none focus:border-blue" required minLength={6} />
                  </label>
                  {passMsg ? (
                    <div className={`rounded-xl px-4 py-3 text-sm font-medium ${passMsg.type === "error" ? "border border-red/30 bg-red/10 text-red" : "border border-green/30 bg-green/10 text-green"}`} role="status">{passMsg.text}</div>
                  ) : null}
                  <button type="submit" disabled={savingPass} className="press-anim min-h-11 w-full rounded-2xl bg-blue px-5 py-3 text-sm font-bold text-white disabled:opacity-70">
                    {savingPass ? "Menyimpan..." : "Ganti password"}
                  </button>
                </form>
              </section>
            </>
          ) : (
            <section className="rounded-2xl border border-navy/15 bg-[#f7f9ff] p-4">
              <p className="text-sm leading-relaxed text-[var(--text-body)]">
                Kamu masuk sebagai Tamu. Daftar untuk menyimpan nama dan password.
              </p>
              <button type="button" onClick={handleGuestRegister} className="press-anim mt-4 min-h-11 w-full rounded-2xl bg-blue px-5 py-3 text-sm font-bold text-white">
                Daftar
              </button>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
