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

### Cache Components retirado (caminho B, 2026-12-17)

O `@opennextjs/cloudflare` 1.21.1 não suporta `cacheComponents` (suporte no PR #1318 do OpenNext, por integrar). Com ele ligado, o Worker dava `Failed to parse postponed state … RangeError ERR_OUT_OF_RANGE` (erro React 419 no navegador) e revalidações `HEAD` canceladas por "code had hung".

Por isso o projeto deixou de usar `cacheComponents` e `partialPrefetching`:

- Catálogo WeGest (locais, categorias, viaturas, extras, coberturas) e Instagram em `unstable_cache`, revistos a cada 60 s e com as etiquetas `wegest:*` e `instagram` (o webhook continua a usar `revalidateTag("wegest:vehicles")`). Na Cloudflare esta cache fica no KV.
- Uma falha do WeGest não fica em cache: o erro sobe e o pedido seguinte tenta de novo.
- As páginas são geradas em cada pedido (o cabeçalho lê a sessão); o sitemap também (`dynamic = "force-dynamic"`). Não há revalidações em segundo plano.

Quando o OpenNext suportar Cache Components, pode voltar-se a ligá-lo; não é preciso.

## Variáveis

As 14 variáveis de Production da Vercel estão no Worker: 9 como Secrets e 5 `NEXT_PUBLIC_*` incorporadas no build. O build local precisa delas no ambiente (as `NEXT_PUBLIC_*` e as do servidor, porque o build lê o catálogo). Com o Workers Builds, ficam nas Build variables.
