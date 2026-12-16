export interface PartnerLogo {
  src: string;
  /** Medida de apresentação, em px: acertada marca a marca para terem peso visual semelhante. */
  width: number;
  height: number;
}

export interface Partner {
  name: string;
  /** Logótipo oficial a cores, para fundo claro. Sem ele, mostra-se o nome. */
  logo?: PartnerLogo;
  /** Versão oficial para fundo escuro, usada na faixa. Sem ela, a faixa mostra o nome. */
  logoOnDark?: PartnerLogo;
}

const logo = (file: string, width: number, height: number): PartnerLogo => ({ src: `/brand/parceiros/${file}`, width, height });

/**
 * Parceiros oficiais da DÉCADA OUSADA (lista da equipa, 2026-12-15, com a BV Seguros no lugar da Useful Car desde 2026-12-16). Só entram nomes confirmados.
 * Origem de cada ficheiro: DECISIONS.md, 2026-12-16.
 */
export const PARTNERS: readonly Partner[] = [
  { name: "Uber", logo: logo("uber.svg", 111, 39), logoOnDark: logo("uber-claro.svg", 60, 21) },
  { name: "Bolt", logo: logo("bolt.webp", 108, 63), logoOnDark: logo("bolt-claro.webp", 50, 29) },
  { name: "BP", logo: logo("bp.svg", 72, 96), logoOnDark: logo("bp.svg", 27, 36) },
  { name: "Repsol", logo: logo("repsol.svg", 171, 40), logoOnDark: logo("repsol-claro.svg", 124, 29) },
  { name: "Santander", logo: logo("santander.svg", 186, 33), logoOnDark: logo("santander-claro.svg", 118, 21) },
  { name: "Razão Dinâmica", logo: logo("razao-dinamica.webp", 126, 96), logoOnDark: logo("razao-dinamica-claro.svg", 121, 32) },
  // Versão clara feita por nós a partir do PNG oficial: trocar quando a BV Seguros enviar a sua
  { name: "BV Seguros", logo: logo("bv-seguros.png", 107, 96), logoOnDark: logo("bv-seguros-claro.png", 126, 29) },
  { name: "Use Auto", logo: logo("use-auto.webp", 163, 83), logoOnDark: logo("use-auto-claro.webp", 117, 20) },
];
