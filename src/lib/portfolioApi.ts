import { supabase } from './supabase';
import { DEFAULT_SEED_PROFILE, loadLocalCmsDb } from './localCmsFallback';
import {
  AboutHighlightItem,
  BioHubBundle,
  BioLinkRow,
  BioSettings,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  MetricItem,
  PortfolioBundle,
  ProjectCategory,
  ProjectItem,
  SiteProfile,
  SkillItem,
} from '../types/database';

function normalizeProfile(raw: Record<string, unknown> | null): SiteProfile | null {
  if (!raw) return null;

  const metricsRaw = Array.isArray(raw.metrics) ? raw.metrics : [];
  const metrics: MetricItem[] = metricsRaw.map((m: Record<string, unknown>) => ({
    value: String(m?.value ?? ''),
    label: String(m?.label ?? ''),
  }));

  const highlightsRaw = Array.isArray(raw.about_highlights) ? raw.about_highlights : [];
  const about_highlights: AboutHighlightItem[] = highlightsRaw.map(
    (h: Record<string, unknown>) => ({
      title: String(h?.title ?? ''),
      description: String(h?.description ?? ''),
    })
  );

  const rolesRaw = Array.isArray(raw.typing_roles) ? raw.typing_roles : [];

  return {
    ...(raw as unknown as SiteProfile),
    typing_roles: rolesRaw.map((r) => String(r)),
    metrics,
    about_highlights,
  };
}

export async function fetchPortfolioBundle(): Promise<PortfolioBundle> {
  // Run 2 sequential probe queries first (`site_profile` & `project_categories`) so if Supabase
  // returns 401/403/404, the resilient fetch circuit-breaker trips BEFORE parallel queries fire.
  const profileRes = await supabase
    .from('site_profile')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  const categoriesRes = await supabase
    .from('project_categories')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  const [
    projectsRes,
    experiencesRes,
    educationsRes,
    skillsRes,
    certificationsRes,
  ] = await Promise.all([
    supabase
      .from('projects')
      .select('*, project_categories(*)')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false }),
    supabase
      .from('experiences')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false }),
    supabase
      .from('educations')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false }),
    supabase
      .from('skills')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true }),
    supabase
      .from('certifications')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false }),
  ]);

  const localDb = loadLocalCmsDb();

  const resolvedProfile =
    normalizeProfile((profileRes.data as Record<string, unknown> | null) ?? null) ??
    localDb.site_profile[0] ??
    DEFAULT_SEED_PROFILE;

  return {
    profile: resolvedProfile,
    categories: !categoriesRes.error && categoriesRes.data
      ? (categoriesRes.data as ProjectCategory[])
      : localDb.project_categories,
    projects: !projectsRes.error && projectsRes.data
      ? (projectsRes.data as ProjectItem[])
      : localDb.projects,
    experiences: !experiencesRes.error && experiencesRes.data
      ? (experiencesRes.data as ExperienceItem[])
      : localDb.experiences,
    educations: !educationsRes.error && educationsRes.data
      ? (educationsRes.data as EducationItem[])
      : localDb.educations,
    skills: !skillsRes.error && skillsRes.data
      ? (skillsRes.data as SkillItem[])
      : localDb.skills,
    certifications: !certificationsRes.error && certificationsRes.data
      ? (certificationsRes.data as CertificationItem[])
      : localDb.certifications,
  };
}

