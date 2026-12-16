import { Suspense } from "react";

import { RegionSwitch } from "@/components/layout/region-switch";
import { RacIntro } from "@/components/rentacar/rac-intro";
import { ClosingCta } from "@/components/shared/closing-cta";
import { FaqPreview, pickFaqs } from "@/components/shared/faq";
import { Hero } from "@/components/shared/hero";
import { HeroSearch } from "@/components/shared/hero-search";
import { InstagramFeed } from "@/components/shared/instagram";
import { MobileQuickBar } from "@/components/shared/mobile-quick-bar";
import { PageSkeleton } from "@/components/shared/page-header";
import { Partners } from "@/components/shared/partners";
import { PickupPoints } from "@/components/shared/pickup-points";
import { PriceDisplay } from "@/components/shared/price-display";
import { Testimonials } from "@/components/shared/testimonials";
import { ButtonLink } from "@/components/shared/ui";
import { TvdeHighlights } from "@/components/tvde/tvde-highlights";
import { TvdeProcess } from "@/components/tvde/tvde-process";
import { formatMoney, TVDE_RESERVATION_FEE } from "@/domain/pricing";
import type { Region } from "@/domain/region";
import { regionFromParams, regionSwitchHref } from "@/lib/region";
import { REGION_IMAGERY } from "@/lib/region-imagery";
import { getStartingPrice, listLocations } from "@/services/wegest";

/** Título da hero por região: a mesma promessa, dita para quem está em cada região. */
const HOME_COPY: Record<Region, { title: string; description: string }> = {
  mainland: {
    title: "Encontre a viatura certa para si.",
    description: "Rent a Car ao dia e viaturas TVDE à semana em Portugal Continental.",
  },
  azores: {
    title: "Explore os Açores ao volante.",
    description: "Rent a Car ao dia e viaturas TVDE à semana nos Açores.",
  },
};

/** Perguntas da pré-visualização: duas de Rent a Car e duas de TVDE, todas com resposta. */
const HOME_FAQS = [
  "A reserva fica logo confirmada?",
  "Posso cancelar a reserva?",
  "Quanto pago para reservar uma viatura TVDE?",
  "O pagamento do sinal garante a aprovação?",
];

// Suspense: se o WeGest falhar no build, o conteúdo é gerado no pedido (ver catalog() em services/wegest)
export default function HomePage({ params }: PageProps<"/[region]">) {
  return (
    <Suspense fallback={<PageSkeleton tone="dark" />}>
      <HomeContent params={params} />
    </Suspense>
  );
}

async function HomeContent({ params }: { params: PageProps<"/[region]">["params"] }) {
  const region = await regionFromParams(params);
  const [locations, tvdeLocations, tvdeFrom, racFrom] = await Promise.all([
    listLocations(region, "rentacar"),
    listLocations(region, "tvde"),
    getStartingPrice(region, "tvde"),
    getStartingPrice(region, "rentacar"),
  ]);
  const regionHrefs: Record<Region, string> = { mainland: regionSwitchHref("mainland"), azores: regionSwitchHref("azores") };

  return (
    <>
      {/* Faixa de parceiros oculta por agora, a pedido da equipa (DECISIONS.md 2026-12-16); ficam só os cartões abaixo */}

      {/* Hero: foto da região, a pesquisa com um separador por serviço (doc §7: os dois com o mesmo peso) */}
      <Hero
        region={region}
        dense
        // A foto de Rent a Car fica na secção Rent a Car, logo abaixo (sem a repetir aqui)
        images={[REGION_IMAGERY[region].home, REGION_IMAGERY[region].tvde]}
        title={HOME_COPY[region].title}
        description={HOME_COPY[region].description}
        above={<RegionSwitch current={region} hrefs={regionHrefs} className="w-fit sm:hidden" />}
        side={<HeroSearch racLocations={locations} tvdeLocations={tvdeLocations} />}
      >
        {/* Os dois serviços ditos explicitamente, com a cor de cada um */}
        <ul className="flex flex-wrap gap-3 text-body-small">
          <li className="rounded-button bg-brand px-4 py-2 font-semibold text-on-brand">
            Rent a Car{racFrom !== null && <> desde {formatMoney(racFrom)} por dia</>}
          </li>
          <li className="rounded-button border border-on-dark/40 bg-panel-dark px-4 py-2 font-semibold text-on-dark">
            TVDE{tvdeFrom !== null && <> desde {formatMoney(tvdeFrom)} por semana</>}
          </li>
        </ul>
      </Hero>

      {/* Rent a Car apresentado: para quem é, vantagens, preço desde (a frota fica nas páginas de viaturas) */}
      <RacIntro region={region} from={racFrom} />

      {/* Depoimentos de clientes logo a seguir ao Rent a Car, antes do TVDE (pedido da equipa; DECISIONS.md, 2026-10-12) */}
      <Testimonials service="rentacar" />

      {/* TVDE explicado (sem viaturas): a página inicial não pode falar só de Rent a Car */}
      <TvdeProcess
        title="TVDE: viaturas à semana para motoristas"
        intro={
          <>
            <p>Para motoristas TVDE profissionais: alugue uma viatura à semana, com preço, caução, limite de quilómetros e condições à vista antes de se candidatar.</p>
            {/* Preço semanal e o que se paga para reservar, juntos e fora do parágrafo */}
            {tvdeFrom !== null && (
              <PriceDisplay
                amount={tvdeFrom}
                unit="week"
                prefix="Desde"
                size="lg"
                tone="dark"
                note={`Sinal de ${formatMoney(TVDE_RESERVATION_FEE)} para reservar, descontado na caução`}
                className="mt-6"
              />
            )}
          </>
        }
        actions={
          <>
            <ButtonLink href="/tvde/viaturas" variant="light" size="lg">Ver viaturas TVDE</ButtonLink>
            <ButtonLink href="/tvde" variant="onDark" size="lg">Saber mais</ButtonLink>
          </>
        }
      >
        <TvdeHighlights region={region} />
      </TvdeProcess>

      {/* Parceiros oficiais da empresa (lista da equipa, DECISIONS.md 2026-12-15) */}
      <Partners />

      {/* Localizações (SEO regional, doc §109): só os pontos que a API devolve */}
      <PickupPoints title={region === "azores" ? "Pontos de levantamento nos Açores" : "Pontos de levantamento"} locations={locations} />

      {/* Instagram: últimas publicações de @decada_ousada (pedido da equipa, DECISIONS.md 2026-10-12) */}
      <InstagramFeed />

      {/* Pré-visualização da FAQ: só perguntas já respondidas (mockup de lançamento, DECISIONS.md 2026-12-16) */}
      <FaqPreview items={pickFaqs(region, HOME_FAQS)} />

      {/* Faixa final com os dois serviços, e os mesmos atalhos fixos em telemóvel */}
      <ClosingCta />
      <MobileQuickBar />
    </>
  );
}
