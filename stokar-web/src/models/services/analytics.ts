import posthog from 'posthog-js';
import type { User } from '../types';

/**
 * Análise de uso com o PostHog.
 * Sem VITE_POSTHOG_KEY no .env nada é enviado (útil no desenvolvimento local).
 *
 * Privacidade (LGPD): o site mostra dados de clientes (nome, CPF/CNPJ, endereço, chat).
 * Por isso nenhum texto da tela vai para o PostHog: a gravação de sessão mascara campos e textos,
 * e os cliques registram o elemento, não o que está escrito nele. A pessoa é identificada só pelo id e pela função.
 */
const KEY = import.meta.env.VITE_POSTHOG_KEY as string | undefined;
const HOST = (import.meta.env.VITE_POSTHOG_HOST as string | undefined) || 'https://us.i.posthog.com';

let enabled = false;

export function initAnalytics(): void {
  if (!KEY || enabled) return;
  posthog.init(KEY, {
    api_host: HOST,
    // site com react-router: registra a troca de rota como pageview
    capture_pageview: 'history_change',
    capture_pageleave: true,
    // só cria perfil de pessoa para quem fez login
    person_profiles: 'identified_only',
    // cliques sem o texto do elemento clicado (pode ser nome de cliente, CPF...)
    mask_all_text: true,
    session_recording: {
      maskAllInputs: true,
      maskTextSelector: '*',
    },
  });
  posthog.register({ app: 'stokar-web' });
  enabled = true;
}

/** Liga os eventos à pessoa logada (mesmo id usado na API). */
export function identifyUser(user: User): void {
  if (!enabled) return;
  posthog.identify(user.id, { role: user.role });
}

/** Ao sair: o próximo login no mesmo navegador começa como outra pessoa. */
export function resetAnalytics(): void {
  if (!enabled) return;
  posthog.reset();
}

/** Evento de negócio. Mande ids, status e contagens; nunca nomes, documentos ou textos digitados. */
export function track(event: string, properties?: Record<string, string | number | boolean | null>): void {
  if (!enabled) return;
  posthog.capture(event, properties);
}
