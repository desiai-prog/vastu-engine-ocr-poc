"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import LandingScene from "./components/LandingScene";

export default function Home() {
  const [fadeOut, setFadeOut] = useState(false);
  const router = useRouter();

  function handleEnter() {
    setFadeOut(true);
    setTimeout(() => router.push("/analyze"), 700);
  }

  return (
    <div className="transition-opacity duration-700" style={{ opacity: fadeOut ? 0 : 1 }}>
      <LandingScene onEnter={handleEnter} />
    </div>
  );
}
