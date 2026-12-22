import "server-only";

import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import { cache } from "react";

import type { ApplicationForm, TvdeApplication } from "@/domain/application";
import type { Availability } from "@/domain/availability";
import { RAC_MAX_ADVANCE_DAYS, type Booking, type CancellationPreview, type Coverage, type Extra, type RentalSearch, type SelectedExtra } from "@/domain/booking";
import type { Customer, CustomerInput, CustomerType, Invoice } from "@/domain/customer";
import type { Location } from "@/domain/location";
import type { ProductType, VehicleOffer } from "@/domain/offer";
import type { Quote } from "@/domain/pricing";
import type { Region } from "@/domain/region";
import { getOffer, type Vehicle, type VehicleCategory } from "@/domain/vehicle";
import { addDays, toApiDateTime } from "@/lib/dates";

import { httpTransport } from "./http-transport";
import {
  customerInputToWg,
  mapApplication,
  mapApplicationForm,
  mapAvailability,
  mapBooking,
  mapCategory,
  mapCoverage,
  mapCustomer,
  mapExtra,
  mapInvoice,
  mapLocation,
  mapQuote,
  mapVehicle,
} from "./mappers";
import { mockTransport } from "./mock/transport";
import type { WeGestTransport } from "./transport";
import { REGION_CODE, WeGestError } from "./types";

export { WeGestError } from "./types";

/**
 * Serviço WeGest: a ÚNICA porta de entrada da app para dados operacionais.
 *
 * WEGEST_MODE=mock  → dados de demonstração em memória (por omissão)
 * WEGEST_MODE=http  → API real (https://api.wegest.pt/v1)
 *
 * Cache (doc §90): catálogo até 5 min (limite da própria API);
 * preço, disponibilidade, reservas e candidaturas nunca em cache.
 */
function transport(): WeGestTransport {
  return process.env.WEGEST_MODE === "http" ? httpTransport : mockTransport;
}

export const integrationMode = () => transport().mode;

/**
 * Pedidos online (reservas Rent a Car e candidaturas TVDE) ligados?
 * No mock, sempre. Com a API real só com WEGEST_PEDIDOS_ONLINE=on: um pedido cria uma
 * reserva ou candidatura verdadeira no WeGest, por isso só se liga quando os pagamentos,
 * a base de dados e o CAPTCHA estiverem prontos (docs/wegest/integracao.md).
 */
export const onlineRequestsEnabled = () => integrationMode() === "mock" || process.env.WEGEST_PEDIDOS_ONLINE === "on";

const PRODUCT_CODE: Record<ProductType, "RAC" | "TVDE"> = { rentacar: "RAC", tvde: "TVDE" };

// ───────────────────────────── Catálogo (cacheável) ─────────────────────────────

/**
 * Catálogo em unstable_cache (cache de dados do Next; na Cloudflare fica no KV), revisto
 * a cada 5 minutos e invalidado por etiqueta (webhook → revalidateTag). Uma falha do WeGest
 * não fica em cache: o erro sobe (attempt → ErrorState, ou error.tsx) e o pedido seguinte
 * tenta outra vez. A chave inclui o modo (mock/http) para não misturar dados.
 * O build não depende do WeGest: se falhar na pré-renderização, connection() passa a página
 * para o pedido do visitante em vez de partir o build; no pedido não faz nada e o erro sobe.
 * Os dados passam por JSON: só valores simples (sem Date, Map, etc.).
 */
// 5 min, o máximo que a API permite: na Cloudflare cada instância nova pede o catálogo inteiro
// (cerca de 55 pedidos) e a 60 s o limite de 120 pedidos/min por chave chegou a ser excedido (429, 2026-12-17)
const CATALOG_REVALIDATE = 300;

/**
 * Na pré-renderização, connection() lança o sinal do Next que passa a página para o pedido.
 * Em generateStaticParams o Next recusa connection() com outro erro: aí ignora-se e sobe o
 * WeGestError (lib/static-params gera essas páginas a pedido).
 */
async function toRequestTime() {
  try {
    await connection();
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e && e.digest === "DYNAMIC_SERVER_USAGE") throw e;
  }
}

function cachedCatalog<A extends unknown[], T>(name: string, tags: string[], load: (...args: A) => Promise<T>) {
  return async (...args: A): Promise<T> => {
    try {
      return await unstable_cache(load, ["wegest", name, integrationMode()], { tags, revalidate: CATALOG_REVALIDATE })(...args);
    } catch (err) {
      if (err instanceof WeGestError) await toRequestTime();
      throw err;
    }
  };
}

