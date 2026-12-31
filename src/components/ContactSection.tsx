"use client";

import React, { ChangeEvent, FormEvent, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUp, ArrowUpRight, Check, Copy, Loader2 } from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { Reveal } from "./MotionPrimitives";
import { BlueprintRivets, LiquidButton, LiquidSwapText } from "./LiquidGlass";

type FormState = {
  name: string;
  email: string;
  company: string;
  inquiry: string;
};

type SubmitStatus = {
  type: "success" | "error";
  message: string;
} | null;

export default function ContactSection() {
  const prefersReducedMotion = useReducedMotion();
  const [formData, setFormData] = useState<FormState>({
    name: "",
    email: "",
    company: "",
    inquiry: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [justSent, setJustSent] = useState(false);
  const [status, setStatus] = useState<SubmitStatus>(null);
  const [copied, setCopied] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      let result: { message?: string } = {};
      try {
        result = await response.json();
      } catch {
        // Non-JSON response fallback
      }

      if (response.ok) {
        setJustSent(true);
        setTimeout(() => setJustSent(false), 3000);
        setStatus({
          type: "success",
          message: "Message sent. I'll get back to you soon.",
        });
        setFormData({
          name: "",
          email: "",
          company: "",
          inquiry: "",
        });
      } else {
        setStatus({
          type: "error",
          message: result.message
            ? result.message
            : "Something went wrong. Please try again.",
        });
      }
    } catch (error) {
      setStatus({
        type: "error",
        message: error instanceof Error ? error.message : "An unexpected error occurred.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  };

  const submitState: "idle" | "pending" | "success" = isSubmitting
    ? "pending"
    : justSent
    ? "success"
    : "idle";

  return (
    <footer
      id="contact"
      className="relative z-20 -mt-8 rounded-t-[32px] md:rounded-t-[52px] bg-obsidian text-[#F5F5F7] border-t border-white/[0.12] shadow-[0_-32px_80px_rgba(0,0,0,0.35)]"
    >
      <div className="relative w-[calc(100%-2rem)] sm:w-[calc(100%-3rem)] max-w-[1320px] mx-auto border-x border-white/[0.08] px-5 sm:px-10 md:px-14 pt-20 pb-12 md:pt-32 md:pb-14">
        <Reveal>
          <div className="relative -mx-5 sm:-mx-10 md:-mx-14 px-5 sm:px-10 md:px-14 pb-10 md:pb-12 border-b border-white/[0.08]">
            <BlueprintRivets at={["bl", "br"]} tone="dark" />
            <h2 className="font-display text-[clamp(2.8rem,7vw,5.6rem)] font-bold tracking-[-0.045em] leading-[0.95] text-white">
              Get in touch.
            </h2>
          </div>
        </Reveal>

        <div className="mt-14 md:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left direct contact */}
          <Reveal className="lg:col-span-5">
            <p className="text-[16px] md:text-[17px] leading-[1.68] text-[#9E9EA6] max-w-[400px]">
              Happy to connect on engineering work, collaborations, or interesting technical
              problems.
            </p>

            <div className="mt-10">
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/40">
                Email
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="text-lg sm:text-xl font-medium tracking-[-0.02em] text-white hover:text-accent-dark transition-colors"
                >
                  {PROFILE.email}
                </a>
                <LiquidButton
                  variant="dark"
                  backdrop="#contact"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="px-3.5 py-1.5 font-mono text-[11px]"
                >
                  <LiquidSwapText textKey={copied ? "copied" : "copy"}>
                    {copied ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-300">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </LiquidSwapText>
                </LiquidButton>
              </div>
            </div>

            <div className="mt-10 pt-8 border-t border-white/[0.08] flex flex-wrap items-center gap-6 text-[14px] font-medium text-white/70">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                GitHub
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                LinkedIn
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={PROFILE.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                Resume
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </Reveal>

          {/* Right minimalist architectural form */}
          <Reveal delay={0.08} className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-[11px] uppercase tracking-[0.14em] text-white/45 mb-2"
                  >
                    Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    autoComplete="name"
                    placeholder="Your name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full rounded-2xl bg-white/[0.03] border border-white/[0.1] px-4 py-3.5 text-[15px] text-white placeholder:text-white/25 focus:outline-none focus:border-white/40 transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-[11px] uppercase tracking-[0.14em] text-white/45 mb-2"
                  >
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="you@domain.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full rounded-2xl bg-white/[0.03] border border-white/[0.1] px-4 py-3.5 text-[15px] text-white placeholder:text-white/25 focus:outline-none focus:border-white/40 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-company"
                  className="block font-mono text-[11px] uppercase tracking-[0.14em] text-white/45 mb-2"
                >
                  Company <span className="text-white/25">(optional)</span>
                </label>
                <input
                  id="contact-company"
                  type="text"
                  name="company"
                  autoComplete="organization"
                  placeholder="Organization"
                  value={formData.company}
                  onChange={handleChange}
                  className="w-full rounded-2xl bg-white/[0.03] border border-white/[0.1] px-4 py-3.5 text-[15px] text-white placeholder:text-white/25 focus:outline-none focus:border-white/40 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-inquiry"
                  className="block font-mono text-[11px] uppercase tracking-[0.14em] text-white/45 mb-2"
                >
                  Message *
                </label>
                <textarea
                  id="contact-inquiry"
                  name="inquiry"
                  rows={5}
                  placeholder="What would you like to discuss?"
                  value={formData.inquiry}
                  onChange={handleChange}
                  required
                  className="w-full rounded-2xl bg-white/[0.03] border border-white/[0.1] px-4 py-3.5 text-[15px] text-white placeholder:text-white/25 focus:outline-none focus:border-white/40 transition-colors resize-none"
                />
              </div>

              {status && (
                <div
                  role="status"
                  className={`rounded-2xl px-4 py-3 text-[14px] border ${
                    status.type === "success"
                      ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-300"
                      : "bg-rose-500/10 border-rose-500/25 text-rose-300"
                  }`}
                >
                  {status.message}
                </div>
              )}

              <div className="pt-2">
                <LiquidButton
                  variant="accent"
                  type="submit"
                  backdrop="#contact"
                  disabled={isSubmitting}
                  className="h-12 px-7 text-[15px] font-semibold"
                >
                  <LiquidSwapText textKey={submitState}>
                    {submitState === "pending" ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending…</span>
                      </>
                    ) : submitState === "success" ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Message Sent</span>
                      </>
                    ) : (
                      <>
                        <span>Send Message</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </LiquidSwapText>
                </LiquidButton>
              </div>
            </form>
          </Reveal>
        </div>

        {/* Minimalist footer with blueprint divider */}
        <div className="relative mt-24 -mx-5 sm:-mx-10 md:-mx-14 px-5 sm:px-10 md:px-14 pt-8 border-t border-white/[0.08] flex items-center justify-between gap-4 text-[13px] text-white/45">
          <BlueprintRivets at={["tl", "tr"]} tone="dark" />
          <span>© {new Date().getFullYear()} {PROFILE.name}</span>
          <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-[0.14em]">
            {PROFILE.location}
          </span>
          <LiquidButton
            variant="dark"
            backdrop="#contact"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="w-11 h-11 p-0"
          >
            <ArrowUp className="w-4 h-4" />
          </LiquidButton>
        </div>
      </div>
    </footer>
  );
}
