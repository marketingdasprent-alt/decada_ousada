import Image from "next/image";

import { PARTNERS } from "@/domain/partners";

import { Container, Section } from "./ui";

/** Parceiros oficiais em cartões: logótipo a cores numa área de altura fixa, sem texto por baixo (o nome vai no alt). */
export function Partners() {
  return (
    <Section aria-labelledby="parceiros-titulo" className="border-b border-line">
      <Container>
        <p className="flex items-center gap-3 text-body-small font-semibold uppercase tracking-wider text-copy-secondary">
          <span aria-hidden className="h-0.5 w-8 bg-brand" />A nossa rede
        </p>
        <h2 id="parceiros-titulo" className="display mt-3 text-h1">Parceiros oficiais</h2>
        <p className="mt-3 text-body-large text-copy-secondary">As empresas que trabalham com a DÉCADA OUSADA.</p>
        <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
          {PARTNERS.map(({ name, logo }) => (
            <li key={name} className="rounded-feature border border-line bg-panel px-3 py-8">
              <div className="flex h-24 items-center justify-center text-center">
                {logo ? (
                  <Image src={logo.src} alt={name} width={logo.width} height={logo.height} className="h-auto max-w-full" />
                ) : (
                  <span className="text-h4 font-semibold text-copy-secondary">{name}</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
