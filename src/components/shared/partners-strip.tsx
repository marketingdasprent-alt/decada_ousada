"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { useState } from "react";

import { Marquee } from "@/components/drivers/marquee";
import { PARTNERS } from "@/domain/partners";

import { Container } from "./ui";

/** Faixa de marcas entre a navbar e a hero: corre sozinha, sem costura, com pausa (WCAG 2.2.2). */
export function PartnersStrip() {
  const [paused, setPaused] = useState(false);

  return (
    <section aria-label="Parceiros oficiais" className="border-y border-on-dark/10 bg-panel-dark-raised text-on-dark">
      <Container className="flex h-12.5 items-center gap-4">
        <Marquee pauseOnHover scrollBoost={false} paused={paused} className="min-w-0 flex-1 mask-x-from-92% mask-x-to-100%">
          <ul className="flex items-center gap-10 pr-10 sm:gap-20 sm:pr-20">
            {PARTNERS.map(({ name, logoOnDark: logo }) => (
              <li key={name} className="flex shrink-0 items-center">
                {logo ? (
                  <Image src={logo.src} alt={name} width={logo.width} height={logo.height} loading="eager" className="max-w-none" />
                ) : (
                  <span className="font-semibold whitespace-nowrap">{name}</span>
                )}
              </li>
            ))}
          </ul>
        </Marquee>
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          aria-label={paused ? "Retomar parceiros" : "Pausar parceiros"}
          className="flex size-8 shrink-0 items-center justify-center rounded-pill text-on-dark/70 hover:bg-on-dark/10 hover:text-on-dark max-md:size-11 motion-reduce:hidden"
        >
          {paused ? <Play className="size-3.5" aria-hidden /> : <Pause className="size-3.5" aria-hidden />}
        </button>
      </Container>
    </section>
  );
}
