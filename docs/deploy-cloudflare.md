# Teste na Cloudflare

Esta configuração é uma preparação de migração, ainda não aprovada para produção.
O Worker de teste é `decada-ousada`, em https://decada-ousada.marketing-dasprent.workers.dev.
Não alterar DNS nem desligar a Vercel nesta fase.

## Preparação

- Instalar dependências com `npm ci` e validar com `npm run check` e `npm run qa`.
- Gerar o pacote com `npm run cf:build`. A publicação de teste requer autorização e acesso à conta Cloudflare: `npm run cf:deploy`.
- `wrangler.jsonc` configura os assets, imagens e dois namespaces KV de cache. Esses identificadores pertencem à conta usada no teste.
- As variáveis e segredos de produção devem ser configurados no Worker pela pessoa autorizada, sem colocá-los no repositório. Verificar WeGest, autenticação, pagamentos, Turnstile e Instagram antes de qualquer migração.
- Para testar Açores no endereço de teste, usar `/?regiao=acores`.

## Limitações

O cache usa Cloudflare KV (decisão de 2026-12-16: R2 só se for preciso mais tarde).

### Bloqueio: Cache Components (2026-12-16)

O site usa `cacheComponents: true` (`"use cache"`, PPR). O `@opennextjs/cloudflare` 1.21.1 ainda não suporta isto; o suporte está no PR #1318 do OpenNext, por integrar. Sintomas no Worker de teste (`wrangler tail`):

- `Failed to parse postponed state … RangeError ERR_OUT_OF_RANGE`: o Next pede ao `inflateSync` um limite de 500 MiB e o workerd aceita no máximo 128 MiB. A página perde o estado pré-renderizado e o navegador mostra o erro React 419. `experimental.disableResumeDataCacheCompression` não resolveu.
- Cada visita dispara uma revalidação `HEAD /mainland/...` pelo `WORKER_SELF_REFERENCE` que o runtime cancela por "code had hung".

As páginas abrem (200), mas não é estável o suficiente para produção. Caminhos: esperar o PR #1318 sair numa versão; testar a pré-versão do PR (experimental); ou retirar `cacheComponents` do projeto (refatoração em ~39 ficheiros com `"use cache"`, `cacheLife`, `cacheTag`, `connection()`).

Formulários, WeGest, pagamentos e Turnstile ainda não foram validados com segredos de produção.
