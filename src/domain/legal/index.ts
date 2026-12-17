/** Livro de Reclamações Eletrónico (obrigatório nos sites de quem vende a consumidores em Portugal). */
export const COMPLAINTS_BOOK_URL = "https://www.livroreclamacoes.pt";

/** Portal do Consumidor: lista das entidades de resolução alternativa de litígios (RAL). */
export const CONSUMER_PORTAL_URL = "https://www.consumidor.gov.pt";

/**
 * Identificação legal da empresa. `null` = ainda não fornecido pela DÉCADA OUSADA
 * (a interface mostra o marcador de pendente; nunca inventar).
 * Firma, NIF e sede: registos públicos (eInforma, Iberinform, nif.pt), 2026-12-17;
 * a mesma morada da ficha Google "Década Ousada Açores" (DECISIONS.md).
 */
export const COMPANY = {
  legalName: "Década Ousada, Lda." as string | null,
  nif: "515127850" as string | null,
  address: "Rua do Mourato, 70 A, 9600-224 Ribeira Grande (Açores)" as string | null,
  /** Entidade de resolução alternativa de litígios a que a empresa aderiu. */
  disputeResolutionEntity: null as string | null,
};
