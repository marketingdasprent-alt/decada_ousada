import { ButtonLink, Container } from "./ui";

/** Faixa final da homepage: os dois serviços, lado a lado, antes do rodapé. */
export function ClosingCta() {
  return (
    // -mb-24 anula o mt-24 do rodapé: a faixa encosta ao rodapé, sem uma tira clara no meio
    <section aria-labelledby="cta-final-titulo" className="-mb-24 bg-brand text-on-brand">
      <Container className="flex flex-col gap-6 py-14 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <h2 id="cta-final-titulo" className="display text-h2">Pronto para conduzir?</h2>
          <p className="mt-3 text-on-brand/85">Escolha o local e as datas para ver as viaturas livres, ou veja as viaturas TVDE à semana.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/rent-a-car" variant="light" size="lg">Pesquisar Rent a Car</ButtonLink>
          <ButtonLink href="/tvde/viaturas" variant="onDark" size="lg">Ver viaturas TVDE</ButtonLink>
        </div>
      </Container>
    </section>
  );
}
