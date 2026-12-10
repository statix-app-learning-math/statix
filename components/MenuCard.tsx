import Image from "next/image";
import Link from "next/link";

type MenuCardProps = {
  label: string;
  icon: string;
  href?: string;
  size?: "default" | "small";
  highlighted?: boolean;
  dataTutorial?: string;
};

export default function MenuCard({
  label,
  icon,
  href,
  size = "default",
  highlighted = false,
  dataTutorial,
}: MenuCardProps) {
  const isSmall = size === "small";

  const content = (
    <>
      <div
        className={
          isSmall
            ? "flex h-12 w-12 items-center justify-center rounded-xl bg-[#eef4ff] sm:h-14 sm:w-14"
            : "flex h-[72px] w-[72px] items-center justify-center rounded-2xl bg-[#eef4ff] sm:h-24 sm:w-24 lg:h-32 lg:w-32"
        }
      >
        <Image
          src={icon}
          alt=""
          width={128}
          height={128}
          className={
            isSmall
              ? "h-9 w-9 object-contain sm:h-10 sm:w-10"
              : "h-[56px] w-[56px] object-contain sm:h-[76px] sm:w-[76px] lg:h-[104px] lg:w-[104px]"
          }
          sizes={isSmall ? "40px" : "(max-width: 640px) 56px, (max-width: 1024px) 76px, 104px"}
        />
      </div>
      <span
        className={
          isSmall
            ? "text-center text-[11px] font-bold leading-tight text-navy sm:text-xs"
            : "text-center text-[18px] font-bold leading-tight text-navy lg:text-[22px]"
        }
      >
        {label}
      </span>
    </>
  );

  const baseClass = isSmall
    ? "press-anim flex min-h-[92px] w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 bg-white/85 p-2 shadow-[0_4px_0_0_#1e3a8a] sm:min-h-[104px]"
    : "press-anim flex min-h-[132px] w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 bg-white/85 p-4 shadow-[0_6px_0_0_#1e3a8a] sm:min-h-[168px] sm:p-5 lg:min-h-[220px] lg:p-6";

  const borderClass = highlighted ? "border-yellow" : "border-navy";

  const className = `${baseClass} ${borderClass}`;

  if (href) {
    return (
      <Link href={href} className={className} data-tutorial={dataTutorial}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" className={className} aria-label={label} data-tutorial={dataTutorial}>
      {content}
    </button>
  );
}
