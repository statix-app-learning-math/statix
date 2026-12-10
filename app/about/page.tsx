import Image from "next/image";
import Link from "next/link";
import AboutSection from "@/components/AboutSection";
import PemanduCard from "@/components/PemanduCard";
import MusicTrackSetter from "@/components/MusicTrackSetter";
import { CHARACTERS } from "@/lib/characters";

const MENU_INFO = [
  { icon: "/ui/ikon-profil.webp", label: "Profil", desc: "Berisi identitas pembuat." },
  { icon: "/ui/ikon-materi.webp", label: "Materi", desc: "Berisi penjelasan materi statistika." },
  { icon: "/ui/ikon-lkpd.webp", label: "LKPD", desc: "Lembar kerja untuk latihan mandiri." },
  { icon: "/ui/ikon-contoh-soal.webp", label: "Contoh Soal", desc: "Soal beserta pembahasannya." },
  { icon: "/ui/ikon-mini-game.webp", label: "Mini Game", desc: "Tempat belajar kurva skewness lewat 8 langkah." },
  { icon: "/ui/ikon-about.webp", label: "About", desc: "Penjelasan singkat tentang Statix dan pemandu." },
];

const BAND_IMAGES = [
  "/bg/bg-login.webp",
  "/bg/bg-menu.webp",
  "/bg/bg-kelas.webp",
  "/bg/bg-perpustakaan.webp",
];

export default function AboutPage() {
  return (
    <main className="relative min-h-full flex-1 overflow-x-hidden px-4 py-6 sm:py-8">
      <MusicTrackSetter track="about" />
      <Image
        src="/bg/bg-perpustakaan.webp"
        alt="Latar perpustakaan Statix"
        fill
        className="object-cover"
        priority
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-navy/70 dark-overlay-about" />

      <div className="page-enter relative z-10 mx-auto flex w-full max-w-[880px] flex-col gap-5 lg:max-w-[1120px]">
        <div className="text-center text-white">
          <p className="text-sm font-semibold uppercase tracking-wide text-yellow">
            Statix
          </p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl lg:text-5xl">
            Tentang Statix
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-white/95 sm:text-base lg:text-lg">
            Statix membantu siswa SMK belajar statistika lewat cerita, latihan, dan mini game.
          </p>
        </div>

        <AboutSection title="Fungsi Tombol Menu">
          <ul className="space-y-3">
            {MENU_INFO.map((item) => (
              <li key={item.label} className="flex items-start gap-3">
                <Image src={item.icon} alt="" width={28} height={28} className="mt-0.5 h-7 w-7 shrink-0" />
                <p>
                  <span className="font-semibold text-navy">{item.label}:</span> {item.desc}
                </p>
              </li>
            ))}
          </ul>
        </AboutSection>

        <AboutSection title="Cara Masuk dan Daftar">
          <div className="space-y-2">
            <p>
              <span className="font-semibold">Masuk:</span> pilih tombol login di layar awal, lalu masukkan username dan password.
            </p>
            <p>
              Belum punya akun? Pilih Daftar di layar login, isi username dan password, lalu akun langsung dipakai. Data akun disimpan di browser ini. Kamu juga bisa masuk sebagai Tamu tanpa akun.
            </p>
          </div>
        </AboutSection>

        <AboutSection title="Cara Menggunakan Mini Game">
          <div className="space-y-2">
            <p>
              <span className="font-semibold">Membuka Mini Game:</span> dari Menu Utama, pilih tombol Mini Game untuk masuk ke pembelajaran Kurva Skewness.
            </p>
            <p>
              <span className="font-semibold">Soal Cerita:</span> baca soal cerita yang muncul agar kamu paham konteks data sebelum menjawab langkah.
            </p>
            <p>
              <span className="font-semibold">Catatan:</span> gunakan panel Catatan untuk menulis hal penting saat belajar. Catatan ini hanya tersimpan sementara selama halaman dibuka.
            </p>
          </div>
        </AboutSection>

        <section className="rounded-3xl border-2 border-navy bg-white/95 p-4 shadow-[0_6px_0_0_#1e3a8a] sm:p-6">
          <h2 className="text-xl font-bold text-navy lg:text-2xl">Pemandu Belajar</h2>
          <p className="mt-2 text-sm leading-relaxed text-navy/80 lg:text-base">
            Empat pemandu akan menemani kamu selama belajar di Statix.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {CHARACTERS.map((character, index) => (
              <PemanduCard
                key={character.id}
                character={character}
                bandImage={BAND_IMAGES[index]}
              />
            ))}
          </div>
        </section>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="press-anim inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-navy bg-white px-6 py-3 text-sm font-semibold text-navy lg:min-h-[52px]"
          >
            <Image src="/ui/ikon-kembali.webp" alt="" width={20} height={20} className="h-5 w-5" />
            <span>Kembali</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
