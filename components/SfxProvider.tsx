"use client";

import { useEffect } from "react";
import { playClick } from "@/lib/sfx";

function isSfxTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  const el = target.closest("button, a, [role='button'], [data-sfx='true']");
  if (!el) return false;
  if (el.getAttribute("data-sfx") === "none") return false;
  return true;
}

export default function SfxProvider() {
  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (isSfxTarget(event.target)) {
        playClick();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  return null;
}
