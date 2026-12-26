import { supabase } from './supabase';
import { WebsiteLogEventType, WebsiteLogSeverity } from '../types/database';

const VISITOR_ID_KEY = 'haekal_visitor_id_v1';
const VIEW_DEDUPE_PREFIX = 'haekal_pv_ts_';
const VIEW_DEDUPE_MS = 2 * 60 * 1000; // 2 minutes per path per tab session

export const WEBSITE_LOGS_SQL = `create table if not exists public.website_logs (
  id uuid primary key default gen_random_uuid(),
  event_type text not null default 'page_view',
  severity text not null default 'info',
  path text not null default '/',
  page_title text not null default '',
  visitor_id text not null default '',
  device_type text not null default 'desktop',
  referrer text not null default '',
  user_agent text not null default '',
  summary text not null default '',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_website_logs_created_at
  on public.website_logs (created_at desc);

create index if not exists idx_website_logs_event_created
  on public.website_logs (event_type, created_at desc);

grant all privileges on table public.website_logs to anon, authenticated;
alter table public.website_logs enable row level security;

drop policy if exists "Public can insert website_logs" on public.website_logs;
create policy "Public can insert website_logs"
  on public.website_logs for insert to anon, authenticated with check (true);

drop policy if exists "Admin can read website_logs" on public.website_logs;
create policy "Admin can read website_logs"
  on public.website_logs for select to anon, authenticated using (true);

drop policy if exists "Admin can delete website_logs" on public.website_logs;
create policy "Admin can delete website_logs"
  on public.website_logs for delete to anon, authenticated using (true);`;

function generateAnonymousId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getOrCreateVisitorId(): string {
  if (typeof window === 'undefined') return 'server';
  try {
    const existing = window.localStorage.getItem(VISITOR_ID_KEY);
    if (existing) return existing;
    const created = generateAnonymousId();
    window.localStorage.setItem(VISITOR_ID_KEY, created);
    return created;
  } catch {
    return generateAnonymousId();
  }
}

export function detectDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const ua = (navigator.userAgent || '').toLowerCase();
  if (/ipad|tablet|playbook|silk/.test(ua)) return 'tablet';
  if (/mobi|android|iphone|ipod|blackberry|iemobile|opera mini/.test(ua)) return 'mobile';
  if (window.innerWidth <= 640) return 'mobile';
  if (window.innerWidth <= 1024) return 'tablet';
  return 'desktop';
}

export interface LogEventParams {
  eventType: WebsiteLogEventType;
  severity?: WebsiteLogSeverity;
  path?: string;
  pageTitle?: string;
  summary: string;
  metadata?: Record<string, unknown>;
}

/**
 * Fire-and-forget logger to `public.website_logs` (or localCmsFallback when Supabase isn't configured).
 * Never throws or blocks UI interactions.
 */
export async function logWebsiteEvent(params: LogEventParams): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const path = params.path || window.location.pathname || '/';
    const referrer = document.referrer || 'Direct';
    const userAgent = (navigator.userAgent || '').slice(0, 220);

    await supabase.from('website_logs').insert({
      event_type: params.eventType,
      severity: params.severity ?? 'info',
      path,
      page_title: params.pageTitle || document.title || '',
      visitor_id: getOrCreateVisitorId(),
      device_type: detectDeviceType(),
      referrer,
      user_agent: userAgent,
      summary: params.summary,
      metadata: params.metadata ?? {},
    });
  } catch {
    // Logging must never break application UX
  }
}

/**
 * Logs a page view with a 2-minute session deduplication window per path
 * so React StrictMode double-mounts or quick reloads don't inflate totals.
 */
export function trackPageView(path: string, pageTitle: string): void {
  if (typeof window === 'undefined') return;
  try {
    const dedupeKey = `${VIEW_DEDUPE_PREFIX}${path}`;
    const lastTs = Number(window.sessionStorage.getItem(dedupeKey) || '0');
    const now = Date.now();
    if (lastTs && now - lastTs < VIEW_DEDUPE_MS) {
      return;
    }
    window.sessionStorage.setItem(dedupeKey, String(now));
  } catch {
    // Ignore sessionStorage errors
  }

  void logWebsiteEvent({
    eventType: 'page_view',
    severity: 'info',
    path,
    pageTitle,
    summary: `Kunjungan halaman ${pageTitle} (${path})`,
  });
}
