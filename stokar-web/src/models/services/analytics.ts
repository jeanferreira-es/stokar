import type { User } from '../types';

/**
 * Análise de uso com o Umami (https://umami.is).
 * Sem VITE_UMAMI_WEBSITE_ID no .env nada é carregado nem enviado (útil no desenvolvimento local).
 *
 * Privacidade (LGPD): o site mostra dados de clientes (nome, CPF/CNPJ, endereço, chat).
 * Por isso o Umami recebe só páginas e eventos de negócio, sem nada que identifique cliente:
 * - ids nas URLs (/solicitacoes/<uuid>) viram ":id" e a query string não é enviada;
 * - a pessoa logada é identificada só pelo id e pela função, nunca por nome ou e-mail;
 * - os eventos levam status, tipos e contagens; nunca nomes, documentos ou textos digitados.
 */

type EventValue = string | number | boolean | null | undefined;
export type EventData = Record<string, EventValue>;

interface UmamiTracker {
  track: (name: string, data?: Record<string, string | number | boolean | null>) => void;
  identify: (id: string, data?: Record<string, string | number | boolean | null>) => void;
}

type BeforeSend = (type: string, payload: Record<string, unknown>) => Record<string, unknown>;

declare global {
  interface Window {
    umami?: UmamiTracker;
    stokarUmamiBeforeSend?: BeforeSend;
  }
}

const WEBSITE_ID = import.meta.env.VITE_UMAMI_WEBSITE_ID as string | undefined;
const SCRIPT_URL = (import.meta.env.VITE_UMAMI_SCRIPT_URL as string | undefined) || 'https://cloud.umami.is/script.js';
const DOMAINS = import.meta.env.VITE_UMAMI_DOMAINS as string | undefined;

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;

/** /solicitacoes/3f2a...?c=1 → /solicitacoes/:id (agrupa as telas de detalhe e não expõe ids). */
function scrubUrl(value: unknown) {
  if (typeof value !== 'string' || !value) return value;
  return value.split(/[?#]/)[0].replace(UUID, ':id');
}

function clean(data: EventData) {
  const out: Record<string, string | number | boolean | null> = {};
  for (const [key, value] of Object.entries(data)) if (value !== undefined) out[key] = value;
  return out;
}

let enabled = false;
// Chamadas feitas antes do script terminar de carregar (ex.: identify ao restaurar a sessão)
let pending: Array<(umami: UmamiTracker) => void> = [];

function run(fn: (umami: UmamiTracker) => void) {
  if (!enabled) return;
  if (window.umami) fn(window.umami);
  else pending.push(fn);
}

export function initAnalytics(): void {
  if (!WEBSITE_ID || enabled) return;
  enabled = true;

  window.stokarUmamiBeforeSend = (_type, payload) => ({
    ...payload,
    url: scrubUrl(payload.url),
    referrer: scrubUrl(payload.referrer),
  });

  const script = document.createElement('script');
  script.defer = true;
  script.src = SCRIPT_URL;
  script.dataset.websiteId = WEBSITE_ID;
  script.dataset.beforeSend = 'stokarUmamiBeforeSend';
  script.dataset.excludeSearch = 'true';
  script.dataset.excludeHash = 'true';
  // Core Web Vitals (tempo de carregamento, interação) no painel de desempenho
  script.dataset.performance = 'true';
  if (DOMAINS) script.dataset.domains = DOMAINS;
  script.onload = () => {
    const umami = window.umami;
    if (umami) pending.forEach((fn) => fn(umami));
    pending = [];
  };
  // Bloqueador de anúncios ou rede fora: o site segue normal, só sem análise
  script.onerror = () => {
    enabled = false;
    pending = [];
  };
  document.head.appendChild(script);
}

/** Liga os eventos da sessão à pessoa logada (mesmo id usado na API) e à sua função. */
export function identifyUser(user: Pick<User, 'id' | 'role'>): void {
  run((umami) => umami.identify(user.id, { funcao: user.role }));
}

/** Evento de negócio. Mande ids anônimos, status, tipos e contagens; nunca nomes, documentos ou textos digitados. */
export function track(event: string, data?: EventData): void {
  run((umami) => (data ? umami.track(event, clean(data)) : umami.track(event)));
}
