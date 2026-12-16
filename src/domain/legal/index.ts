/** Livro de Reclamações Eletrónico (obrigatório nos sites de quem vende a consumidores em Portugal). */
export const COMPLAINTS_BOOK_URL = "https://www.livroreclamacoes.pt";

/** Portal do Consumidor: lista das entidades de resolução alternativa de litígios (RAL). */
export const CONSUMER_PORTAL_URL = "https://www.consumidor.gov.pt";

/**
 * Identificação legal da empresa. `null` = ainda não fornecido pela DÉCADA OUSADA
 * (a interface mostra o marcador de pendente; nunca inventar).
 */
export const COMPANY = {
  legalName: null as string | null,
  nif: null as string | null,
  address: null as string | null,
  /** Entidade de resolução alternativa de litígios a que a empresa aderiu. */
  disputeResolutionEntity: null as string | null,
};
