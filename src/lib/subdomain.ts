/**
 * Detects whether the app is currently accessed through a `bio.*` subdomain
 * (for example `bio.haekal.my.id` or `bio.localhost`).
 */
export function isBioSubdomainHost(hostname?: string): boolean {
  const host = (
    hostname ?? (typeof window !== 'undefined' ? window.location.hostname : '')
  )
    .toLowerCase()
    .trim();

  return host.startsWith('bio.');
}

/**
 * Resolves the main portfolio root URL when accessed from `bio.*` subdomain,
 * or returns `/` when accessed via `/bio` path on the primary domain.
 */
export function resolvePortfolioHomeUrl(configuredUrl?: string): string {
  if (configuredUrl && configuredUrl.trim() && configuredUrl.trim() !== '/') {
    return configuredUrl.trim();
  }

  if (typeof window !== 'undefined' && isBioSubdomainHost(window.location.hostname)) {
    const rootDomain = window.location.hostname.replace(/^bio\./i, '');
    const portSegment = window.location.port ? `:${window.location.port}` : '';
    return `${window.location.protocol}//${rootDomain}${portSegment}/`;
  }

  return '/';
}
