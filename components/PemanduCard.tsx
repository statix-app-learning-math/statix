import Image from "next/image";
import type { Character } from "@/lib/characters";

type PemanduCardProps = {
  character: Character;
  bandImage: string;
};

export default function PemanduCard({ character, bandImage }: PemanduCardProps) {
  return (
    <article className="overflow-hidden rounded-2xl border-2 border-navy bg-white/85 shadow-[0_6px_0_0_#1e3a8a]">
      <div className="relative h-20 w-full sm:h-24 lg:hidden">
        <Image
          src={bandImage}
          alt=""
          fill
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 50vw"
        />
      </div>

      <div className="flex min-h-[180px] items-stretch gap-4 p-4 sm:p-5">
        <div className="flex w-[104px] shrink-0 items-end justify-center rounded-2xl bg-[#eef4ff]/80 p-2 lg:w-[140px]">
          <Image
            src={`/karakter/${character.id}-diam.webp`}
            alt={character.nama}
            width={160}
            height={220}
            className="h-full max-h-[220px] w-auto object-contain"
            sizes="(max-width: 1024px) 104px, 140px"
          />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold text-[var(--text-heading)] lg:text-xl">{character.nama}</h3>
          <p className="text-sm font-semibold text-blue">{character.kelas}</p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">Minat: {character.minat}</p>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-body)] lg:text-base">
            {character.cerita}
          </p>
        </div>
      </div>
    </article>
  );
}
