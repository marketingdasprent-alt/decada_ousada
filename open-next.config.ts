// Configuração do adaptador OpenNext para a Cloudflare (docs/deploy-cloudflare.md)
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";
import kvNextTagCache from "@opennextjs/cloudflare/overrides/tag-cache/kv-next-tag-cache";

// KV em vez de R2: vem incluído no plano grátis e chega para o volume do site (DECISIONS.md 2026-12-16)
export default defineCloudflareConfig({
  incrementalCache: kvIncrementalCache,
  tagCache: kvNextTagCache,
  // Revalida as páginas em segundo plano pedindo-as ao próprio Worker (WORKER_SELF_REFERENCE)
  queue: memoryQueue,
});