const cachedListLocations = cachedCatalog("locations", ["wegest:locations"], async (region: Region, product?: ProductType) => {
  const raw = await transport().listLocations(REGION_CODE[region]);
  const locations = raw.map(mapLocation);
  return product ? locations.filter((l) => !l.products || l.products.includes(product)) : locations;
});

export async function listLocations(region: Region, product?: ProductType): Promise<Location[]> {
  return cachedListLocations(region, product);
}

const cachedListCategories = cachedCatalog("categories", ["wegest:categories"], async () =>
  (await transport().listCategories()).map(mapCategory),
);

export async function listCategories(): Promise<VehicleCategory[]> {
  return cachedListCategories();
}

const cachedListVehicles = cachedCatalog("vehicles", ["wegest:vehicles"], async (region: Region, product?: ProductType) => {
  const t = transport();
  const regionCode = REGION_CODE[region];
  const [raw, categories, locations] = await Promise.all([
    t.listVehicles({ regionCode, product: product ? PRODUCT_CODE[product] : undefined }),
    t.listCategories(),
    t.listLocations(regionCode),
  ]);
  return raw.map((v) => mapVehicle(v, { categories, locations }));
});

export async function listVehicles(region: Region, product?: ProductType): Promise<Vehicle[]> {
  return cachedListVehicles(region, product);
}

// Metadata and page share one catalogue lookup per render, including a cold cache.
export const getVehicleBySlug = cache(async function getVehicleBySlug(region: Region, slug: string): Promise<Vehicle | null> {
  const all = await listVehicles(region);
  return all.find((v) => v.slug === slug) ?? null;
});

export async function getVehicleById(region: Region, id: string): Promise<Vehicle | null> {
  const all = await listVehicles(region);
  return all.find((v) => v.id === id) ?? null;
}

const cachedListExtras = cachedCatalog("extras", ["wegest:extras"], async (region: Region) =>
  (await transport().listExtras({ regionCode: REGION_CODE[region] })).map(mapExtra),
);

export async function listExtras(region: Region): Promise<Extra[]> {
  return cachedListExtras(region);
}

const cachedListCoverages = cachedCatalog("coverages", ["wegest:coverages"], async (region: Region) =>
  (await transport().listCoverages({ regionCode: REGION_CODE[region] })).map(mapCoverage),
);

export async function listCoverages(region: Region): Promise<Coverage[]> {
  return cachedListCoverages(region);
}

/** "Desde X €/semana" para a homepage: calculado sobre ofertas devolvidas pela API. */
export async function getStartingPrice(region: Region, product: ProductType): Promise<number | null> {
  const vehicles = await listVehicles(region, product);
  const prices = vehicles.map((v) => getOffer(v, product)?.pricing.amount).filter((n): n is number => typeof n === "number");
  return prices.length ? Math.min(...prices) : null;
}

// ───────────────────────────── Disponibilidade (sem cache) ─────────────────────────────

export interface RentACarResult {
  vehicle: Vehicle;
  offer: VehicleOffer;
  availability: Availability;
  /** Preço total do período, devolvido pela API (cotação base, sem extras). */
  quote: Quote;
}

export async function searchRentACar(search: RentalSearch): Promise<RentACarResult[]> {
  await connection();
  const t = transport();
  const [vehicles, availability] = await Promise.all([
    listVehicles(search.region, "rentacar"),
    t.searchAvailability({
      regionCode: REGION_CODE[search.region],
      product: "RAC",
      pickupLocationId: search.pickupLocationId,
      returnLocationId: search.returnLocationId,
      pickupDatetime: toApiDateTime(search.pickupAt, search.region),
      returnDatetime: toApiDateTime(search.returnAt, search.region),
    }),
  ]);
  const results = await Promise.all(
    availability.map(async (a) => {
      const vehicle = vehicles.find((v) => v.id === a.vehicle_id);
      const offer = vehicle && getOffer(vehicle, "rentacar");
      if (!vehicle || !offer) return null;
      // A API real já devolve o preço do período na disponibilidade; o mock não
      if (a.quote) return { vehicle, offer, availability: mapAvailability(a), quote: mapQuote(a.quote) };
      const quote = await t.quote({
        vehicleId: vehicle.id,
        rateId: offer.id,
        pickupLocationId: search.pickupLocationId,
        returnLocationId: search.returnLocationId,
        pickupDatetime: toApiDateTime(search.pickupAt, search.region),
        returnDatetime: toApiDateTime(search.returnAt, search.region),
        extras: [],
      });
      return { vehicle, offer, availability: mapAvailability(a), quote: mapQuote(quote) };
    }),
  );
  return results.filter((r): r is RentACarResult => r !== null);
}

