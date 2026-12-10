"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { getCharacter, type CharacterId } from "@/lib/characters";

type PemanduBubbleProps = {
  character: CharacterId;
  text: string;
  typingSpeedMs?: number;
};

export default function PemanduBubble({
  character,
  text,
  typingSpeedMs = 25,
}: PemanduBubbleProps) {
  const [visibleText, setVisibleText] = useState("");
  const [isTyping, setIsTyping] = useState(true);
  const info = getCharacter(character);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      queueMicrotask(() => {
        setVisibleText(text);
        setIsTyping(false);
      });
      return;
    }

    let index = 0;
    let mouthTimeout: ReturnType<typeof setTimeout> | null = null;

    const interval = setInterval(() => {
      index += 1;
      setVisibleText(text.slice(0, index));

      if (index >= text.length) {
        clearInterval(interval);
        mouthTimeout = setTimeout(() => {
          setIsTyping(false);
        }, 180);
      }
    }, typingSpeedMs);

    return () => {
      clearInterval(interval);
      if (mouthTimeout) clearTimeout(mouthTimeout);
    };
  }, [text, typingSpeedMs]);

  const imageSrc = `/karakter/${character}-${isTyping ? "bicara" : "diam"}.webp`;

  return (
    <div className="flex w-full flex-col items-center gap-4 sm:flex-row sm:items-end sm:gap-5">
      <div className="shrink-0">
        <div className="character-bob rounded-full bg-white/80 p-2 shadow-[0_4px_0_0_#1e3a8a]">
          <Image
            src={imageSrc}
            alt={info.nama}
            width={220}
            height={300}
            className="h-40 w-auto object-contain drop-shadow-md sm:h-[160px] lg:h-[220px]"
            sizes="(max-width: 640px) 160px, (max-width: 1024px) 160px, 220px"
          />
        </div>
      </div>

      <div className="relative w-full">
        <div className="rounded-2xl border-2 border-navy bg-white px-4 py-3 shadow-[0_6px_0_0_#1e3a8a] sm:px-5 sm:py-4">
          <p className="text-base font-bold text-navy sm:text-lg">
            {info.nama}{" "}
            <span className="text-sm font-semibold text-blue sm:text-base">
              ({info.kelas})
            </span>
          </p>
          <p className="mt-2 min-h-[3.5rem] text-sm leading-relaxed text-navy sm:text-base lg:text-lg">
            {visibleText}
            {isTyping ? <span className="inline-block animate-pulse">|</span> : null}
          </p>
        </div>
        {isTyping ? (
          <div className="absolute z-10 bottom-[-10px] right-[16px] inline-flex items-center gap-1.5 rounded-full border-2 border-navy bg-white px-2 py-1 shadow-[0_2px_0_0_#1e3a8a]">
            <span className="dot dot-1" />
            <span className="dot dot-2" />
            <span className="dot dot-3" />
          </div>
        ) : null}
        <div className="absolute -left-2 top-8 hidden h-4 w-4 rotate-45 border-b-2 border-l-2 border-navy bg-white sm:block" />
      </div>

      <style jsx>{`
        .character-bob {
          animation: bob 2.4s ease-in-out infinite;
        }
        @keyframes bob {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-4px);
          }
        }
        .dot {
          width: 6px;
          height: 6px;
          border-radius: 999px;
          background: #2563eb;
          opacity: 0.35;
          animation: dot 0.9s ease-in-out infinite;
        }
        .dot-2 {
          animation-delay: 0.15s;
        }
        .dot-3 {
          animation-delay: 0.3s;
        }
        @keyframes dot {
          0%,
          100% {
            opacity: 0.35;
          }
          50% {
            opacity: 1;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .character-bob,
          .dot {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
