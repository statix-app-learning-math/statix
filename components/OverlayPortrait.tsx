"use client";

import { useEffect, useState } from "react";

const PORTRAIT_QUERY = "(pointer: coarse) and (orientation: portrait)";

export default function OverlayPortrait() {
  const [isPortrait, setIsPortrait] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia(PORTRAIT_QUERY);

    const update = () => {
      setIsPortrait(mediaQuery.matches);
    };

    update();
    mediaQuery.addEventListener("change", update);

    return () => {
      mediaQuery.removeEventListener("change", update);
    };
  }, []);

  if (!isPortrait) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-navy/95 px-6 text-white"
      role="dialog"
      aria-modal="true"
      aria-label="Peringatan orientasi layar"
    >
      <div className="flex max-w-sm flex-col items-center gap-6 text-center">
        <div className="rotate-phone">
          <svg
            width="96"
            height="96"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <rect
              x="7"
              y="2"
              width="10"
              height="20"
              rx="2"
              stroke="#facc15"
              strokeWidth="1.8"
            />
            <circle cx="12" cy="18" r="1" fill="#facc15" />
            <path
              d="M3 8L5 6M5 6L7 8M5 6V10"
              stroke="#ffffff"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M21 16L19 18M19 18L17 16M19 18V14"
              stroke="#ffffff"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="space-y-2">
          <p className="text-xl font-bold text-yellow">Mode Landscape Diperlukan</p>
          <p className="text-base leading-relaxed text-white">
            Putar layar ke mode landscape untuk melanjutkan.
          </p>
        </div>
      </div>

      <style jsx>{`
        .rotate-phone {
          animation: rotate-phone 1.8s ease-in-out infinite;
          transform-origin: center;
        }

        @keyframes rotate-phone {
          0%,
          100% {
            transform: rotate(0deg);
          }
          35% {
            transform: rotate(-90deg);
          }
          65% {
            transform: rotate(-90deg);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .rotate-phone {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