/**
 * Pesquisa sem resultados: outras datas com a mesma duração e as mesmas horas que têm
 * viaturas livres, perguntadas ao WeGest (nunca adivinhadas). No máximo `limit`.
 */
export async function suggestRentACarDates(search: RentalSearch, limit = 3): Promise<Array<{ search: RentalSearch; count: number }>> {
  await connection();
  const t = transport();
  const today = new Date().toISOString().slice(0, 10);
  const lastPickup = addDays(today, RAC_MAX_ADVANCE_DAYS);
  const shift = (local: string, days: number) => `${addDays(local, days)}${local.slice(10)}`;
  const candidates = [1, 2, 3, 7, -1, -2]
    .map((d) => ({ ...search, pickupAt: shift(search.pickupAt, d), returnAt: shift(search.returnAt, d) }))
    .filter((s) => s.pickupAt.slice(0, 10) <= lastPickup && new Date(toApiDateTime(s.pickupAt, s.region)).getTime() > Date.now());
  const checked = await Promise.all(
    candidates.map(async (s) => {
      try {
        const res = await t.searchAvailability({
          regionCode: REGION_CODE[s.region],
          product: "RAC",
          pickupLocationId: s.pickupLocationId,
          returnLocationId: s.returnLocationId,
          pickupDatetime: toApiDateTime(s.pickupAt, s.region),
          returnDatetime: toApiDateTime(s.returnAt, s.region),
        });
        return { search: s, count: res.filter((a) => a.status !== "UNAVAILABLE").length };
      } catch {
        return { search: s, count: 0 };
      }
    }),
  );
  return checked
    .filter((c) => c.count > 0)
    .slice(0, limit)
    .sort((a, b) => a.search.pickupAt.localeCompare(b.search.pickupAt));
}

export async function checkVehicleAvailability(params: {
  region: Region;
  product: ProductType;
  vehicleId: string;
  pickupLocationId: string;
  returnLocationId?: string;
  pickupAt: string;
  returnAt?: string;
}): Promise<Availability> {
  await connection();
  const res = await transport().searchAvailability({
    regionCode: REGION_CODE[params.region],
    product: PRODUCT_CODE[params.product],
    vehicleId: params.vehicleId,
    pickupLocationId: params.pickupLocationId,
    returnLocationId: params.returnLocationId,
    pickupDatetime: toApiDateTime(params.pickupAt, params.region),
    returnDatetime: params.returnAt ? toApiDateTime(params.returnAt, params.region) : undefined,
  });
  const hit = res.find((r) => r.vehicle_id === params.vehicleId);
  return hit ? mapAvailability(hit) : { status: "unavailable", checkedAt: new Date().toISOString() };
}

export async function quoteRentACar(params: {
  vehicleId: string;
  offerId: string;
  search: RentalSearch;
  extras: SelectedExtra[];
  coverageId?: string | null;
}): Promise<Quote> {
  await connection();
  const q = await transport().quote({
    vehicleId: params.vehicleId,
    rateId: params.offerId,
    pickupLocationId: params.search.pickupLocationId,
    returnLocationId: params.search.returnLocationId,
    pickupDatetime: toApiDateTime(params.search.pickupAt, params.search.region),
    returnDatetime: toApiDateTime(params.search.returnAt, params.search.region),
    extras: params.extras.map((e) => ({ extra_id: e.extraId, qty: e.quantity })),
    coverageId: params.coverageId,
  });
  return mapQuote(q);
}

// ───────────────────────────── Clientes ─────────────────────────────

export async function upsertCustomer(type: CustomerType, input: CustomerInput, existingId?: string): Promise<Customer> {
  await connection();
  const t = transport();
  const payload = customerInputToWg(input);
  if (existingId) return mapCustomer(await t.updateCustomer(existingId, payload));
  return mapCustomer(
    await t.createCustomer({ ...(payload as Required<typeof payload>), customer_type: type === "tvde" ? "TVDE" : "RAC" }),
  );
}

export async function updateCustomer(customerId: string, input: Partial<CustomerInput>): Promise<Customer> {
  await connection();
  return mapCustomer(await transport().updateCustomer(customerId, customerInputToWg(input)));
}

export async function getCustomer(customerId: string): Promise<Customer | null> {
  await connection();
  const c = await transport().getCustomer(customerId);
  return c ? mapCustomer(c) : null;
}

