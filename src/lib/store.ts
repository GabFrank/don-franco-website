import siteData from '../content/site.json';
import { getTextBlock, type PublicContent } from './content-api';

/** Tienda online: link en el menú, botón en la portada y sección propia.
 *  Se configura sin código con los bloques de texto de la sección «store» (panel o MCP):
 *  store.enabled ("true"/"false"), store.url, store.label, store.title, store.description, store.badge.
 *  Si un bloque no está, vale lo de site.json → store. */
export interface StoreConfig {
  enabled: boolean;
  url: string;
  label: string;
  title: string;
  description: string;
  badge: string;
}

const defaults = (siteData as { store?: Partial<StoreConfig> }).store ?? {};

export function getStoreConfig(content: PublicContent): StoreConfig {
  const t = (k: keyof StoreConfig) => getTextBlock(content, 'store', `store.${k}`);
  const enabledRaw = t('enabled');
  const enabled = enabledRaw != null ? /^(true|1|s[ií]|on)$/i.test(enabledRaw.trim()) : defaults.enabled === true;
  const url = (t('url') || defaults.url || '').trim();
  return {
    enabled: enabled && /^https?:\/\//i.test(url),
    url,
    label: t('label') || defaults.label || 'Pedí online',
    title: t('title') || defaults.title || 'Pedí online',
    description: t('description') || defaults.description || '',
    badge: t('badge') ?? defaults.badge ?? '',
  };
}
