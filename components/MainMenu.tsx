import Image from "next/image";
import MenuCard from "@/components/MenuCard";
import { MENU_TARGETS, type MenuTargetKey } from "@/components/Tutorial";

type MenuItem = {
  key: Exclude<MenuTargetKey, "akun">;
  icon: string;
  href?: string;
};

const MENU_ITEMS: MenuItem[] = [
  { key: "profil", icon: "/ui/ikon-profil.webp" },
  { key: "materi", icon: "/ui/ikon-materi.webp" },
  { key: "lkpd", icon: "/ui/ikon-lkpd.webp" },
  { key: "contoh-soal", icon: "/ui/ikon-contoh-soal.webp" },
  { key: "mini-game", icon: "/ui/ikon-mini-game.webp", href: "/minigame" },
  { key: "about", icon: "/ui/ikon-about.webp", href: "/about" },
];

export default function MainMenu() {
  return (
    <div className="relative flex min-h-full flex-1 items-center justify-center overflow-x-hidden px-4 py-6 sm:py-8">
      <Image
        src="/bg/bg-menu.webp"
        alt="Latar menu utama Statix"
        fill
        className="object-cover"
        priority
        sizes="100vw"
      />
      <div className="absolute inset-0 image-overlay" />

      <div className="page-enter relative z-10 w-full max-w-[880px] lg:max-w-[1120px]">
        <div className="mb-6 text-center sm:mb-8">
          <h1 className="text-3xl font-extrabold tracking-wide text-navy sm:text-4xl lg:text-5xl">
            MENU UTAMA
          </h1>
          <p className="mt-2 text-sm font-medium text-navy/85 sm:text-base lg:text-lg">
            Halo, selamat datang di Statix!
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
          {MENU_ITEMS.map((item) => (
            <MenuCard
              key={item.key}
              label={MENU_TARGETS[item.key].label}
              icon={item.icon}
              href={item.href}
              dataTutorial={item.key}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
