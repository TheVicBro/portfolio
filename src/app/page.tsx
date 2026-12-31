"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useScroll } from "framer-motion";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import CareerSection from "@/components/CareerSection";
import PortfolioSection from "@/components/PortfolioSection";
import AboutSection from "@/components/AboutSection";
import ContactSection from "@/components/ContactSection";
import PageLoader from "@/components/PageLoader";

const SECTION_MAP: Record<string, string> = {
  career: "career",
  experience: "career",
  portfolio: "portfolio",
  work: "portfolio",
  about: "about",
  contact: "contact",
};

function SectionScrollSync() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const raw = searchParams?.get("section");
    if (!raw) return;
    const targetId = SECTION_MAP[raw.toLowerCase()];
    if (!targetId) return;

    const scrollToTarget = () => {
      const el = document.getElementById(targetId);
      if (!el) return;
      window.dispatchEvent(new CustomEvent("vc-nav-jump", { detail: { id: targetId } }));
      const top = el.getBoundingClientRect().top + window.scrollY - 24;
      window.scrollTo({ top, behavior: "smooth" });
    };

    const timer = window.setTimeout(() => {
      window.requestAnimationFrame(scrollToTarget);
    }, 180);

    return () => window.clearTimeout(timer);
  }, [searchParams]);

  return null;
}

export default function Home() {
  const curtainRef = useRef<HTMLDivElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroImageReady, setHeroImageReady] = useState(false);
  const handlePortraitLoad = useCallback(() => setHeroImageReady(true), []);

  // Track the unified post-hero curtain rising over the pinned Hero (0 = below viewport, 1 = covering top)
  const { scrollYProgress: curtainProgress } = useScroll({
    target: curtainRef,
    offset: ["start end", "start start"],
  });

  return (
    <main className="relative bg-obsidian">
      <PageLoader imageReady={heroImageReady} />
      <Navbar
        variant="home"
        mobileOpen={mobileMenuOpen}
        onMobileOpenChange={setMobileMenuOpen}
      />
      <Suspense fallback={null}>
        <SectionScrollSync />
      </Suspense>

      <HeroSection
        curtainProgress={curtainProgress}
        curtainRef={curtainRef}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        onPortraitLoad={handlePortraitLoad}
      />

      {/* Clean, compositor-friendly solid opaque curtain wrapper (no 6000px box-shadow layer) */}
      <div ref={curtainRef} className="relative z-20 bg-obsidian">
        <CareerSection />
        <PortfolioSection />
        <AboutSection />
        <ContactSection />
      </div>
    </main>
  );
}
