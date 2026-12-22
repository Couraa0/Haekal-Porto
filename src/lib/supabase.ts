import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  handleLocalPostgrestRequest,
  isLocalFallbackActive,
  setLocalFallbackActive,
} from './localCmsFallback';

function cleanEnvValue(val?: string): string {
  if (!val) return '';
  return val.trim().replace(/^['"]+|['"]+$/g, '').trim();
}

const cleanUrl = cleanEnvValue(import.meta.env.VITE_SUPABASE_URL as string | undefined);
const cleanAnonKey = cleanEnvValue(import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined);

const isPlaceholder = (val: string) =>
  !val ||
  val.includes('your-project-id.supabase.co') ||
  val.includes('your-supabase-anon-public-key');

export const isSupabaseConfigured = !isPlaceholder(cleanUrl) && !isPlaceholder(cleanAnonKey);

/**
 * Purge any leftover `sb-*-auth-token` entries in browser localStorage.
 * When switching to hardcoded admin authentication, a stale/expired Supabase Auth JWT
 * in localStorage would otherwise be attached as `Authorization: Bearer <expired>` and cause 401 errors.
 */
function purgeStaleSupabaseAuthTokens(): void {
  if (typeof window === 'undefined') return;
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith('sb-') && k.endsWith('-auth-token')) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      window.localStorage.removeItem(k);
    }
  } catch {
    // Ignore storage access errors
  }
}

purgeStaleSupabaseAuthTokens();

let omitBearerForPublishableKey = false;
const fallbackTablesInMemory = new Set<string>();

async function extractBodyText(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<string | null> {
  if (typeof init?.body === 'string') return init.body;
  if (input instanceof Request) {
    try {
      return await input.clone().text();
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Resilient Fetch Interceptor for Supabase PostgREST:
 * 1. If `sb_publishable_*` returns 401 with `Authorization: Bearer sb_publishable_*`,
 *    automatically retries once with only the `apikey` header.
 * 2. If Supabase still returns 401 / 403 / 404 (e.g., missing `GRANT` / RLS policies for `anon`
 *    or tables not yet initialized), circuit-breaks redundant failing network calls and serves
 *    a PostgREST-compatible response from `localCmsFallback` (`localStorage`).
 */
const resilientSupabaseFetch: typeof fetch = async (input, init) => {
  const rawTarget =
    typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
  const url = new URL(rawTarget);
  const method = (
    init?.method ||
    (input instanceof Request ? input.method : 'GET') ||
    'GET'
  ).toUpperCase();
  const headers = new Headers(
    init?.headers ?? (input instanceof Request ? input.headers : undefined)
  );
  const isPostgrest = url.pathname.includes('/rest/v1/');
  const tableMatch = url.pathname.match(/\/rest\/v1\/([a-zA-Z0-9_]+)/);
  const tableName = tableMatch?.[1] ?? '';

  if (!isSupabaseConfigured && isPostgrest) {
    const bodyText = await extractBodyText(input, init);
    setLocalFallbackActive(true);
    return handleLocalPostgrestRequest(url, method, headers, bodyText);
  }

  // If circuit-breaker already tripped globally or for this table, serve straight from local store
  // so Chrome DevTools Console is not spammed with repeated 401 requests.
  if (
    isPostgrest &&
    (isLocalFallbackActive() || (tableName && fallbackTablesInMemory.has(tableName)))
  ) {
    const bodyText = await extractBodyText(input, init);
    return handleLocalPostgrestRequest(url, method, headers, bodyText);
  }

  const bodyText = isPostgrest ? await extractBodyText(input, init) : null;

  if (omitBearerForPublishableKey && cleanAnonKey.startsWith('sb_publishable_')) {
    const authVal = headers.get('Authorization');
    if (authVal === `Bearer ${cleanAnonKey}`) {
      headers.delete('Authorization');
    }
  }

  try {
    let response = await fetch(url.toString(), {
      ...init,
      method,
      headers,
      body: bodyText ?? init?.body,
    });

    // Retry once without `Authorization: Bearer sb_publishable_*` if gateway rejected non-JWT Bearer
    if (
      response.status === 401 &&
      cleanAnonKey.startsWith('sb_publishable_') &&
      headers.get('Authorization') === `Bearer ${cleanAnonKey}`
    ) {
      const retryHeaders = new Headers(headers);
      retryHeaders.delete('Authorization');
      const retryRes = await fetch(url.toString(), {
        ...init,
        method,
        headers: retryHeaders,
        body: bodyText ?? init?.body,
      });
      if (retryRes.ok) {
        omitBearerForPublishableKey = true;
        return retryRes;
      }
      response = retryRes;
    }

    // Intercept 401 (Unauthorized / missing GRANT), 403 (RLS denied), or 404 (table not created yet)
    if (
      isPostgrest &&
      (response.status === 401 || response.status === 403 || response.status === 404)
    ) {
      if (tableName) {
        fallbackTablesInMemory.add(tableName);
      }
      // If a public GET fails with 401/404, trip session fallback to avoid parallel 401 bursts
      if (method === 'GET' || method === 'HEAD') {
        setLocalFallbackActive(true);
      }
      return handleLocalPostgrestRequest(url, method, headers, bodyText);
    }

    return response;
  } catch {
    if (isPostgrest) {
      setLocalFallbackActive(true);
      return handleLocalPostgrestRequest(url, method, headers, bodyText);
    }
    throw new Error('Gagal terhubung ke server Supabase.');
  }
};

export function resetSupabaseFallbackCircuit(): void {
  fallbackTablesInMemory.clear();
  setLocalFallbackActive(false);
}

export const supabase: SupabaseClient = createClient(
  isSupabaseConfigured ? cleanUrl : 'https://placeholder-project.supabase.co',
  isSupabaseConfigured ? cleanAnonKey : 'placeholder-anon-key',
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: resilientSupabaseFetch,
    },
  }
);

export const STORAGE_BUCKET = 'portfolio-assets';
