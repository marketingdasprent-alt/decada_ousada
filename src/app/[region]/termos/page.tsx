import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { PageHeader } from "@/components/shared/page-header";
import { Pending } from "@/components/shared/pending";
import { Notice } from "@/components/shared/states";
import { Container, Section } from "@/components/shared/ui";
import { COMPANY, COMPLAINTS_BOOK_URL, CONSUMER_PORTAL_URL } from "@/domain/legal";
import { formatMoney, TVDE_RESERVATION_FEE } from "@/domain/pricing";

// Fica fora do índice até o texto da DÉCADA OUSADA chegar (sem termos reais, não deve aparecer em pesquisas)
export const metadata: Metadata = { title: "Termos e condições", robots: { index: false } };

const FEE = formatMoney(TVDE_RESERVATION_FEE);
const TO_SUPPLY = "Texto a fornecer pela DÉCADA OUSADA";

type Topic = { title: string; body?: ReactNode };
type Part = { id: string; title: string; intro?: ReactNode; topics: Topic[] };

/**
 * Estrutura dos termos, pronta para receber o texto da DÉCADA OUSADA. Cada âncora (`id`)
 * pode ser ligada a partir do checkout e da candidatura. Só entram factos já confirmados
 * (sinal TVDE, regras do produto); o resto fica marcado como pendente (AGENTS.md, regra 4).
 */
const PARTS: Part[] = [
  {
    id: "rent-a-car",
    title: "Rent a Car",
    topics: [
      { title: "Condições de aluguer" },
      { title: "Condutor: idade, carta e documentos" },
      { title: "Caução e franquia" },
      { title: "Combustível e quilómetros" },
      { title: "Atrasos na devolução" },
      { title: "Cancelamento e alterações" },
    ],
  },
  {
    id: "tvde",
    title: "TVDE",
    topics: [
      { title: "Candidatura e análise" },
      {
        title: "Sinal de reserva",
        body: (
          <p>
            Para reservar uma viatura TVDE paga um sinal de {FEE}. O sinal confirma a reserva da viatura e é descontado na caução quando a levanta. O pagamento do sinal não significa que a candidatura está aprovada: a candidatura é analisada pela DÉCADA OUSADA.
          </p>
        ),
      },
      { title: "Devolução do sinal se a candidatura não for aprovada" },
      { title: "Caução" },
      { title: "Contrato, período mínimo e devolução da viatura" },
    ],
  },
  {
    id: "pagamentos",
    title: "Pagamentos",
    topics: [{ title: "Meios de pagamento, prazos e faturação" }],
  },
  {
    id: "litigios",
    title: "Reclamações e resolução de litígios",
    intro: (
      <>
        <p>
          Pode apresentar uma reclamação no{" "}
          <a href={COMPLAINTS_BOOK_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-brand underline underline-offset-4">
            Livro de Reclamações Eletrónico<span className="sr-only"> (abre noutro separador)</span>
          </a>
          .
        </p>
        <p>
          Em caso de litígio de consumo, pode recorrer a uma entidade de resolução alternativa de litígios. A lista das entidades está no{" "}
          <a href={CONSUMER_PORTAL_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-brand underline underline-offset-4">
            Portal do Consumidor<span className="sr-only"> (abre noutro separador)</span>
          </a>
          .
        </p>
      </>
    ),
    topics: [{ title: "Entidade de resolução alternativa de litígios aderida", body: COMPANY.disputeResolutionEntity ? <p>{COMPANY.disputeResolutionEntity}</p> : undefined }],
  },
  {
    id: "lei-aplicavel",
    title: "Lei aplicável e foro",
    topics: [{ title: "Lei aplicável e tribunal competente" }],
  },
];

export default function TermsPage() {
  return (
    <>
      <PageHeader title="Termos e condições" crumbs={[{ label: "Termos e condições" }]} />
      <Section>
        <Container className="max-w-3xl space-y-12">
          <Notice title="Conteúdo em validação">O texto dos termos e condições aguarda a versão final da DÉCADA OUSADA. As secções marcadas ainda não têm texto.</Notice>

          <nav aria-label="Secções dos termos">
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-body-small">
              {PARTS.map((p) => (
                <li key={p.id}><Link href={`#${p.id}`} className="font-medium text-brand underline underline-offset-4 max-md:tap-target">{p.title}</Link></li>
              ))}
            </ul>
          </nav>

          {PARTS.map((p) => (
            <section key={p.id} id={p.id} className="scroll-mt-28">
              <h2 className="display text-h2">{p.title}</h2>
              {p.intro && <div className="mt-4 space-y-3 text-copy-secondary">{p.intro}</div>}
              <div className="mt-6 space-y-6">
                {p.topics.map((t) => (
                  <div key={t.title}>
                    <h3 className="text-body-large font-semibold">{t.title}</h3>
                    <div className="mt-2 space-y-3 text-copy-secondary">{t.body ?? <Pending>{TO_SUPPLY}</Pending>}</div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </Container>
      </Section>
    </>
  );
}