export async function fetchBioHubBundle(): Promise<BioHubBundle> {
  const profileRes = await supabase
    .from('site_profile')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  const settingsRes = await supabase
    .from('bio_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  const [linksRes, projectsRes, categoriesRes, certsRes] = await Promise.all([
    supabase
      .from('bio_links')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true }),
    supabase
      .from('projects')
      .select('*')
      .order('is_featured', { ascending: false })
      .order('sort_order', { ascending: true }),
    supabase
      .from('project_categories')
      .select('*')
      .order('sort_order', { ascending: true }),
    supabase
      .from('certifications')
      .select('*')
      .order('sort_order', { ascending: true }),
  ]);

  const localDb = loadLocalCmsDb();
  const resolvedProfile =
    normalizeProfile((profileRes.data as Record<string, unknown> | null) ?? null) ??
    localDb.site_profile[0] ??
    DEFAULT_SEED_PROFILE;

  return {
    profile: resolvedProfile,
    settings:
      ((settingsRes.data as BioSettings | null) ?? null) ||
      localDb.bio_settings[0] ||
      createDefaultBioSettings(resolvedProfile),
    links: !linksRes.error && linksRes.data
      ? (linksRes.data as BioLinkRow[])
      : localDb.bio_links.filter((l) => l.is_active),
    projects: !projectsRes.error && projectsRes.data
      ? (projectsRes.data as ProjectItem[])
      : localDb.projects,
    categories: !categoriesRes.error && categoriesRes.data
      ? (categoriesRes.data as ProjectCategory[])
      : localDb.project_categories,
    certifications: !certsRes.error && certsRes.data
      ? (certsRes.data as CertificationItem[])
      : localDb.certifications,
  };
}

export function createEmptySiteProfile(): SiteProfile {
  return {
    id: 1,
    navbar_brand: '',
    seo_title: '',
    availability_active: true,
    availability_text: '',
    full_name: '',
    typing_roles: [],
    hero_headline: '',
    hero_description: '',
    primary_cta_text: '',
    primary_cta_link: '#projects',
    secondary_cta_text: '',
    secondary_cta_link: '#contact',
    cv_button_text: '',
    profile_photo_url: '',
    cv_file_url: '',
    metrics: [
      { value: '', label: '' },
      { value: '', label: '' },
      { value: '', label: '' },
      { value: '', label: '' },
    ],
    about_badge: '',
    about_title: '',
    about_description: '',
    about_highlights: [],
    skills_badge: '',
    skills_title: '',
    skills_subtitle: '',
    experience_badge: '',
    experience_title: '',
    experience_subtitle: '',
    projects_badge: '',
    projects_title: '',
    projects_subtitle: '',
    certifications_badge: '',
    certifications_title: '',
    certifications_subtitle: '',
    contact_badge: '',
    contact_title: '',
    contact_subtitle: '',
    email: '',
    whatsapp: '',
    linkedin_url: '',
    linkedin_label: '',
    location: '',
    footer_tagline: '',
    footer_copyright: '',
  };
}

export function createDefaultBioSettings(profile?: SiteProfile | null): BioSettings {
  return {
    id: 1,
    seo_title: 'Haekal | Official Link Hub',
    hub_badge_text: 'Official Link Hub',
    id_badge_code: 'ID · FIN-2026',
    status_active: true,
    status_text: 'Open to Work / Opportunities',
    location_override: profile?.location || 'Jakarta Selatan, Indonesia',
    main_card_badge: 'MAIN WEBSITE',
    main_card_title: 'Portofolio Finance & Accounting',
    main_card_description: 'Studi kasus laporan keuangan, pajak & audit',
    main_card_url: '/',
    links_section_title: 'Official Links',
    links_section_badge: 'Tap / Swipe to Open',
    highlights_section_title: 'Featured Highlights',
    highlights_section_badge: 'Swipe / Arrow',
    vcard_full_name: profile?.full_name || 'Muhammad Haekal Syamputra',
    vcard_title: 'Finance & Accounting Specialist',
    vcard_org: 'Corporate Finance, Accounting & Tax',
    vcard_email: profile?.email || 'haekal.syamputra@finance.id',
    vcard_phone: profile?.whatsapp
      ? `+${profile.whatsapp.replace(/[^0-9]/g, '')}`
      : '+6281234567890',
    vcard_url: '',
    vcard_note: 'Finance, Accounting, Tax (Brevet A & B) & Audit Professional',
    show_qr_button: true,
    show_vcard_button: true,
    show_cv_button: true,
    show_featured_highlights: true,
  };
}
