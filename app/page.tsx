"use client";

import { useEffect, useState } from "react";
import LoginForm from "@/components/LoginForm";
import MainMenu from "@/components/MainMenu";
import OpeningScreen from "@/components/OpeningScreen";
import Tutorial from "@/components/Tutorial";
import { getSession, loginAsGuest } from "@/lib/auth";
import { playTrack } from "@/lib/music";

type View = "opening" | "login" | "tutorial" | "menu";

export default function Home() {
  const [view, setView] = useState<View>("opening");
  const [ready, setReady] = useState(false);
  const [loginInitialMode, setLoginInitialMode] = useState<"login" | "register">("login");

  useEffect(() => {
    queueMicrotask(() => {
      const session = getSession();
      if (!session) {
        setView("opening");
        setReady(true);
        return;
      }

      setView(session.tutorialSelesai ? "menu" : "tutorial");
      setReady(true);
    });
  }, []);

  useEffect(() => {
    const handleSessionChange = () => {
      const session = getSession();
      if (!session) {
        const after = window.sessionStorage.getItem("statix:after-logout");
        if (after === "register") {
          window.sessionStorage.removeItem("statix:after-logout");
          setLoginInitialMode("register");
          setView("login");
          return;
        }
        setView("opening");
      }
    };

    window.addEventListener("statix:session-change", handleSessionChange);
    window.addEventListener("storage", handleSessionChange);
    return () => {
      window.removeEventListener("statix:session-change", handleSessionChange);
      window.removeEventListener("storage", handleSessionChange);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (view === "opening" || view === "login") {
      playTrack("login");
    } else {
      playTrack("menu");
    }
  }, [view, ready]);

  const handleGuest = () => {
    const session = loginAsGuest();
    setView(session.tutorialSelesai ? "menu" : "tutorial");
  };

  const handleLoginSuccess = () => {
    const session = getSession();
    setView(session?.tutorialSelesai ? "menu" : "tutorial");
  };

  const handleTutorialDone = () => {
    setView("menu");
  };

  if (!ready) {
    return <main className="min-h-full flex-1 bg-[#f0f4ff]" />;
  }

  if (view === "opening") {
    return (
      <main key="opening" className="flex min-h-full flex-1 flex-col">
        <OpeningScreen
          onLoginClick={() => setView("login")}
          onGuestClick={handleGuest}
        />
      </main>
    );
  }

  if (view === "login") {
    return (
      <main key="login" className="flex min-h-full flex-1 flex-col">
        <LoginForm onBack={() => { setLoginInitialMode("login"); setView("opening"); }} onSuccess={handleLoginSuccess} initialMode={loginInitialMode} />
      </main>
    );
  }

  if (view === "tutorial") {
    return (
      <main key="tutorial" className="flex min-h-full flex-1 flex-col">
        <Tutorial onDone={handleTutorialDone} />
      </main>
    );
  }

  return (
    <main key="menu" className="flex min-h-full flex-1 flex-col">
      <MainMenu />
    </main>
  );
}
