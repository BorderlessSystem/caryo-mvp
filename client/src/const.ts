export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

export const APP_TITLE = import.meta.env.VITE_APP_TITLE || "App";

export const APP_LOGO = "https://placehold.co/128x128/4CAF50/FFFFFF?text=Caryo";

// Generate login URL at runtime so redirect URI reflects the current origin.
export const getLoginUrl = () => {
  const oauthPortalUrl = import.meta.env.VITE_OAUTH_PORTAL_URL;
  const appId = import.meta.env.VITE_APP_ID;
  const redirectUri = `${window.location.origin}/api/oauth/callback`;
  const state = btoa(redirectUri);

  const url = new URL(`${oauthPortalUrl}/app-auth`);
  url.searchParams.set("appId", appId);
  url.searchParams.set("redirectUri", redirectUri);
  url.searchParams.set("state", state);
  url.searchParams.set("type", "signIn");

  return url.toString();
};

// Language options
export const LANGUAGES = [
  { code: 'pt-BR', name: 'Português (BR)', flag: '🇧🇷' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
] as const;

export type LanguageCode = typeof LANGUAGES[number]['code'];

// Payment methods
export const PAYMENT_METHODS = [
  { value: 'pix', label: 'PIX' },
  { value: 'cash', label: 'Dinheiro' },
  { value: 'card', label: 'Cartão' },
] as const;

// Ride status
export const RIDE_STATUS = {
  pending: 'Pendente',
  accepted: 'Aceita',
  in_progress: 'Em andamento',
  completed: 'Concluída',
  cancelled: 'Cancelada',
} as const;

// Support ticket categories
export const TICKET_CATEGORIES = {
  payment_dispute: 'Disputa de pagamento',
  misconduct: 'Má conduta',
  low_rating_auto: 'Avaliação baixa (automático)',
  other: 'Outro',
} as const;

// Support ticket status
export const TICKET_STATUS = {
  open: 'Aberto',
  in_analysis: 'Em análise',
  resolved: 'Resolvido',
  banned: 'Banido',
  forwarded_authorities: 'Encaminhado às autoridades',
} as const;

// Subscription status
export const SUBSCRIPTION_STATUS = {
  active: 'Ativa',
  inactive: 'Inativa',
  expired: 'Expirada',
} as const;

// Pricing constants
export const PRICING = {
  BASE_PRICE: 15.00, // R$ 15.00 for first 3km
  BASE_DISTANCE_KM: 3,
  PRICE_PER_100M: 0.80, // R$ 0.80 per 100m after 3km
  SUBSCRIPTION_MONTHLY: 200.00, // R$ 200.00 monthly subscription
} as const;

// Map constants
export const MAP_CONFIG = {
  DEFAULT_CENTER: { lat: -23.5505, lng: -46.6333 }, // São Paulo
  DEFAULT_ZOOM: 13,
  SEARCH_RADIUS_KM: 5,
} as const;
