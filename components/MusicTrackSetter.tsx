"use client";

import { useEffect } from "react";
import { playTrack, type MusicTrack } from "@/lib/music";

export default function MusicTrackSetter({ track }: { track: MusicTrack }) {
  useEffect(() => {
    playTrack(track);
  }, [track]);

  return null;
}
