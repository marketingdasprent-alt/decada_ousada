"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { cn } from "@/lib/cn";

import { buttonClass } from "./ui";

/**
 * Barra fixa em telemóvel (homepage): os dois serviços à mão depois de passar a hero.
 * Fica acima do aviso de cookies (globals.css, `data-quick-bar`) e respeita a zona segura do iPhone.
 */
export function MobileQuickBar() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const update = () => setShown(window.scrollY > window.innerHeight * 0.8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <nav
      data-quick-bar
      aria-label="Atalhos"
      aria-hidden={!shown}
      inert={!shown}
      className={cn(
        "fixed inset-x-0 z-sticky border-t border-line bg-panel px-4 pt-3 shadow-overlay transition-transform motion-reduce:transition-none md:hidden",
        shown ? "translate-y-0" : "translate-y-full",
      )}
    >
      <div className="grid grid-cols-2 gap-3">
        <Link href="/rent-a-car" className={buttonClass("primary", "md")}>Rent a Car</Link>
        <Link href="/tvde/viaturas" className={buttonClass("dark", "md")}>TVDE</Link>
      </div>
    </nav>
  );
}
