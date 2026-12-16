import { Mail, Phone } from "lucide-react";
import Link from "next/link";

import { COMPANY, COMPLAINTS_BOOK_URL } from "@/domain/legal";
import { REGION_CONFIG, type Region } from "@/domain/region";
import { RENTACAR_CONTACT } from "@/domain/rentacar/contact";
import { FACEBOOK, INSTAGRAM } from "@/domain/social";
import { META_PIXEL_ID } from "@/lib/meta-pixel";
import { regionSwitchHref } from "@/lib/region";

import { CookieSettingsButton } from "../shared/cookie-consent";
import { FacebookIcon } from "../shared/facebook-icon";
import { InstagramIcon } from "../shared/instagram-icon";
import { ContactValue, Pending } from "../shared/pending";
import { Container } from "../shared/ui";
import { Logo } from "../shared/logo";

export function SiteFooter({ region }: { region: Region }) {
  const other: Region = region === "azores" ? "mainland" : "azores";
  return (
    <footer className="mt-24 bg-panel-dark text-on-dark/70">
      <div className="h-1 bg-brand" aria-hidden />
      <Container className="grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-1">
          <Logo region={region} variant="dark" className="h-16" />
          <p className="mt-4 text-body-small">Rent a Car e viaturas TVDE {region === "azores" ? "nos Açores" : "em Portugal Continental"}.</p>
        </div>
        <div>
          <h2 className="mb-3 text-body-small font-semibold uppercase tracking-wider text-on-dark">Rent a Car</h2>
          <ul className="space-y-2 text-body-small max-md:space-y-0">
            <li><Link className="hover:text-on-dark max-md:tap-target" href="/rent-a-car">Pesquisar viaturas</Link></li>
            <li><Link className="hover:text-on-dark max-md:tap-target" href="/rent-a-car/frota">Ver frota</Link></li>
            <li><Link className="hover:text-on-dark max-md:tap-target" href="/minha-conta/reservas">As minhas reservas</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-body-small font-semibold uppercase tracking-wider text-on-dark">TVDE</h2>
          <ul className="space-y-2 text-body-small max-md:space-y-0">
            <li><Link className="hover:text-on-dark max-md:tap-target" href="/tvde">Como funciona</Link></li>
            <li><Link className="hover:text-on-dark max-md:tap-target" href="/tvde/viaturas">Viaturas TVDE</Link></li>
            <li><Link className="hover:text-on-dark max-md:tap-target" href="/motoristas">Trabalhar como motorista</Link></li>
            <li><Link className="hover:text-on-dark max-md:tap-target" href="/tvde/minha-conta/candidaturas">A minha candidatura</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-body-small font-semibold uppercase tracking-wider text-on-dark">Contactos</h2>
          <ul className="space-y-2 text-body-small max-md:space-y-0">
            {[{ label: "Rent a Car", contact: RENTACAR_CONTACT }, { label: "TVDE", contact: REGION_CONFIG[region].contact }].map(({ label, contact }) => (
              <li key={label}>
                <p className="font-semibold text-on-dark">{label}</p>
                <div className="flex items-center gap-2"><Phone className="size-4 shrink-0" aria-hidden /><ContactValue kind="phone" value={contact.phone} className="hover:text-on-dark max-md:tap-target" /></div>
                <div className="flex items-center gap-2"><Mail className="size-4 shrink-0" aria-hidden /><ContactValue kind="email" value={contact.email} className="wrap-anywhere hover:text-on-dark max-md:tap-target" /></div>
              </li>
            ))}
            <li className="flex items-center gap-2">
              <InstagramIcon />
              <a className="hover:text-on-dark max-md:tap-target" href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer">
                <span className="sr-only">Instagram: </span>@{INSTAGRAM.handle}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <FacebookIcon />
              <a className="hover:text-on-dark max-md:tap-target" href={FACEBOOK.url} target="_blank" rel="noopener noreferrer">
                <span className="sr-only">Facebook: </span>{FACEBOOK.name}
              </a>
            </li>
          </ul>
        </div>
      </Container>
      {/* Linha legal: obrigatória em Portugal (Livro de Reclamações, RAL, identificação da empresa) */}
      <Container className="flex flex-col gap-3 border-t border-on-dark/10 py-6 text-caption lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <a className="font-semibold text-on-dark underline-offset-4 hover:underline max-md:tap-target" href={COMPLAINTS_BOOK_URL} target="_blank" rel="noopener noreferrer">
            Livro de Reclamações<span className="sr-only"> (abre noutro separador)</span>
          </a>
          <Link className="hover:text-on-dark max-md:tap-target" href="/termos#litigios">Resolução de litígios</Link>
        </div>
        <dl className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {[
            { label: "Empresa", value: COMPANY.legalName },
            { label: "NIF", value: COMPANY.nif },
            { label: "Sede", value: COMPANY.address },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center gap-1">
              <dt>{label}:</dt>
              <dd>{value ?? <Pending>A confirmar</Pending>}</dd>
            </div>
          ))}
        </dl>
      </Container>
      <Container className="flex flex-col gap-3 border-t border-on-dark/10 py-6 text-caption lg:flex-row lg:items-center lg:justify-between">
        <p>© 2026 DÉCADA OUSADA. Todos os direitos reservados.</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <Link className="hover:text-on-dark max-md:tap-target" href="/perguntas-frequentes">Perguntas frequentes</Link>
          <Link className="hover:text-on-dark max-md:tap-target" href="/termos">Termos e condições</Link>
          <Link className="hover:text-on-dark max-md:tap-target" href="/privacidade">Privacidade</Link>
          {META_PIXEL_ID && <CookieSettingsButton className="hover:text-on-dark max-md:tap-target" />}
          <a className="hover:text-on-dark max-md:tap-target" href={regionSwitchHref(other)}>{REGION_CONFIG[other].label}</a>
        </div>
      </Container>
    </footer>
  );
}
