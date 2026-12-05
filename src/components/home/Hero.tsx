import type { Metadata } from "next";
import { HeroSlider } from "./hero-slider";

export const metadata: Metadata = {
  title: "Good Venture — Discover & Join Community Events",
  description:
    "Explore verified charity drives, tree plantations, cleanup campaigns, and social impact events across Bangladesh.",
};

export default function Hero() {
  return (
    <main className="min-h-screen w-full bg-background text-foreground">
      <HeroSlider />
    </main>
  );
}