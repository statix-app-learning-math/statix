import Image from "next/image";
import MiniGame from "@/components/MiniGame";
import MusicTrackSetter from "@/components/MusicTrackSetter";

export default function MiniGamePage() {
  return (
    <main className="relative min-h-full flex-1 overflow-x-hidden px-4 py-6 sm:py-8">
      <MusicTrackSetter track="belajar" />
      <Image
        src="/bg/bg-kelas.webp"
        alt="Latar kelas Statix"
        fill
        className="object-cover"
        priority
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-navy/70" />

      <div className="page-enter relative z-10">
        <MiniGame />
      </div>
    </main>
  );
}
