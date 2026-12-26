import { useEffect } from 'react';

export const SITE_URL = 'https://mhaekal.my.id';
export const BIO_SUBDOMAIN_URL = 'https://bio.mhaekal.my.id';
export const DEFAULT_OG_IMAGE_URL = `${SITE_URL}/OG-Banner.png`;
export const DEFAULT_OG_IMAGE_ALT =
  'Muhammad Haekal Syamputra — Finance, Accounting, Tax & Audit Portfolio';
export const DEFAULT_SITE_NAME = 'Haekal | Portofolio';
export const DEFAULT_DESCRIPTION =
  'Portofolio resmi Muhammad Haekal Syamputra — Profesional Finance, Accounting, Perpajakan (Brevet A & B), Audit Internal, dan Financial Modeling.';

export interface SeoConfig {
  title: string;
  description?: string;
  canonical?: string;
  ogImage?: string;
  ogImageAlt?: string;
  ogType?: 'website' | 'profile';
  robots?: string;
  keywords?: string;
}

function upsertMeta(selector: string, attrs: Record<string, string>, content: string): void {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string): void {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function resolveAbsoluteUrl(url?: string, fallback: string = DEFAULT_OG_IMAGE_URL): string {
  const trimmed = (url ?? '').trim();
  if (!trimmed || trimmed.startsWith('data:')) return fallback;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
  if (trimmed.startsWith('/')) return `${SITE_URL}${trimmed}`;
  return `${SITE_URL}/${trimmed}`;
}

export function applySeo(config: SeoConfig): void {
  if (typeof document === 'undefined') return;

  const description = (config.description || DEFAULT_DESCRIPTION).trim();
  const canonical = config.canonical || `${SITE_URL}/`;
  const ogImage = resolveAbsoluteUrl(config.ogImage, DEFAULT_OG_IMAGE_URL);
  const ogImageAlt = config.ogImageAlt || DEFAULT_OG_IMAGE_ALT;
  const ogType = config.ogType || 'website';
  const robots =
    config.robots ||
    'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  document.title = config.title;

  upsertMeta('meta[name="description"]', { name: 'description' }, description);
  upsertMeta('meta[name="robots"]', { name: 'robots' }, robots);
  if (config.keywords) {
    upsertMeta('meta[name="keywords"]', { name: 'keywords' }, config.keywords);
  }
  upsertLink('canonical', canonical);

  // Open Graph
  upsertMeta('meta[property="og:type"]', { property: 'og:type' }, ogType);
  upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name' }, DEFAULT_SITE_NAME);
  upsertMeta('meta[property="og:locale"]', { property: 'og:locale' }, 'id_ID');
  upsertMeta('meta[property="og:url"]', { property: 'og:url' }, canonical);
  upsertMeta('meta[property="og:title"]', { property: 'og:title' }, config.title);
  upsertMeta('meta[property="og:description"]', { property: 'og:description' }, description);
  upsertMeta('meta[property="og:image"]', { property: 'og:image' }, ogImage);
  upsertMeta('meta[property="og:image:alt"]', { property: 'og:image:alt' }, ogImageAlt);

  // Twitter Card
  upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card' }, 'summary_large_image');
  upsertMeta('meta[name="twitter:url"]', { name: 'twitter:url' }, canonical);
  upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, config.title);
  upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description' }, description);
  upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image' }, ogImage);
  upsertMeta('meta[name="twitter:image:alt"]', { name: 'twitter:image:alt' }, ogImageAlt);
}

export function useSeo(config: SeoConfig): void {
  const { title, description, canonical, ogImage, ogImageAlt, ogType, robots, keywords } = config;
  useEffect(() => {
    applySeo({ title, description, canonical, ogImage, ogImageAlt, ogType, robots, keywords });
  }, [title, description, canonical, ogImage, ogImageAlt, ogType, robots, keywords]);
}