export async function findCustomerByEmail(email: string, type: CustomerType): Promise<Customer | null> {
  await connection();
  const c = await transport().findCustomerByEmail(email, type === "tvde" ? "TVDE" : "RAC");
  return c ? mapCustomer(c) : null;
}

// ───────────────────────────── Reservas Rent a Car ─────────────────────────────

export async function createBooking(input: {
  customerId: string;
  quoteId: string;
  vehicleId: string;
  offerId: string;
  search: RentalSearch;
  extras: SelectedExtra[];
  coverageId?: string | null;
  driver: { birthDate: string; licenseNumber: string; licenseExpiry: string; licenseCountry: string };
  message?: string;
  paymentReference?: string;
  idempotencyKey: string;
  expectedTotal: number;
  accountToken?: string;
}): Promise<Booking> {
  await connection();
  const b = await transport().createBooking({
    customerId: input.customerId,
    quoteId: input.quoteId,
    vehicleId: input.vehicleId,
    rateId: input.offerId,
    pickupLocationId: input.search.pickupLocationId,
    returnLocationId: input.search.returnLocationId,
    pickupDatetime: toApiDateTime(input.search.pickupAt, input.search.region),
    returnDatetime: toApiDateTime(input.search.returnAt, input.search.region),
    extras: input.extras.map((e) => ({ extra_id: e.extraId, qty: e.quantity })),
    coverageId: input.coverageId,
    driver: input.driver,
    message: input.message,
    paymentReference: input.paymentReference,
    idempotencyKey: input.idempotencyKey,
    expectedTotal: input.expectedTotal,
    accountToken: input.accountToken,
  });
  return mapBooking(b);
}

export async function getBooking(bookingId: string): Promise<Booking | null> {
  await connection();
  const b = await transport().getBooking(bookingId);
  return b ? mapBooking(b) : null;
}

export async function listCustomerBookings(customerId: string): Promise<Booking[]> {
  await connection();
  const list = await transport().listCustomerBookings(customerId);
  return list.map(mapBooking).sort((a, b) => b.pickupAt.localeCompare(a.pickupAt));
}

export async function previewCancellation(bookingId: string): Promise<CancellationPreview> {
  await connection();
  return transport().previewCancellation(bookingId);
}

export async function cancelBooking(bookingId: string): Promise<Booking> {
  await connection();
  return mapBooking(await transport().cancelBooking(bookingId));
}

export async function listCustomerInvoices(customerId: string): Promise<Invoice[]> {
  await connection();
  return (await transport().listCustomerInvoices(customerId)).map(mapInvoice);
}

// ───────────────────────────── TVDE ─────────────────────────────

export async function getApplicationForm(region: Region): Promise<ApplicationForm> {
  await connection();
  return mapApplicationForm(await transport().getApplicationForm(REGION_CODE[region]));
}

/**
 * Candidatura TVDE. A viatura é opcional: o cadastro do motorista não depende dela
 * (modelo_pretendido_id e data_inicio_pretendida são opcionais na API).
 */
export async function createApplication(input: {
  region: Region;
  customerId: string;
  vehicleId?: string;
  offerId?: string;
  pickupAt?: string;
  pickupLocationId?: string;
  formData: Record<string, string>;
  driverToken?: string;
}): Promise<TvdeApplication> {
  await connection();
  return mapApplication(
    await transport().createApplication({
      customerId: input.customerId,
      vehicleId: input.vehicleId,
      rateId: input.offerId,
      pickupDatetime: input.pickupAt ? toApiDateTime(input.pickupAt, input.region) : undefined,
      pickupLocationId: input.pickupLocationId,
      formData: input.formData,
      driverToken: input.driverToken,
    }),
  );
}

export async function getApplication(applicationId: string): Promise<TvdeApplication | null> {
  await connection();
  const a = await transport().getApplication(applicationId);
  return a ? mapApplication(a) : null;
}

export async function listCustomerApplications(customerId: string): Promise<TvdeApplication[]> {
  await connection();
  const list = await transport().listCustomerApplications(customerId);
  return list.map(mapApplication).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function uploadApplicationDocument(
  applicationId: string,
  doc: { docType: string; fileName: string; mimeType: string; content: ArrayBuffer },
): Promise<TvdeApplication> {
  await connection();
  return mapApplication(await transport().uploadApplicationDocument(applicationId, doc));
}

export async function submitApplication(applicationId: string, paymentReference: string): Promise<TvdeApplication> {
  await connection();
  return mapApplication(await transport().submitApplication(applicationId, paymentReference));
}

export async function pingWeGest() {
  await connection();
  return transport().ping();
}
