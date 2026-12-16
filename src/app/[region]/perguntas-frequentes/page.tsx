import type { Metadata } from "next";

import { FaqJsonLd, FaqList, faqFor } from "@/components/shared/faq";
import { PageHeader } from "@/components/shared/page-header";
import { Container, Section } from "@/components/shared/ui";
import { formatMoney, TVDE_RESERVATION_FEE } from "@/domain/pricing";
import { regionFromParams } from "@/lib/region";

export const metadata: Metadata = { title: "Perguntas frequentes" };

const FEE = formatMoney(TVDE_RESERVATION_FEE);

/** Termos usados no site (glossário do mapa de informação). */
const TERMS: Array<{ term: string; def: string }> = [
  { term: "TVDE", def: "Transporte remunerado de passageiros em viaturas pedidas por aplicação (Uber, Bolt e outras)." },
  { term: "Certificado de motorista TVDE", def: "Documento que habilita a conduzir em TVDE. Válido por 5 anos." },
  { term: "Operador TVDE", def: "Empresa licenciada para prestar o serviço TVDE através das plataformas." },
  { term: "Sinal", def: `Valor pago para confirmar a reserva da viatura TVDE: ${FEE}, descontados na caução no levantamento.` },
  { term: "Caução", def: "Valor de garantia pago no levantamento e devolvido no fim do aluguer, nas condições do contrato." },
  { term: "Franquia", def: "Valor máximo a cargo do condutor em caso de dano coberto pelo seguro." },
  { term: "Km incluídos", def: "Quilómetros que o preço já cobre. Acima disso, cada km tem o custo indicado na viatura." },
  { term: "Período mínimo", def: "Tempo mínimo de aluguer indicado em cada viatura." },
];

export default async function FaqPage({ params }: PageProps<"/[region]/perguntas-frequentes">) {
  const region = await regionFromParams(params);
  const groups = faqFor(region);
  return (
    <>
      <FaqJsonLd groups={groups} />
      <PageHeader title="Perguntas frequentes" crumbs={[{ label: "Perguntas frequentes" }]} />
      <Section>
        <Container className="max-w-3xl space-y-12">
          {groups.map((g) => (
            <section key={g.group}>
              <h2 className="display text-h2">{g.group}</h2>
              <div className="mt-5"><FaqList items={g.items} /></div>
            </section>
          ))}
          <section>
            <h2 className="display text-h2">Termos usados</h2>
            <dl className="mt-5 divide-y divide-line overflow-hidden rounded-panel border border-line bg-panel">
              {TERMS.map(({ term, def }) => (
                <div key={term} className="grid gap-1 px-5 py-4 sm:grid-cols-3 sm:gap-6">
                  <dt className="font-semibold">{term}</dt>
                  <dd className="text-copy-secondary sm:col-span-2">{def}</dd>
                </div>
              ))}
            </dl>
          </section>
        </Container>
      </Section>
    </>
  );
}
